// Notes anchored to each highlighted piece of evidence.
// Wide reading pane: always-visible cards in a right-hand margin, aligned to their highlight (like document comments).
// Narrow pane: one card at a time, opened as a popover under the highlight (click, tap, Enter).
// Research basis: warnings placed at the risky element beat banner warnings (Petelka, Zou & Schaub, CHI 2019);
// vital information must not live in hover-only tooltips (NN/g), so every note opens by click/keyboard too.
(function (root) {
  'use strict';
  const RFL = root.RFL;
  const esc = s => RFL.esc(s);
  const WIDE_MIN = 940;   // pane width at which notes sit in the margin
  const GAP = 12;
  const MAX_DRIFT = 150; // px a note may sit below its highlight before notes condense
  const reduceMotion = () => root.matchMedia && root.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const state = { emailId: null, active: null, pinned: false, mode: 'gutter', ro: null, raf: 0, bound: new WeakSet() };

  function hostLabel(url) { try { return new URL(url).hostname.replace(/^www\./, ''); } catch (_) { return url; } }

  function noteHTML(s, m, data) {
    const T = k => esc(RFL.t(data, m.lang, k));
    const rows = [];
    if (s.link) {
      rows.push(`<div><dt>${T('link_shows')}</dt><dd>${esc(s.link.shows)}</dd></div>`);
      rows.push(`<div class="rfl-strong"><dt>${T('link_opens')}</dt><dd>${esc(s.link.opens)}</dd></div>`);
    }
    if (s.auth) rows.push(`<div><dt>${T('auth_label')}</dt><dd>${s.auth.map(a => `<span class="${/=(fail|softfail|none)$/.test(a) ? 'rfl-bad' : ''}">${esc(a)}</span>`).join(' ')}</dd></div>`);
    const quotes = s.quotes.map(q => `<blockquote class="rfl-quote">${q.paraphrase ? '' : '“'}${esc(q.text)}${q.paraphrase ? '' : '”'}<cite><a href="${esc(q.url)}" target="_blank" rel="noopener noreferrer">${esc(q.by)}</a></cite></blockquote>`).join('');
    const hidden = s.flag === 'R19' && s.hidden ? `
      <button type="button" class="rfl-reveal" aria-expanded="false" aria-controls="rfl-hidden-${m.emailId}">${T('hidden_show')}</button>
      <blockquote class="rfl-hidden-text" id="rfl-hidden-${m.emailId}" hidden><p class="rfl-note-small">${T('hidden_note')}</p>${esc(s.hidden)}</blockquote>` : '';
    return `
      <aside class="rfl-note${s.anchor ? '' : ' rfl-unanchored'}" id="rfl-note-${s.flag}" data-flag="${s.flag}" role="note" tabindex="-1" aria-labelledby="rfl-note-${s.flag}-t" lang="${esc(m.lang)}">
        <header class="rfl-note-head">
          <span class="rfl-num" aria-hidden="true">${s.n}</span>
          <h3 id="rfl-note-${s.flag}-t" class="rfl-note-title">${esc(s.name)}</h3>
          <button type="button" class="rfl-note-close" aria-label="${T('close')}"><svg viewBox="0 0 12 12" width="12" height="12" aria-hidden="true"><path d="M2 2l8 8M10 2l-8 8" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg></button>
        </header>
        ${s.anchor ? '' : `<p class="rfl-where">${T('not_visible')}</p>`}
        <p class="rfl-note-text">${esc(s.explain)}</p>
        ${rows.length ? `<dl class="rfl-facts">${rows.join('')}</dl>` : ''}
        ${hidden}
        ${quotes}
        <a class="rfl-source" href="${esc(s.source)}" target="_blank" rel="noopener noreferrer">${T('official')} · ${esc(hostLabel(s.source))}<span aria-hidden="true"> ↗</span></a>
      </aside>`;
  }

  const anchorFor = (pane, flag) => pane.querySelector(`.email-view [data-rfl-flag="${flag}"]`);
  const lastRect = el => { const r = el.getClientRects(); return r[r.length - 1]; };

  function schedule(pane) {
    cancelAnimationFrame(state.raf);
    state.raf = requestAnimationFrame(() => layout(pane));
  }
  RFL.syncNotes = schedule;

  function layout(pane) {
    const layer = pane.querySelector('#rfl-notes');
    const view = pane.querySelector('.email-view');
    if (!layer || !view) return;
    const wide = pane.clientWidth >= WIDE_MIN;
    pane.classList.toggle('rfl-gutter', wide);
    state.mode = wide ? 'gutter' : 'popover';
    layer.classList.toggle('rfl-mode-gutter', wide);
    layer.classList.toggle('rfl-mode-popover', !wide);

    const pr = pane.getBoundingClientRect();
    const ox = pane.scrollLeft - pr.left - pane.clientLeft;
    const oy = pane.scrollTop - pr.top - pane.clientTop;
    const notes = Array.from(layer.querySelectorAll('.rfl-note'));
    const body = view.querySelector('.email-body') || view;
    const bodyTop = body.getBoundingClientRect().top + oy;

    if (wide) {
      const vr = view.getBoundingClientRect();
      const left = vr.right + ox + 28;
      const width = Math.max(240, Math.min(320, pane.clientWidth - (vr.right - pr.left) - 52));
      const items = notes.map(n => {
        const a = anchorFor(pane, n.dataset.flag);
        const r = a && a.getClientRects()[0];
        return { n, want: r ? r.top + oy - 10 : null }; // null: nothing visible to point at, goes last
      }).sort((x, y) => (x.want === null) - (y.want === null) || x.want - y.want);
      // Progressive density: full notes when they fit beside their text; otherwise inactive notes
      // condense (summary, then title only) so every note stays close to its highlight.
      const place = () => {
        let cursor = -Infinity, drift = 0;
        for (const it of items) {
          it.n.style.left = left + 'px';
          it.n.style.width = width + 'px';
          it.n.hidden = false;
          const top = it.want === null ? (cursor === -Infinity ? bodyTop : cursor + GAP) : Math.max(it.want, cursor + GAP);
          it.n.style.top = top + 'px';
          cursor = top + it.n.offsetHeight;
          if (it.want !== null) drift = Math.max(drift, top - it.want);
        }
        return drift;
      };
      const levels = ['rfl-density-full', 'rfl-density-summary', 'rfl-density-title'];
      if (state.level) place(); // keep the chosen density while the reader hovers and clicks
      else {
        for (const lvl of levels) {
          levels.forEach(l => layer.classList.toggle(l, l === lvl));
          state.level = lvl;
          if (place() <= MAX_DRIFT) break;
        }
      }
    } else {
      const width = Math.min(360, pane.clientWidth - 24);
      for (const n of notes) {
        const on = n.dataset.flag === state.active;
        n.hidden = !on;
        if (!on) continue;
        const a = anchorFor(pane, n.dataset.flag);
        const r = a && lastRect(a);
        const top = r ? r.bottom + oy + 12 : bodyTop;
        const ax = r ? r.left + ox + Math.min(r.width / 2, 24) : 32;
        const left = Math.max(12, Math.min(ax - 32, pane.clientWidth - width - 12));
        n.style.width = width + 'px';
        n.style.left = left + 'px';
        n.style.top = top + 'px';
        n.style.setProperty('--rfl-arrow-x', Math.max(16, Math.min(width - 24, ax - left)) + 'px');
        n.classList.toggle('rfl-no-arrow', !r);
      }
    }
    drawWire(pane, layer, ox, oy);
  }

  // A hairline from the active highlight to its note (margin mode only).
  function drawWire(pane, layer, ox, oy) {
    const svg = layer.querySelector('.rfl-wire');
    const path = svg && svg.querySelector('path');
    if (!path) return;
    svg.setAttribute('width', pane.scrollWidth);
    svg.setAttribute('height', pane.scrollHeight);
    const note = state.active && layer.querySelector(`.rfl-note[data-flag="${state.active}"]`);
    const a = state.active && anchorFor(pane, state.active);
    if (state.mode !== 'gutter' || !note || !a) { path.setAttribute('d', ''); return; }
    // Start at the edge of the text column, not at the highlight, so the line never crosses email text.
    const r = a.getClientRects()[0];
    const view = pane.querySelector('.email-view');
    const x1 = view.getBoundingClientRect().right + ox + 6, y1 = r.top + oy + r.height / 2;
    const x2 = note.offsetLeft, y2 = note.offsetTop + 22;
    const k = Math.max(24, (x2 - x1) / 2);
    path.setAttribute('d', `M${x1},${y1} C${x1 + k},${y1} ${x2 - k},${y2} ${x2},${y2}`);
  }

  function setActive(pane, flag, opts) {
    opts = opts || {};
    state.active = flag;
    state.pinned = !!opts.pin;
    pane.querySelectorAll('[data-rfl-flag]').forEach(el => {
      const on = el.dataset.rflFlag === flag;
      el.classList.toggle('rfl-on', on);
      el.setAttribute('aria-expanded', String(on && state.pinned));
    });
    pane.querySelectorAll('.rfl-note').forEach(n => n.classList.toggle('rfl-on', n.dataset.flag === flag));
    pane.querySelectorAll('.rfl-sign-chip').forEach(c => c.setAttribute('aria-pressed', String(c.dataset.flag === flag && state.pinned)));
    layout(pane);
    const a = anchorFor(pane, flag);
    const note = pane.querySelector(`#rfl-note-${flag}`);
    if (opts.scroll) (a || note) && (a || note).scrollIntoView({ block: 'center', behavior: reduceMotion() ? 'auto' : 'smooth' });
    if (opts.focusNote && note) setTimeout(() => note.focus({ preventScroll: true }), opts.scroll && !reduceMotion() ? 350 : 0);
  }

  function clearActive(pane, returnFocus) {
    const prev = state.active;
    state.active = null;
    state.pinned = false;
    pane.querySelectorAll('.rfl-on').forEach(el => el.classList.remove('rfl-on'));
    pane.querySelectorAll('[data-rfl-flag]').forEach(el => el.setAttribute('aria-expanded', 'false'));
    pane.querySelectorAll('.rfl-sign-chip').forEach(c => c.setAttribute('aria-pressed', 'false'));
    layout(pane);
    if (returnFocus && prev) {
      const a = anchorFor(pane, prev);
      const target = a && (a.tabIndex >= 0 ? a : a.closest('a'));
      if (target) target.focus({ preventScroll: false });
    }
  }

  const flagOf = el => {
    if (!el || !el.closest) return null;
    const hit = el.closest('.email-view [data-rfl-flag], .rfl-note, .rfl-sign-chip');
    if (hit) return hit.dataset.rflFlag || hit.dataset.flag;
    const inner = el.matches && el.matches('.email-view a') && el.querySelector('[data-rfl-flag]');
    return inner ? inner.dataset.rflFlag : null;
  };

  function bind(pane) {
    if (state.bound.has(pane)) return;
    state.bound.add(pane);
    pane.addEventListener('mouseover', ev => {
      if (state.pinned || state.mode !== 'gutter') return; // hover previews only where notes are already visible
      const f = flagOf(ev.target);
      if (f && f !== state.active && !ev.target.closest('.rfl-sign-chip')) setActive(pane, f);
    });
    pane.addEventListener('mouseout', ev => {
      if (state.pinned || !state.active) return;
      if (flagOf(ev.relatedTarget) === state.active) return;
      if (state.mode === 'gutter') clearActive(pane);
    });
    pane.addEventListener('focusin', ev => {
      const f = flagOf(ev.target);
      if (f && !state.pinned && !ev.target.closest('.rfl-note') && state.mode === 'gutter') setActive(pane, f);
    });
    pane.addEventListener('click', ev => {
      const t = ev.target;
      if (t.closest('.rfl-note-close')) { clearActive(pane, true); return; }
      const reveal = t.closest('.rfl-reveal');
      if (reveal) {
        const box = pane.querySelector('#' + reveal.getAttribute('aria-controls'));
        const open = reveal.getAttribute('aria-expanded') !== 'true';
        reveal.setAttribute('aria-expanded', String(open));
        reveal.textContent = RFL.t(RFL.data, reveal.closest('.rfl-note').getAttribute('lang'), open ? 'hidden_hide' : 'hidden_show');
        if (box) box.hidden = !open;
        schedule(pane);
        return;
      }
      const chip = t.closest('.rfl-sign-chip');
      if (chip) { setActive(pane, chip.dataset.flag, { pin: true, scroll: true, focusNote: true }); return; }
      if (t.closest('.rfl-note')) { const f = t.closest('.rfl-note').dataset.flag; if (state.active !== f || !state.pinned) setActive(pane, f, { pin: true }); return; }
      const f = flagOf(t);
      if (f) {
        if (state.active === f && state.pinned) clearActive(pane);
        else setActive(pane, f, { pin: true, focusNote: state.mode === 'popover' });
        return;
      }
      if (state.active && !t.closest('#rfl-banner')) clearActive(pane);
    });
    pane.addEventListener('keydown', ev => {
      if (ev.key === 'Escape' && state.active) { ev.preventDefault(); clearActive(pane, true); return; }
      if ((ev.key === 'Enter' || ev.key === ' ') && ev.target.matches && ev.target.matches('.email-view mark[data-rfl-flag]')) {
        ev.preventDefault();
        setActive(pane, ev.target.dataset.rflFlag, { pin: true, focusNote: true });
      }
    });
    root.addEventListener('resize', () => { state.level = null; schedule(pane); });
  }

  // Renders (or removes) the notes layer for the current email. Call after RFL.highlight().
  RFL.renderNotes = function (pane, m, data, prefs) {
    bind(pane);
    const old = pane.querySelector('#rfl-notes');
    if (old) old.remove();
    if (state.ro) { state.ro.disconnect(); state.ro = null; }
    if (state.emailId !== m.emailId) { state.emailId = m.emailId; state.active = null; state.pinned = false; }
    state.level = null;
    pane.classList.toggle('rfl-annotated', m.count > 0);
    if (!m.count) { pane.classList.remove('rfl-gutter'); return; }

    const layer = document.createElement('div');
    layer.id = 'rfl-notes';
    layer.className = `rfl-notes rfl-size-${prefs.textSize}${prefs.contrast ? ' rfl-hc' : ''}`;
    layer.dataset.emailId = m.emailId;
    layer.innerHTML = `<svg class="rfl-wire" aria-hidden="true" focusable="false"><path d=""/></svg>` + m.signs.map(s => noteHTML(s, m, data)).join('');
    pane.appendChild(layer);

    if ('ResizeObserver' in root) {
      state.ro = new ResizeObserver(() => schedule(pane));
      state.ro.observe(pane);
      const view = pane.querySelector('.email-view');
      const banner = pane.querySelector('#rfl-banner');
      if (view) state.ro.observe(view);
      if (banner) state.ro.observe(banner);
    }
    if (state.active && m.signs.some(s => s.flag === state.active)) setActive(pane, state.active, { pin: state.pinned });
    else { state.active = null; layout(pane); }
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => schedule(pane));
  };
})(typeof globalThis !== 'undefined' ? globalThis : window);
