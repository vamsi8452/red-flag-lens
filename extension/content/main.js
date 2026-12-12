// Watches #reading-pane, runs offline checks, shows banner v1, then asks the service worker for the AI upgrade.
// Only redacted text ever leaves this script. The redaction map stays here, in memory.
(async function () {
  'use strict';
  const RFL = globalThis.RFL;
  let data;
  try { data = await RFL.loadData(); } catch (e) { console.warn('[Red Flag Lens] could not load data', e); return; }

  const prefs = { lang: 'en', mode: 'full', textSize: 100, contrast: false };
  try { Object.assign(prefs, await chrome.storage.local.get(['lang', 'mode', 'textSize', 'contrast'])); } catch (_) { /* defaults */ }
  const cache = new Map(); // emailId -> state (each id analysed once)
  const pane = document.getElementById('reading-pane');

  // ---------- messaging ----------
  function sendMessage(msg, timeoutMs) {
    return new Promise(resolve => {
      const t = setTimeout(() => resolve({ ok: false, reason: 'timeout' }), timeoutMs || 16000);
      try {
        chrome.runtime.sendMessage(msg, r => {
          clearTimeout(t);
          if (chrome.runtime.lastError) resolve({ ok: false, reason: chrome.runtime.lastError.message });
          else resolve(r || { ok: false, reason: 'no-response' });
        });
      } catch (e) { clearTimeout(t); resolve({ ok: false, reason: String(e) }); }
    });
  }

  // ---------- analysis ----------
  function prepare(email) {
    const hits = RFL.runRules(email, data);
    const ctx = RFL.newRedaction();
    const plainText = RFL.buildEmailData(email);
    const redacted = RFL.redact(plainText, ctx, { personNames: [email.fromName] });
    return {
      id: email.id, email, ctx, plainText, redacted,
      ruleHitsRed: hits.map(h => ({ flag: h.flag, evidence: RFL.redact(h.evidence, ctx), method: h.method })),
      offline: hits.map(h => ({ flag: h.flag, evidence: h.evidence })),
      final: hits.map(h => ({ flag: h.flag, evidence: h.evidence })),
      mode: 'offline', explain: {}, pending: false, aiSaw: null, lastReason: null,
      agents: [{ agent: 'rules', found: hits.map(h => h.flag), removedByChecker: [] }]
    };
  }

  const restoreExplain = (st, ex) => ex && ({
    lang: ex.lang,
    sentences: (ex.sentences || []).map(s => RFL.restore(s, st.ctx.map)),
    action: RFL.restore(ex.action || '', st.ctx.map),
    perFlag: Object.fromEntries(Object.entries(ex.perFlag || {}).map(([k, v]) => [k, RFL.restore(v, st.ctx.map)]))
  });

  function applyResult(st, res, lang) {
    const merged = st.offline.map(f => Object.assign({}, f));
    for (const f of res.flags || []) {
      const ev = RFL.restore(f.evidence, st.ctx.map);
      if (!RFL.evidenceIn(st.plainText, ev)) continue; // local grounding check after restore
      const have = merged.find(m => m.flag === f.flag);
      if (!have) merged.push({ flag: f.flag, evidence: ev });
      // Prefer the fuller AI quote when it contains the keyword match (more context for the reader).
      else if (ev.length > have.evidence.length && RFL.evidenceIn(ev, have.evidence)) have.evidence = ev;
    }
    merged.sort((a, b) => a.flag.localeCompare(b.flag));
    st.final = merged;
    st.mode = res.mode;
    if (res.explainAll) for (const [l, ex] of Object.entries(res.explainAll)) st.explain[l] = restoreExplain(st, Object.assign({ lang: l }, ex));
    if (res.explain) st.explain[res.explain.lang || lang] = restoreExplain(st, res.explain);
    st.agents = [st.agents[0]].concat(res.agents || []);
    st.aiSaw = res.aiSaw || st.redacted;
  }

  async function tryPromptApi(st, req) {
    try {
      if (typeof LanguageModel === 'undefined' || !req) return null;
      const io = { expectedInputs: [{ type: 'text', languages: ['en'] }], expectedOutputs: [{ type: 'text', languages: ['en'] }] };
      if ((await LanguageModel.availability(io)) !== 'available') return null;
      const ac = new AbortController();
      const timer = setTimeout(() => ac.abort(), 12000);
      const session = await LanguageModel.create(Object.assign({ initialPrompts: [{ role: 'system', content: req.system }], signal: ac.signal }, io));
      const out = await session.prompt(req.user, { responseConstraint: req.schema, signal: ac.signal });
      clearTimeout(timer);
      session.destroy();
      const parsed = JSON.parse(out);
      const v = await sendMessage({ type: 'VALIDATE', emailId: st.id, emailData: st.redacted, ruleHits: st.ruleHitsRed, flags: parsed.flags || [], agent: 'on-device' });
      return v && v.ok ? v : null;
    } catch (_) { return null; }
  }

  async function runAI(st, lang, opts) {
    if (prefs.mode === 'offline') return null;
    st.pending = prefs.mode !== 'fixtures';
    rerender(st);
    let res = await sendMessage({
      type: 'ANALYZE', emailId: st.id, emailData: st.redacted, ruleHits: st.ruleHitsRed, lang,
      hasLinks: st.email.links.length > 0 || st.email.attachments.length > 0, debug: !!(opts && opts.debug)
    });
    if (!res.ok && res.promptApi) res = (await tryPromptApi(st, res.promptApi)) || res;
    st.pending = false;
    if (res.ok) applyResult(st, res, lang);
    st.lastReason = res.ok ? null : res.reason;
    if (!res.ok) console.info(`[Red Flag Lens] ${st.id}: AI unavailable (${res.reason}); showing offline checks.`);
    rerender(st);
    return res;
  }

  // ---------- rendering ----------
  function rerender(st) {
    if (!pane || pane.getAttribute('data-email-id') !== st.id || !pane.querySelector('.email-view')) return;
    const m = RFL.buildBannerModel(st, data, prefs.lang);
    RFL.highlight(pane.querySelector('.email-view'), m.signs); // numbers signs in reading order
    RFL.mountBanner(pane, m, data, prefs);
    RFL.renderNotes(pane, m, data, prefs);                     // a note beside each highlight
  }

  function current() { return pane && cache.get(pane.getAttribute('data-email-id')); }

  function check() {
    const id = pane.getAttribute('data-email-id');
    if (!id || !pane.querySelector('.email-view')) return;
    const banner = pane.querySelector('#rfl-banner');
    if (banner && banner.dataset.emailId === id) return; // already shown (our own mutations land here)
    let st = cache.get(id);
    if (!st) {
      st = prepare(RFL.extract(pane));
      cache.set(id, st);
      rerender(st);           // banner v1 from rules + keywords
      runAI(st, prefs.lang);  // upgrade in place, or stay offline
    } else rerender(st);
  }

  async function setLang(lang) {
    prefs.lang = lang;
    chrome.storage.local.set({ lang });
    const st = current();
    if (!st) return;
    RFL.stopSpeaking();
    rerender(st);
    if (st.mode === 'ai' && !st.explain[lang] && st.final.length) {
      st.pending = true; rerender(st);
      const res = await sendMessage({ type: 'EXPLAIN', emailId: st.id, lang, flags: st.final.map(f => ({ flag: f.flag, evidence: RFL.redact(f.evidence, st.ctx) })) });
      st.pending = false;
      if (res.ok && res.explain) st.explain[lang] = restoreExplain(st, res.explain);
      rerender(st);
    }
  }

  async function toggleSpeak(btn) {
    if (RFL.isSpeaking()) { RFL.stopSpeaking(); btn.setAttribute('aria-pressed', 'false'); return; }
    const st = current();
    if (!st) return;
    const m = RFL.buildBannerModel(st, data, prefs.lang);
    const entry = data.i18n.langs.find(l => l.code === prefs.lang) || data.i18n.langs[0];
    const text = m.speech;
    const msg = pane.querySelector('#rfl-banner .rfl-voice-msg');
    const r = await RFL.speak(text, entry, () => btn.setAttribute('aria-pressed', 'false'));
    if (r.ok) { btn.setAttribute('aria-pressed', 'true'); if (msg) msg.textContent = ''; return; }
    const name = entry.label.replace(/^.*\((.*)\)$/, '$1');
    const local = RFL.t(data, prefs.lang, 'no_voice', { lang: entry.label });
    const en = RFL.t(data, 'en', 'no_voice', { lang: name });
    if (msg) msg.textContent = prefs.lang === 'en' ? en : `${local} — ${en}`;
  }


  // ---------- eval page hook (tests/eval.html) ----------
  if (/eval\.html$/.test(location.pathname)) {
    window.addEventListener('message', async ev => {
      if (ev.source !== window || !ev.data || typeof ev.data.type !== 'string') return;
      const d = ev.data;
      if (d.type === 'RFL_EVAL_PING') {
        window.postMessage({ type: 'RFL_EVAL_READY', mode: prefs.mode, version: chrome.runtime.getManifest().version }, '*');
      } else if (d.type === 'RFL_EVAL_REQUEST') {
        const t0 = performance.now();
        const st = prepare(RFL.extractFromObject(d.email));
        const offline = st.final.map(f => f.flag);
        const tRules = performance.now() - t0;
        let res = null;
        if (d.useAI) res = await runAI(st, d.lang || 'en', { debug: true });
        const bodies = (res && res.debugBodies) || [st.redacted];
        const leaks = Array.from(st.ctx.originals).filter(o => bodies.some(b => b.includes(o)));
        window.postMessage({
          type: 'RFL_EVAL_RESULT', runId: d.runId, emailId: st.id, offline, final: st.final.map(f => f.flag),
          evidence: st.final, mode: st.mode, reason: st.lastReason, rulesMs: tRules, totalMs: performance.now() - t0,
          redacted: st.redacted, leaks, agents: st.agents, explain: st.explain[d.lang || 'en'] || null
        }, '*');
      }
    });
    return;
  }

  if (!pane) return;

  // ---------- banner controls (event delegation) ----------
  pane.addEventListener('change', ev => {
    if (ev.target.matches('#rfl-banner .rfl-lang')) setLang(ev.target.value);
  });
  pane.addEventListener('click', ev => {
    const b = ev.target.closest('#rfl-banner button');
    if (!b) return;
    const st = current();
    if (b.classList.contains('rfl-toggle')) {
      const panel = pane.querySelector('#' + b.getAttribute('aria-controls'));
      const open = b.getAttribute('aria-expanded') !== 'true';
      b.setAttribute('aria-expanded', String(open));
      if (panel) panel.hidden = !open;
    } else if (b.classList.contains('rfl-speak')) toggleSpeak(b);
    else if (b.classList.contains('rfl-size')) { prefs.textSize = Number(b.dataset.size); chrome.storage.local.set({ textSize: prefs.textSize }); st && rerender(st); }
    else if (b.classList.contains('rfl-contrast')) { prefs.contrast = !prefs.contrast; chrome.storage.local.set({ contrast: prefs.contrast }); st && rerender(st); }
  });

  chrome.storage.onChanged.addListener((changes, area) => {
    if (area !== 'local') return;
    let dirty = false;
    for (const k of ['lang', 'mode', 'textSize', 'contrast']) if (changes[k]) { prefs[k] = changes[k].newValue; dirty = true; }
    const st = current();
    if (dirty && st) rerender(st);
  });

  let timer = null;
  new MutationObserver(() => { clearTimeout(timer); timer = setTimeout(check, 150); })
    .observe(pane, { childList: true, subtree: true, attributes: true, attributeFilter: ['data-email-id'] });
  check();
})();
