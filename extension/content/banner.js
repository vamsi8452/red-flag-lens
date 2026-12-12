// Summary bar + in-text highlights (SDD §6.5). The headline always comes from the i18n template, never from AI.
// Each sign is explained where it appears in the email (see notes.js); the top bar only summarises.
(function (root) {
  'use strict';
  const RFL = root.RFL;
  const esc = s => RFL.esc(s);

  const ACTION_ORDER = [['R11', 'rental'], ['R12', 'job'], ['R18', 'job'], ['R10', 'gov'], ['R13', 'details'], ['R16', 'money'], ['R09', 'money'], ['R15', 'family']];
  const GLYPH = '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" focusable="false"><path d="M12 3.2c.5 0 .95.27 1.2.7l8.3 14.4c.5.9-.15 2-1.2 2H3.7c-1.05 0-1.7-1.1-1.2-2L10.8 3.9c.25-.43.7-.7 1.2-.7z" fill="currentColor"/><path d="M12 9v5" stroke="#fff" stroke-width="2" stroke-linecap="round"/><circle cx="12" cy="17" r="1.15" fill="#fff"/></svg>';

  function templateAction(data, lang, ids) {
    const S = data.i18n.strings;
    const A = (S[lang] || S.en).actions;
    for (const [id, key] of ACTION_ORDER) if (ids.includes(id)) return A[key] || S.en.actions[key];
    return A.default;
  }

  function linkDetail(st, s) {
    const links = (st.email && st.email.links) || [];
    const l = links.find(x => x.text === s.evidence) || links.find(x => x.host === String(s.evidence).toLowerCase());
    if (!l) return null;
    const opens = String(l.href).replace(/^https?:\/\//, '').replace(/[?#].*$/, '');
    return { shows: l.text, opens };
  }

  // st: per-email state from main.js. Returns a plain object; no DOM.
  RFL.buildBannerModel = function (st, data, lang) {
    const ids = st.final.map(f => f.flag);
    const ex = st.explain && st.explain[lang];
    const lowerText = (st.plainText || '').toLowerCase();
    const sender = st.email ? `${st.email.fromName} ${st.email.from}`.toLowerCase() : '';
    const signs = st.final.map(f => {
      const ft = RFL.flagText(data, lang, f.flag);
      const s = {
        flag: f.flag,
        name: ft.name,
        evidence: f.evidence,
        source: data.flags[f.flag].source,
        explain: (ex && ex.perFlag && ex.perFlag[f.flag]) || ft.explain,
        // One official quote per note: prefer the one about the organisation the sender claims to be.
        quotes: data.i18n.quotes.filter(q => q.flags.includes(f.flag) && (!q.when || lowerText.includes(q.when)))
          .sort((a, b) => (sender.includes(b.when) && b.when ? 1 : 0) - (sender.includes(a.when) && a.when ? 1 : 0)).slice(0, 1)
      };
      if (['R02', 'R04', 'R05'].includes(f.flag)) s.link = linkDetail(st, s);
      if (f.flag === 'R06' && st.email) s.auth = String(st.email.auth).split(';').map(x => x.trim()).filter(Boolean);
      if (f.flag === 'R19' && st.email) s.hidden = st.email.hiddenText;
      return s;
    });
    const names = signs.map(s => s.name);
    const aiSentences = (ex && ex.sentences && ex.sentences.length) ? ex.sentences : [];
    const headline = signs.length === 1 ? RFL.t(data, lang, 'headline_one') : RFL.t(data, lang, 'headline_many', { n: signs.length });
    const action = (ex && ex.action) || templateAction(data, lang, ids);
    return {
      emailId: st.id,
      count: signs.length,
      mode: st.mode,
      pending: !!st.pending,
      lang,
      headline,
      signs,
      sentences: aiSentences,
      speech: [headline].concat(aiSentences.length ? aiSentences : (signs.length ? [`${RFL.t(data, lang, 'intro')} ${names.join('; ')}.`] : []),
        [`${RFL.t(data, lang, 'what_to_do')}: ${action}`]).join(' '),
      action,
      agents: st.agents,
      aiSaw: st.aiSaw,
      hasHidden: ids.includes('R19')
    };
  };

  function badgeFor(data, lang, mode) {
    if (mode === 'ai') return ['ai', RFL.t(data, lang, 'badge_ai')];
    if (mode === 'fixture') return ['fixture', RFL.t(data, lang, 'badge_fixture')];
    if (mode === 'ondevice') return ['offline', RFL.t(data, lang, 'badge_offline') + ' + on-device AI'];
    return ['offline', RFL.t(data, lang, 'badge_offline')];
  }

  RFL.renderBannerHTML = function (m, data, prefs) {
    const T = k => esc(RFL.t(data, m.lang, k));
    const toggles = m.count ? `<span class="rfl-spacer"></span>
        <button type="button" class="rfl-toggle" aria-expanded="false" aria-controls="rfl-panel-aisaw">${T('ai_saw')}</button>
        <button type="button" class="rfl-toggle" aria-expanded="false" aria-controls="rfl-panel-agents">${T('agents')}</button>` : '';
    const [bcls, btxt] = badgeFor(data, m.lang, m.mode);
    const badge = `<span class="rfl-badge rfl-badge-${bcls}">${esc(btxt)}</span>`;
    const pending = m.pending ? `<span class="rfl-pending"><span class="rfl-spinner" aria-hidden="true"></span>${T('checking')}</span>` : '';
    const langOpts = data.i18n.langs.map(l => `<option value="${esc(l.code)}"${l.code === m.lang ? ' selected' : ''}>${esc(l.label)}</option>`).join('');
    const sizes = [100, 150, 200].map(s => `<button type="button" class="rfl-seg rfl-size" data-size="${s}" aria-pressed="${prefs.textSize === s}">${s}%</button>`).join('');
    const toolbar = `
      <div class="rfl-toolbar">
        <label class="rfl-field"><span class="rfl-visually-hidden">${T('lang')}</span><select class="rfl-lang">${langOpts}</select></label>
        ${m.count ? `<button type="button" class="rfl-btn rfl-speak" aria-pressed="false"><svg viewBox="0 0 20 20" width="15" height="15" aria-hidden="true"><path d="M3 8h3l4-3.5v11L6 12H3z" fill="currentColor"/><path d="M13 7.2a4 4 0 0 1 0 5.6M15.2 5a7 7 0 0 1 0 10" stroke="currentColor" stroke-width="1.6" fill="none" stroke-linecap="round"/></svg>${T('read_aloud')}</button>` : ''}
        <span class="rfl-segmented" role="group" aria-label="${T('text_size')}">${sizes}</span>
        <button type="button" class="rfl-btn rfl-contrast" aria-pressed="${!!prefs.contrast}">${T('contrast')}</button>
        ${toggles}
      </div>
      <p class="rfl-voice-msg" role="status"></p>`;

    if (!m.count) {
      return `<div class="rfl-chip-row"><span class="rfl-chip-dot" aria-hidden="true"></span><span class="rfl-chip-text">${T('chip')}</span>${badge}${pending}</div>
        <details class="rfl-disclosure rfl-chip-more"><summary>${T('lang')} · ${T('text_size')}</summary>${toolbar}</details>`;
    }

    const chips = m.signs.map(s => `<li><button type="button" class="rfl-sign-chip" data-flag="${s.flag}" aria-controls="rfl-note-${s.flag}"><span class="rfl-num" aria-hidden="true">${s.n || ''}</span><span>${esc(s.name)}</span></button></li>`).join('');

    const agents = (m.agents || []).map(a => {
      const name = a.agent === 'rules' ? T('rules_agent') : esc(a.agent);
      const removed = (a.removedByChecker || []).length
        ? ` · <span class="rfl-removed">${T('removed')}: ${a.removedByChecker.map(id => `<s>${esc(id)} ${esc(RFL.flagText(data, m.lang, id).name)}</s>`).join(', ')}</span>` : '';
      return `<li><strong>${name}</strong> — ${T('found')}: ${(a.found || []).map(esc).join(', ') || '—'}${removed}</li>`;
    }).join('');

    const aiSaw = m.aiSaw
      ? `${m.hasHidden ? `<p class="rfl-note-small">${T('hidden_note')}</p>` : ''}<pre class="rfl-aisaw" tabindex="0">${esc(m.aiSaw)}</pre>`
      : `<p class="rfl-note-small">${T('nothing_sent')}</p>`;

    return `
      <div class="rfl-top">
        <span class="rfl-glyph">${GLYPH}</span>
        <div class="rfl-titles">
          <h2 id="rfl-headline" class="rfl-headline">${esc(m.headline)}</h2>
          <p class="rfl-action"><span class="rfl-action-label">${T('what_to_do')}</span> ${esc(m.action)}</p>
        </div>
        <div class="rfl-status">${badge}${pending}</div>
      </div>
      ${m.sentences.length ? `<div class="rfl-summary">${m.sentences.map(s => `<p>${esc(s)}</p>`).join('')}</div>` : ''}
      <ol class="rfl-chips" aria-label="${esc(m.headline)}">${chips}</ol>
      <p class="rfl-hint">${T('tap_hint')} <span class="rfl-footer">${T('footer')}</span></p>
      ${toolbar}
      <div class="rfl-panel" id="rfl-panel-aisaw" hidden><h3 class="rfl-panel-title">${T('ai_saw')}</h3>${aiSaw}</div>
      <div class="rfl-panel" id="rfl-panel-agents" hidden><h3 class="rfl-panel-title">${T('agents')}</h3><ul class="rfl-agents">${agents}</ul></div>`;
  };

  // Creates or updates the summary bar at the top of the reading pane.
  // The live region is inserted empty first and filled on the next frame so screen readers announce it.
  RFL.mountBanner = function (pane, m, data, prefs) {
    let el = pane.querySelector('#rfl-banner');
    const fresh = !el || el.dataset.emailId !== m.emailId;
    if (fresh) {
      if (el) el.remove();
      el = document.createElement('section');
      el.id = 'rfl-banner';
      el.setAttribute('role', 'region');
      el.setAttribute('aria-live', 'polite');
      el.dataset.emailId = m.emailId;
      pane.insertBefore(el, pane.firstChild);
    }
    const open = new Set(Array.from(el.querySelectorAll('details[open]')).map(d => d.className)
      .concat(Array.from(el.querySelectorAll('.rfl-panel:not([hidden])')).map(p => p.id)));
    el.className = `rfl-banner ${m.count ? 'rfl-has-signs' : 'rfl-chip'} rfl-size-${prefs.textSize}${prefs.contrast ? ' rfl-hc' : ''}`;
    el.setAttribute('lang', m.lang);
    el.setAttribute('aria-label', m.count ? m.headline : RFL.t(data, m.lang, 'chip'));
    const fill = () => {
      el.innerHTML = RFL.renderBannerHTML(m, data, prefs);
      el.querySelectorAll('details').forEach(d => { if (open.has(d.className)) d.open = true; });
      el.querySelectorAll('.rfl-panel').forEach(p => {
        if (!open.has(p.id)) return;
        p.hidden = false;
        const b = el.querySelector(`[aria-controls="${p.id}"]`);
        if (b) b.setAttribute('aria-expanded', 'true');
      });
      if (RFL.syncNotes) RFL.syncNotes(pane);
    };
    if (fresh) requestAnimationFrame(fill); else fill();
    return el;
  };

  // ---------- highlights inside the email (never changes or hides email content) ----------
  RFL.clearHighlights = function (scope) {
    scope.querySelectorAll('mark.rfl-mark').forEach(mk => mk.replaceWith(document.createTextNode(mk.textContent)));
    scope.querySelectorAll('[data-rfl-flag]').forEach(a => {
      ['data-rfl-flag', 'data-rfl-n', 'aria-label', 'aria-controls', 'aria-expanded'].forEach(x => a.removeAttribute(x));
      a.classList.remove('rfl-mark-link', 'rfl-on');
    });
    scope.normalize();
  };

  const visible = el => !!el && el.getClientRects().length > 0;

  // Wraps each sign's evidence, then numbers the signs in reading order (top to bottom).
  // Sets s.anchor (element or null) and s.n on each sign.
  RFL.highlight = function (scope, signs) {
    if (!scope) return signs;
    RFL.clearHighlights(scope);
    for (const s of signs) {
      s.anchor = null;
      const ev = String(s.evidence || '');
      if (ev.length < 2) continue;
      const needle = ev.toLowerCase();
      const walker = document.createTreeWalker(scope, NodeFilter.SHOW_TEXT, {
        acceptNode: n => (n.parentElement && visible(n.parentElement) && !n.parentElement.closest('#rfl-banner, #rfl-notes, mark.rfl-mark, script, style'))
          ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_REJECT
      });
      let node;
      while (!s.anchor && (node = walker.nextNode())) {
        const i = node.data.toLowerCase().indexOf(needle);
        if (i < 0) continue;
        const range = document.createRange();
        range.setStart(node, i);
        range.setEnd(node, i + ev.length);
        const mk = document.createElement('mark');
        mk.className = 'rfl-mark';
        range.surroundContents(mk);
        s.anchor = mk;
      }
      if (!s.anchor) {
        const a = Array.from(scope.querySelectorAll('.email-body a[href]')).find(x => !x.dataset.rflFlag && x.getAttribute('href').toLowerCase().includes(needle));
        if (a) { a.classList.add('rfl-mark-link'); s.anchor = a; }
      }
      if (s.anchor) s.anchor.dataset.rflFlag = s.flag;
    }
    signs.sort((a, b) => {
      if (!a.anchor || !b.anchor) return (a.anchor ? 0 : 1) - (b.anchor ? 0 : 1);
      if (a.anchor.contains(b.anchor)) return 1;   // inner highlight's pin appears first
      if (b.anchor.contains(a.anchor)) return -1;
      return (a.anchor.compareDocumentPosition(b.anchor) & Node.DOCUMENT_POSITION_FOLLOWING) ? -1 : 1;
    });
    signs.forEach((s, i) => {
      s.n = i + 1;
      const el = s.anchor;
      if (!el) return;
      el.dataset.rflN = String(s.n);
      // Marks become focusable buttons, except inside a link (the link itself already takes focus).
      if (el.tagName === 'MARK' && !el.closest('a')) { el.tabIndex = 0; el.setAttribute('role', 'button'); }
      el.setAttribute('aria-label', `${el.textContent.trim()} — ${s.n}. ${s.name}`);
      el.setAttribute('aria-controls', `rfl-note-${s.flag}`);
      el.setAttribute('aria-expanded', 'false');
    });
    return signs;
  };
})(typeof globalThis !== 'undefined' ? globalThis : window);
