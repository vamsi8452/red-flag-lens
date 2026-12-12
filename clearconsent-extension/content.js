// ClearConsent content script: finds cookie banners, trackers and "I agree" forms,
// and shows a plain-language card on the page. Runs on the local demo site only.
(function () {
  if (window.__clearConsentLoaded) return;
  window.__clearConsentLoaded = true;

  const t = (key, vars) => globalThis.ccT(state.settings.language, key, vars);

  const state = {
    settings: Object.assign({}, globalThis.CC_DEFAULT_SETTINGS),
    banner: null,
    trackers: [],
    claimedPartners: null,
    showMore: false,
    m1: 'idle',            // idle | working | done | failed
    protectSteps: [],
    agreeForm: false,
    policyLinks: [],
    tab: 'cookies',
    documents: {},         // document type -> { status, analysis, examples, expanded, error }
    collapsed: false,
    closed: false
  };

  // ---------- Detection ----------

  const COOKIE_RE = /cookie|consent|privacy/i;
  const REJECT_RE = /reject|decline|deny|refuse|necessary only|only necessary|essential only|only essential/i;
  const MANAGE_RE = /manage|options|settings|customi[sz]e|preferences|more choices/i;
  const SAVE_RE = /save|confirm|submit|\bdone\b/i;
  const ACCEPT_RE = /accept|allow all|agree/i;

  function isVisible(el) {
    const r = el.getBoundingClientRect();
    const cs = getComputedStyle(el);
    return r.width > 0 && r.height > 0 && cs.visibility !== 'hidden' && cs.display !== 'none';
  }

  function findBanner() {
    const candidates = document.querySelectorAll('div, section, aside, dialog, form, [role="dialog"], [role="alertdialog"]');
    let best = null;
    candidates.forEach(el => {
      if (el.id === 'clearconsent-root') return;
      const pos = getComputedStyle(el).position;
      if (pos !== 'fixed' && pos !== 'sticky') return;
      if (!COOKIE_RE.test(el.textContent || '')) return;
      if (!isVisible(el)) return;
      if (!el.querySelector('button, a, [role="button"]')) return;
      if (!best) best = el; // document order: the first match is the outermost banner
    });
    return best;
  }

  const KNOWN = {
    'measurely': { name: 'Measurely', kind: 'analytics' },
    'fakeadnet': { name: 'FakeAdNet', kind: 'ads' },
    'socialtrack': { name: 'SocialTrack', kind: 'ads' },
    'retargetly': { name: 'Retargetly', kind: 'ads' },
    'personalizr': { name: 'Personalizr', kind: 'other' },
    'metricly': { name: 'Metricly', kind: 'analytics' },
    'adcloud': { name: 'AdCloud', kind: 'ads' },
    'databridge': { name: 'DataBridge', kind: 'ads' },
    'crossdevice': { name: 'CrossDevice ID', kind: 'ads' },
    'abtester': { name: 'ABTester', kind: 'other' },
    'kidsreach': { name: 'KidsReach Ads', kind: 'ads' },
    'playmetrics': { name: 'PlayMetrics', kind: 'analytics' },
    'tapcorder': { name: 'TapCorder', kind: 'analytics' }
  };

  function describeHost(host) {
    const parts = host.split('.');
    const base = parts.length >= 2 ? parts[parts.length - 2] : host;
    if (KNOWN[base]) return Object.assign({ host }, KNOWN[base]);
    let kind = 'other';
    if (/ad|pixel|retarget|track|doubleclick|facebook|tiktok|criteo/i.test(host)) kind = 'ads';
    else if (/analytic|measure|stat|metric|tagmanager|hotjar|segment/i.test(host)) kind = 'analytics';
    return { host, name: base.charAt(0).toUpperCase() + base.slice(1), kind };
  }

  function findTrackers() {
    const seen = new Map();
    document.querySelectorAll('script[src], img[src], iframe[src]').forEach(el => {
      let url;
      try { url = new URL(el.getAttribute('src'), location.href); } catch (e) { return; }
      if (!/^https?:$/.test(url.protocol)) return;
      if (url.hostname === location.hostname) return;
      if (!seen.has(url.hostname)) seen.set(url.hostname, describeHost(url.hostname));
    });
    return Array.from(seen.values());
  }

  function findClaimedPartners(banner) {
    if (!banner) return null;
    const m = (banner.textContent || '').match(/(\d+)\s+(?:\w+\s+){0,2}(partners|vendors|companies)/i);
    return m ? parseInt(m[1], 10) : null;
  }

  function findAgreeForm() {
    const boxes = Array.from(document.querySelectorAll('input[type="checkbox"]'));
    return boxes.some(b => {
      const label = b.closest('label') || (b.id && document.querySelector('label[for="' + b.id + '"]')) || b.parentElement;
      return label && /agree|accept|consent/i.test(label.textContent || '');
    });
  }

  function findPolicyLinks() {
    const out = [];
    const seen = new Set();
    document.querySelectorAll('a[href]').forEach(a => {
      const text = (a.textContent || '').trim();
      if (!/terms|privacy|cookie|conditions/i.test(text)) return;
      let url;
      try { url = new URL(a.getAttribute('href'), location.href); } catch (e) { return; }
      if (url.origin !== location.origin) return;
      url.hash = '';
      if (seen.has(url.href)) return;
      seen.add(url.href);
      const name = (text + ' ' + url.pathname).toLowerCase();
      const type = /cookie/.test(name) ? 'cookies' : /privacy/.test(name) ? 'privacy' : /terms|conditions/.test(name) ? 'terms' : '';
      if (type && !out.some(link => link.type === type)) out.push({ title: text, url: url.href, type });
    });
    return out;
  }

  function scan() {
    state.banner = findBanner();
    state.trackers = findTrackers();
    state.claimedPartners = findClaimedPartners(state.banner);
    state.agreeForm = findAgreeForm();
    state.policyLinks = findPolicyLinks();
  }

  // ---------- Moment 1: Protect me ----------

  const sleep = ms => new Promise(r => setTimeout(r, ms));

  function buttonsIn(root) {
    return Array.from(root.querySelectorAll('button, a, [role="button"], input[type="button"], input[type="submit"]'))
      .filter(isVisible);
  }
  function labelOf(el) { return ((el.textContent || '') + ' ' + (el.value || '') + ' ' + (el.getAttribute('aria-label') || '')).trim(); }

  async function protect() {
    const banner = state.banner;
    if (!banner) return;
    state.m1 = 'working'; state.protectSteps = []; render();
    const step = async key => {
      state.protectSteps.push(key); render();
      await sleep(700);
    };
    try {
      const reject = buttonsIn(banner).find(b => REJECT_RE.test(labelOf(b)) && !ACCEPT_RE.test(labelOf(b)));
      if (reject) {
        await step('step_reject');
        reject.click();
      } else {
        const manage = buttonsIn(banner).find(b => MANAGE_RE.test(labelOf(b)) && !ACCEPT_RE.test(labelOf(b)));
        if (!manage) throw new Error('no reject or manage button');
        await step('step_manage');
        manage.click();
        await sleep(400);
        await step('step_untick');
        const boxes = Array.from(banner.querySelectorAll('input[type="checkbox"]')).filter(b => !b.disabled && b.checked && b.name !== 'legit');
        boxes.forEach(b => b.click());
        if (boxes.some(b => b.checked)) throw new Error('could not switch off optional choices');
        const interest = banner.querySelector('input[type="checkbox"][name="legit"]:not(:disabled):checked');
        if (interest) {
          await step('step_object');
          interest.click();
          if (interest.checked) throw new Error('could not object to legitimate interest');
        }
        await sleep(200);
        const save = buttonsIn(banner).find(b => SAVE_RE.test(labelOf(b)) && !ACCEPT_RE.test(labelOf(b)));
        if (!save) throw new Error('no save button');
        await step('step_save');
        save.click();
      }
      await sleep(500);
      if (banner.isConnected && isVisible(banner)) throw new Error('banner is still open');
      scan();
      state.m1 = 'done';
    } catch (e) {
      console.warn('[ClearConsent]', e);
      scan();
      state.m1 = 'failed';
    }
    render();
  }

  // ---------- Moment 2: read and check the policies ----------

  function pageText(html) {
    const doc = new DOMParser().parseFromString(html, 'text/html');
    doc.querySelectorAll('script, style, header, footer, nav, .demo-strip').forEach(n => n.remove());
    const root = doc.querySelector('article') || doc.querySelector('main') || doc.body;
    return (root.innerText || root.textContent || '').replace(/\n{3,}/g, '\n\n').trim();
  }

  async function loadDoc(type) {
    const link = state.policyLinks.find(l => l.type === type);
    if (!link) throw new Error('could not find the document');
    const res = await fetch(link.url, { credentials: 'same-origin' });
    if (!res.ok) throw new Error('could not open the document');
    return { title: link.title, url: link.url, text: pageText(await res.text()) };
  }

  function norm(s) {
    return (s || '').toLowerCase()
      .replace(/[‘’‛]/g, "'").replace(/[“”]/g, '"')
      .replace(/\s+/g, ' ').trim().replace(/[.;:,\s]+$/, '');
  }

  // FR-12: keep only flags whose quote appears word for word in one of the documents.
  function verify(result, docs) {
    const normDocs = docs.map(d => norm(d.text));
    const flags = [];
    let dropped = 0;
    (result.flags || []).forEach(f => {
      const q = norm(f.quote);
      const idx = q.length > 10 ? normDocs.findIndex(nd => nd.includes(q)) : -1;
      if (idx === -1) { dropped++; return; }
      flags.push(Object.assign({}, f, { docTitle: docs[idx].title, docUrl: docs[idx].url }));
    });
    const rank = f => (state.settings.level === 'kid' && f.category === 'minors' ? 0 : 1) * 10 + (f.severity === 'high' ? 0 : 1);
    flags.sort((a, b) => rank(a) - rank(b));
    return { summary: result.summary || [], flags, dropped };
  }

  function sendMessage(msg) {
    return new Promise(resolve => {
      try {
        chrome.runtime.sendMessage(msg, resp => {
          if (chrome.runtime.lastError) resolve({ error: chrome.runtime.lastError.message });
          else resolve(resp || { error: 'no answer' });
        });
      } catch (e) { resolve({ error: e.message }); }
    });
  }

  function aiSettings() {
    const p = globalThis.CC_PERSONAS[state.settings.persona];
    return { language: state.settings.language, level: state.settings.level, storyName: p ? p.storyName : 'Sam' };
  }

  function documentState(type) {
    return state.documents[type] || (state.documents[type] = { status: 'idle', examples: {}, expanded: {} });
  }

  async function check(type) {
    const entry = documentState(type);
    entry.status = 'loading'; entry.examples = {}; entry.expanded = {}; render();
    try {
      const doc = await loadDoc(type);
      if (state.documents[type] !== entry) return;
      const resp = await sendMessage({ type: 'cc-analyze', docs: [{ title: doc.title, text: doc.text }], settings: aiSettings() });
      if (state.documents[type] !== entry) return;
      if (resp.error === 'nokey') { entry.status = 'nokey'; render(); return; }
      if (resp.error) throw new Error(resp.error);
      entry.analysis = Object.assign(verify(resp.result, [doc]), { saved: false });
      entry.status = 'ready';
    } catch (e) {
      if (state.documents[type] !== entry) return;
      entry.status = 'error';
      entry.error = e.message || String(e);
    }
    render();
  }

  async function showSaved(type) {
    const entry = documentState(type);
    entry.status = 'loading'; entry.examples = {}; entry.expanded = {}; render();
    try {
      const doc = await loadDoc(type);
      if (state.documents[type] !== entry) return;
      const story = location.pathname.split('/')[1];
      const saved = globalThis.ccSavedFor(state.settings.language, state.settings.level, story);
      const flags = saved.flags.filter(f => f.documentType === type);
      entry.analysis = Object.assign(verify({ summary: saved.summaryByDoc[type], flags }, [doc]), { saved: true });
      entry.status = 'ready';
    } catch (e) {
      if (state.documents[type] !== entry) return;
      entry.status = 'error'; entry.error = e.message || String(e);
    }
    render();
  }

  async function explain(type, i) {
    const entry = documentState(type);
    const flag = entry.analysis.flags[i];
    if (entry.analysis.saved) {
      entry.examples[i] = { story: flag.example || '' };
      render();
      return;
    }
    entry.examples[i] = { loading: true }; render();
    const resp = await sendMessage({ type: 'cc-example', flag: { quote: flag.quote, explanation: flag.explanation }, settings: aiSettings() });
    if (state.documents[type] !== entry) return;
    entry.examples[i] = resp.error ? { error: resp.error === 'nokey' ? t('no_key') : resp.error } : { story: resp.story };
    render();
  }

  function fragmentLink(url, quote) {
    const words = quote.replace(/\s+/g, ' ').trim().replace(/[.;:,]+$/, '').split(' ');
    const enc = s => encodeURIComponent(s).replace(/-/g, '%2D').replace(/,/g, '%2C').replace(/&/g, '%26');
    const frag = words.length > 12
      ? enc(words.slice(0, 6).join(' ')) + ',' + enc(words.slice(-5).join(' '))
      : enc(words.join(' '));
    return url + '#:~:text=' + frag;
  }

  // ---------- Read aloud ----------

  function speak(text) {
    if (!('speechSynthesis' in window)) return;
    if (speechSynthesis.speaking) { speechSynthesis.cancel(); return; }
    const lang = (globalThis.CC_LANGUAGES.find(l => l.code === state.settings.language) || {}).speech || 'en-CA';
    const u = new SpeechSynthesisUtterance(text);
    u.lang = lang;
    u.rate = state.settings.level === 'standard' ? 1 : 0.9;
    speechSynthesis.speak(u);
  }

  // ---------- Rendering ----------

  const CSS = `
    :host { all: initial; }
    .cc { position: fixed; top: 16px; right: 16px; z-index: 2147483647; width: var(--w); max-width: calc(100vw - 32px); max-height: calc(100vh - 32px); overflow: auto;
      background: #ffffff; color: #1b1b1f; border: 3px solid #3b4cca; border-radius: 14px; box-shadow: 0 8px 30px rgba(0,0,0,.25);
      font-family: system-ui, -apple-system, "Segoe UI", Roboto, sans-serif; font-size: var(--fs); line-height: 1.45; }
    .bar { display: flex; align-items: center; gap: 8px; padding: 10px 14px; background: #3b4cca; color: #fff; font-weight: 700; }
    .bar .name { flex: 1; }
    .bar button { background: transparent; color: #fff; border: 1px solid rgba(255,255,255,.6); border-radius: 6px; padding: 2px 8px; font-size: .85em; cursor: pointer; }
    .tabs { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); border-bottom: 1px solid #e3e3ea; }
    .tabs button { border: 0; border-bottom: 3px solid transparent; background: #f4f5fb; padding: 9px 3px; font: inherit; font-size: .85em; font-weight: 700; cursor: pointer; }
    .tabs button[aria-selected="true"] { background: #fff; color: #1b1b1f; border-bottom-color: #3b4cca; }
    .body { padding: 14px; }
    section + section { border-top: 1px solid #e3e3ea; margin-top: 14px; padding-top: 14px; }
    h2 { font-size: 1.2em; margin: 0 0 6px; display: flex; gap: 8px; align-items: center; }
    h3 { font-size: 1em; margin: 14px 0 6px; }
    p { margin: 6px 0; }
    .big { font-size: 1.1em; font-weight: 600; }
    .muted { color: #555a66; font-size: .9em; }
    .actions { display: flex; gap: 10px; flex-wrap: wrap; margin-top: 12px; }
    button.primary { background: #1f7a3a; color: #fff; border: 0; border-radius: 10px; padding: .7em 1.2em; font-size: 1.1em; font-weight: 700; cursor: pointer; }
    button.secondary { background: #fff; color: #1b1b1f; border: 2px solid #8a8fa3; border-radius: 10px; padding: .6em 1em; font-size: 1em; cursor: pointer; }
    button.link { background: none; border: 0; color: #3b4cca; text-decoration: underline; cursor: pointer; font-size: .95em; padding: 0; }
    button:focus-visible, a:focus-visible, summary:focus-visible { outline: 3px solid #f5a300; outline-offset: 2px; }
    ul { margin: 6px 0; padding-left: 1.2em; }
    li { margin: 4px 0; }
    .ok { color: #1f7a3a; font-weight: 700; }
    .warn { background: #fff4e5; border-left: 4px solid #c25e00; padding: 8px 10px; border-radius: 6px; }
    .flag { border: 1px solid #d9dbe6; border-radius: 10px; padding: 10px 12px; margin: 10px 0; }
    .flag.high { border-left: 6px solid #c62828; }
    .flag.medium { border-left: 6px solid #c27c00; }
    .sev { font-size: .8em; font-weight: 700; text-transform: uppercase; letter-spacing: .03em; }
    .flag.high .sev { color: #b71c1c; }
    .flag.medium .sev { color: #8a5800; }
    .flag .title { font-weight: 700; cursor: pointer; }
    .flag[open] .title { margin-bottom: 8px; }
    blockquote { margin: 8px 0; padding: 6px 10px; background: #f4f5f9; border-radius: 6px; font-size: .88em; color: #333; }
    .story { background: #eef1ff; border-radius: 8px; padding: 8px 10px; margin-top: 8px; }
    .saved { background: #fff8d6; border: 1px solid #e0c95a; border-radius: 6px; padding: 6px 10px; font-size: .9em; }
    .steps { padding-left: 1.5em; }
    a { color: #3b4cca; }
    .pill { position: fixed; bottom: 16px; right: 16px; z-index: 2147483647; background: #3b4cca; color: #fff; border: 0; border-radius: 999px;
      padding: 10px 16px; font: 600 15px system-ui, sans-serif; box-shadow: 0 4px 14px rgba(0,0,0,.25); cursor: pointer; }
    .spinner { display: inline-block; width: 1em; height: 1em; border: 3px solid #c7cbe6; border-top-color: #3b4cca; border-radius: 50%; animation: s 1s linear infinite; vertical-align: -3px; margin-right: 6px; }
    @keyframes s { to { transform: rotate(360deg); } }
  `;

  let host, root;
  function ensureRoot() {
    if (root) return;
    host = document.createElement('div');
    host.id = 'clearconsent-root';
    document.documentElement.appendChild(host);
    root = host.attachShadow({ mode: 'open' });
  }

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  }

  function moment1Html() {
    const n = state.trackers.length;
    const steps = state.protectSteps.length ? `<div aria-live="polite"><h3>${esc(t('protect_steps'))}</h3><ol class="steps">${state.protectSteps.map(key => `<li>${esc(t(key))}</li>`).join('')}</ol></div>` : '';
    if (state.m1 === 'done' || state.m1 === 'failed') {
      const msg = state.m1 === 'done'
        ? `<p class="big ok">✔ ${esc(t('done'))}</p>`
        : `<p class="warn">${esc(t('cant_protect'))}</p>`;
      return `<section aria-live="polite"><h2><span aria-hidden="true">🛡️</span>${esc(t(state.m1 === 'done' ? 'm1_heading_done' : 'm1_heading'))}</h2>${msg}
        ${steps}<p>${esc(t('now_trackers', { n }))}</p></section>`;
    }
    if (!state.banner) return '';
    const kinds = state.trackers.map(tr => `<li><b>${esc(tr.name)}</b> <span class="muted">(${esc(t('kind_' + tr.kind))}, ${esc(tr.host)})</span></li>`).join('');
    const claim = state.claimedPartners != null && state.claimedPartners < n
      ? `<p class="warn">${esc(t('banner_claim', { claimed: state.claimedPartners, found: n }))}</p>` : '';
    const storySite = ['telenova', 'pixelpals'].includes(location.pathname.split('/')[1]);
    const categories = storySite ? Array.from(state.banner.querySelectorAll('.settings label')).map(label => `<li>${esc(label.textContent.trim())}</li>`).join('')
      : `<li>${esc(t('cat_necessary'))}</li><li>${esc(t('cat_preferences'))}</li><li>${esc(t('cat_statistics'))}</li><li>${esc(t('cat_marketing'))}</li>`;
    const more = state.showMore ? `
      <h3>${esc(t('companies'))}</h3><ul>${kinds}</ul>
      <ul>${categories}</ul>
      ${cookiePolicyUrl() ? `<p><a href="${esc(cookiePolicyUrl())}" target="_blank" rel="noopener">${esc(t('policy_link'))}</a></p>` : ''}` : '';
    const working = state.m1 === 'working';
    return `<section>
      <h2><span aria-hidden="true">🍪</span>${esc(t('m1_heading'))}</h2>
      <p class="big">${esc(n === 0 ? t('m1_none') : n === 1 ? t('m1_body_one') : t('m1_body', { n }))}</p>
      ${claim}
      <p>${esc(t('recommend'))}</p>
      <div class="actions">
        <button class="primary" data-act="protect" ${working ? 'disabled' : ''}>${working ? '<span class="spinner"></span>' + esc(t('protecting')) : '🛡️ ' + esc(t('protect'))}</button>
        <button class="secondary" data-act="more" aria-expanded="${state.showMore}">${esc(state.showMore ? t('less') : t('more'))}</button>
      </div>
      ${steps}
      ${more}
    </section>`;
  }

  function cookiePolicyUrl() {
    const a = Array.from(document.querySelectorAll('a[href]')).find(x => /cookie/i.test(x.textContent || ''));
    return a ? a.href : '';
  }

  function flagTitles(flags) {
    const used = new Set();
    const short = value => {
      const text = typeof value === 'string' ? value.replace(/\s+/g, ' ').trim() : '';
      if (text.length <= 72) return text;
      const cut = text.lastIndexOf(' ', 69);
      return text.slice(0, cut > 20 ? cut : 69).trim() + '…';
    };
    return flags.map(f => {
      const generic = t('flag_other');
      const category = globalThis.CC_STRINGS.en['flag_' + f.category] ? f.category : 'other';
      const description = short(f.explanation);
      let title = short(f.title);
      if (!title || title.toLowerCase() === generic.toLowerCase()) {
        title = category === 'other' ? (description || generic) : t('flag_' + category);
      }
      if (used.has(title.toLowerCase()) && description && !used.has(description.toLowerCase())) title = description;
      const base = title;
      let n = 2;
      while (used.has(title.toLowerCase())) title = base + ' (' + n++ + ')';
      used.add(title.toLowerCase());
      return title;
    });
  }

  function moment2Html(type) {
    const link = state.policyLinks.find(l => l.type === type);
    if (!link) return `<section><p class="muted">${esc(t('document_missing'))}</p></section>`;
    const entry = documentState(type);
    let inner = '';
    if (entry.status === 'idle') {
      inner = `<div class="actions"><button class="primary" data-act="check">🔍 ${esc(t('check'))}</button>
        <button class="secondary" data-act="saved">${esc(t('use_saved'))}</button></div>`;
    } else if (entry.status === 'loading') {
      inner = `<p aria-live="polite"><span class="spinner"></span>${esc(t('checking'))}</p>`;
    } else if (entry.status === 'nokey' || entry.status === 'error') {
      const msg = entry.status === 'nokey' ? t('no_key') : t('error', { e: entry.error });
      inner = `<p class="warn">${esc(msg)}</p>
        <div class="actions"><button class="secondary" data-act="saved">${esc(t('use_saved'))}</button>
        <button class="secondary" data-act="check">↻ ${esc(t('check'))}</button></div>`;
    } else if (entry.status === 'ready') {
      const a = entry.analysis;
      const kidNote = state.settings.level === 'kid' ? `<p class="warn">👪 ${esc(t('parent'))}</p>` : '';
      const titles = flagTitles(a.flags);
      const flags = a.flags.length ? a.flags.map((f, i) => {
        const ex = entry.examples[i];
        const exHtml = !ex ? `<button class="link" data-act="example" data-i="${i}">💡 ${esc(t('example'))}</button>`
          : ex.loading ? `<p><span class="spinner"></span>${esc(t('example_loading'))}</p>`
          : ex.error ? `<p class="warn">${esc(ex.error)}</p>`
          : `<div class="story">💡 ${esc(ex.story)}</div>`;
        return `<details class="flag ${f.severity === 'high' ? 'high' : 'medium'}" data-flag-index="${i}" ${entry.expanded[i] ? 'open' : ''}>
          <summary class="title">${esc(titles[i])}</summary>
          <div class="sev">${f.severity === 'high' ? '⚠️' : 'ℹ️'} ${esc(t(f.severity === 'high' ? 'sev_high' : 'sev_medium'))}</div>
          <p>${esc(f.explanation)}</p>
          <blockquote lang="en">“${esc(f.quote)}”</blockquote>
          <p class="muted">${esc(t('from_doc', { doc: f.docTitle }))} · <a href="${esc(fragmentLink(f.docUrl, f.quote))}" target="_blank" rel="noopener">${esc(t('read_original'))}</a></p>
          ${exHtml}
        </details>`;
      }).join('') : `<p>${esc(t('no_flags'))}</p>`;
      inner = `${a.saved ? `<p class="saved">${esc(t('saved_label'))}</p>` : ''}
        ${kidNote}
        <h3>${esc(t('summary_heading'))}</h3>
        <ul>${a.summary.map(s => `<li>${esc(s)}</li>`).join('')}</ul>
        <h3>${esc(t('flags_heading'))}</h3>
        ${flags}
        ${a.dropped ? `<p class="muted">${esc(t('dropped', { n: a.dropped }))}</p>` : ''}
        <p class="muted">${esc(t('disclaimer'))}</p>
        ${a.saved ? '' : `<p class="muted">${esc(t('sent_note'))}</p>`}`;
    }
    return `<section><h2><span aria-hidden="true">📄</span>${esc(t('doc_' + type))}</h2>${inner}</section>`;
  }

  function speakableText() {
    const body = root.querySelector('.body');
    return body ? body.innerText : '';
  }

  function render() {
    if (state.closed) { if (root) root.innerHTML = ''; return; }
    const m1 = state.tab === 'cookies' ? moment1Html() : '';
    const m2 = moment2Html(state.tab);
    ensureRoot();
    const large = state.settings.size === 'large';
    const style = `<style>${CSS}</style>`;
    if (!state.banner && state.m1 === 'idle' && !state.policyLinks.length) {
      // Nothing to decide on this page: show a small status pill with the tracker count.
      root.innerHTML = `${style}<button class="pill" data-act="none" title="ClearConsent">🛡️ ${esc(t('status_ok', { n: state.trackers.length }))}</button>`;
      bind();
      return;
    }
    if (state.collapsed) {
      root.innerHTML = `${style}<button class="pill" data-act="expand">🛡️ ${esc(t('open'))}</button>`;
      bind();
      return;
    }
    const tabs = ['cookies', 'privacy', 'terms'].map(type => `<button type="button" role="tab" id="cc-tab-${type}" data-act="tab" data-type="${type}" aria-controls="cc-panel" aria-selected="${state.tab === type}" tabindex="${state.tab === type ? '0' : '-1'}">${esc(t('tab_' + type))}</button>`).join('');
    root.innerHTML = `${style}
      <div class="cc" role="dialog" aria-label="ClearConsent" lang="${esc(state.settings.language)}" style="--w:${large ? '440px' : '380px'};--fs:${large ? '20px' : '16px'}">
        <div class="bar"><span class="name">🛡️ ClearConsent</span>
          <button data-act="listen">🔊 ${esc(t('listen'))}</button>
          <button data-act="collapse" aria-label="${esc(t('close'))}">✕</button></div>
        <div class="tabs" role="tablist" aria-label="${esc(t('documents'))}">${tabs}</div>
        <div class="body" id="cc-panel" role="tabpanel" aria-labelledby="cc-tab-${esc(state.tab)}">${m1}${m2}</div>
      </div>`;
    bind();
  }

  function bind() {
    const type = state.tab;
    const entry = state.documents[type];
    root.querySelectorAll('details[data-flag-index]').forEach(el => {
      el.addEventListener('toggle', () => {
        if (el.isConnected && state.documents[type] === entry) entry.expanded[el.getAttribute('data-flag-index')] = el.open;
      });
    });
    root.querySelectorAll('[data-act]').forEach(el => {
      el.addEventListener('click', e => {
        const act = el.getAttribute('data-act');
        if (act === 'protect') protect();
        else if (act === 'more') { state.showMore = !state.showMore; render(); }
        else if (act === 'check') check(state.tab);
        else if (act === 'saved') showSaved(state.tab);
        else if (act === 'example') explain(state.tab, parseInt(el.getAttribute('data-i'), 10));
        else if (act === 'tab') { state.tab = el.getAttribute('data-type'); render(); root.querySelector('[aria-selected="true"]').focus(); }
        else if (act === 'listen') speak(speakableText());
        else if (act === 'collapse') { state.collapsed = true; if ('speechSynthesis' in window) speechSynthesis.cancel(); render(); }
        else if (act === 'expand') { state.collapsed = false; render(); }
      });
    });
    root.querySelectorAll('[role="tab"]').forEach(el => el.addEventListener('keydown', e => {
      const tabs = ['cookies', 'privacy', 'terms'];
      const i = tabs.indexOf(state.tab);
      const next = e.key === 'ArrowRight' ? (i + 1) % tabs.length : e.key === 'ArrowLeft' ? (i + tabs.length - 1) % tabs.length : e.key === 'Home' ? 0 : e.key === 'End' ? tabs.length - 1 : -1;
      if (next < 0) return;
      e.preventDefault(); state.tab = tabs[next]; render(); root.querySelector('[aria-selected="true"]').focus();
    }));
  }

  // ---------- Start ----------

  function refresh() { scan(); render(); }

  chrome.storage.local.get(Object.keys(globalThis.CC_DEFAULT_SETTINGS), stored => {
    state.settings = Object.assign({}, globalThis.CC_DEFAULT_SETTINGS, stored);
    setTimeout(refresh, 600); // give the site time to show its banner
  });

  chrome.storage.onChanged.addListener((changes, area) => {
    if (area !== 'local') return;
    let changed = false;
    Object.keys(globalThis.CC_DEFAULT_SETTINGS).forEach(k => {
      if (changes[k]) { state.settings[k] = changes[k].newValue; changed = true; }
    });
    if (!changed) return;
    // Results are in the old language or level: ask again.
    state.documents = {};
    render();
  });

  // Banners that appear late, and sites that remove trackers after a choice.
  let timer;
  new MutationObserver(muts => {
    if (muts.every(m => host && host.contains(m.target))) return;
    clearTimeout(timer);
    timer = setTimeout(() => { if (state.m1 !== 'working') refresh(); }, 400);
  }).observe(document.documentElement, { childList: true, subtree: true });
})();
