// Shared namespace for the content scripts (classic scripts share one isolated world).
// Pure helpers only; nothing here touches the network except loading the extension's own JSON.
(function (root) {
  'use strict';
  const RFL = root.RFL = root.RFL || {};

  RFL.FLAG_IDS = Array.from({ length: 19 }, (_, i) => 'R' + String(i + 1).padStart(2, '0'));
  RFL.RULE_IDS = ['R01', 'R02', 'R03', 'R04', 'R05', 'R06', 'R07', 'R19'];

  RFL.esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  RFL.norm = s => String(s == null ? '' : s).replace(/\s+/g, ' ').trim();
  RFL.normLower = s => RFL.norm(s).toLowerCase();
  RFL.evidenceIn = (haystack, evidence) => !!evidence && RFL.normLower(haystack).includes(RFL.normLower(evidence));
  RFL.domainOf = addr => String(addr || '').toLowerCase().split('@').pop().trim();
  RFL.hostOf = href => {
    try { return new URL(href).hostname.toLowerCase(); } catch (_) { return ''; }
  };

  // Build the lookup structure used by rules, banner and redaction.
  RFL.buildData = function (taxonomy, brands, i18n) {
    const flags = {};
    for (const f of taxonomy.flags) flags[f.id] = Object.assign({}, f, { source: taxonomy.sources[f.src] });
    return { taxonomy, flags, brands, i18n };
  };

  RFL.loadData = function () {
    if (RFL._dataP) return RFL._dataP;
    const get = n => fetch(chrome.runtime.getURL(`data/${n}.json`)).then(r => r.json());
    RFL._dataP = Promise.all([get('redflags'), get('brands'), get('i18n')])
      .then(([t, b, i]) => (RFL.data = RFL.buildData(t, b, i)));
    return RFL._dataP;
  };

  // Localized string lookup with English fallback.
  RFL.t = function (data, lang, key, vars) {
    const S = data.i18n.strings;
    let s = (S[lang] && S[lang].ui[key]) || S.en.ui[key] || key;
    if (vars) for (const k of Object.keys(vars)) s = s.replace(`{${k}}`, vars[k]);
    return s;
  };
  RFL.flagText = function (data, lang, id) {
    const S = data.i18n.strings;
    const f = (S[lang] && S[lang].flags[id]) || S.en.flags[id];
    return { name: f ? f[0] : id, explain: f ? f[1] : '' };
  };
})(typeof globalThis !== 'undefined' ? globalThis : window);
