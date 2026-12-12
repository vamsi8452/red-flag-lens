// Local redaction (SDD §6.3). The map lives only in memory in this content script.
// redact(text, ctx) is deterministic: the same email always gets the same labels,
// so recorded fixtures with placeholders restore correctly later.
(function (root) {
  'use strict';
  const RFL = root.RFL;
  const LABEL_RE = /\[(EMAIL|NAME|PHONE|ID|ACCOUNT|AMOUNT|POSTAL|ADDRESS|QUERY)_\d+\]/g;
  const NAME_STOP = new Set(['Customer', 'Customers', 'Families', 'Family', 'Sir', 'Madam', 'Team', 'All', 'Friend', 'There', 'Everyone', 'User', 'Member', 'Valued']);
  const ORG_NAME = /\b(hr|team|services?|bank|centre|center|library|school|agency|news|logistics|foods?|billing|transfer|e-transfer|post|parcel|prize|immigration|account|careers|support|security|inc|ltd|corp|canada|government|office|department|news)\b/i;
  const TITLE_WORDS = /^(Capt|Captain|Mr|Ms|Mrs|Dr|Officer|Investigator|Sgt|Prof)\.?$/;
  const escRe = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

  RFL.newRedaction = function () {
    return { map: {}, byValue: {}, counters: {}, names: [], originals: new Set() };
  };

  function label(ctx, kind, value) {
    const key = kind + '\u0000' + value;
    if (ctx.byValue[key]) return ctx.byValue[key];
    ctx.counters[kind] = (ctx.counters[kind] || 0) + 1;
    const l = `[${kind}_${ctx.counters[kind]}]`;
    ctx.byValue[key] = l;
    ctx.map[l] = value;
    return l;
  }

  function isBrand(word) {
    const d = RFL.data;
    if (!d) return false;
    const w = word.toLowerCase();
    return d.brands.brands.some(b => b.tokens.some(t => t === w || t.split(' ').includes(w)));
  }

  function addName(ctx, full) {
    full = RFL.norm(full);
    if (!full || ctx.names.includes(full)) return;
    const words = full.split(' ').filter(w => !TITLE_WORDS.test(w));
    if (!words.length || words.some(w => NAME_STOP.has(w) || isBrand(w))) return;
    const clean = words.join(' ');
    if (!ctx.names.includes(clean)) ctx.names.push(clean);
    if (words.length > 1) words.forEach(w => { if (w.length >= 3 && !ctx.names.includes(w)) ctx.names.push(w); });
  }

  // Person display names: no org words, no brand tokens.
  RFL.personNameFrom = function (displayName) {
    const n = RFL.norm(String(displayName || '').replace(/\([^)]*\)/g, ''));
    if (!n || ORG_NAME.test(n) || n.split(' ').some(isBrand)) return null;
    return /^[A-Z][a-z]+\.?( [A-Z][a-z]+\.?)*$/.test(n) ? n : null;
  };

  function learnNames(text, ctx) {
    const pats = [
      [/\b(?:Hi|Dear|Hello|Hey|Grandma),?\s+([A-Z][a-z]+)/g, 1],
      [/\b(?:Mr|Ms|Mrs|Dr|Officer|Investigator|Capt|Captain|Sgt)\.?\s+([A-Z][a-z]+(?:\s[A-Z][a-z]+)?)/g, 1],
      [/\b([A-Z][a-z]+ [A-Z][a-z]+) sent you\b/g, 1]
    ];
    for (const [re, g] of pats) {
      let m;
      re.lastIndex = 0;
      while ((m = re.exec(text))) addName(ctx, m[g]);
    }
  }

  // opts.personNames: display names known to be people (from the From header).
  RFL.redact = function (text, ctx, opts) {
    ctx = ctx || RFL.newRedaction();
    let s = String(text == null ? '' : text);
    (opts && opts.personNames || []).forEach(n => { const p = RFL.personNameFrom(n); if (p) addName(ctx, p); });
    learnNames(s, ctx);

    // 1. emails: keep the domain, hide the local part.
    s = s.replace(/([A-Za-z0-9._%+-]+)@([A-Za-z0-9.-]+\.[A-Za-z]{2,})/g, (all, local, dom) => {
      ctx.originals.add(all);
      return `${label(ctx, 'EMAIL', local)}@${dom}`;
    });
    // 2. URL query strings
    s = s.replace(/(https?:\/\/[^\s"'<>?#]+)(\?[^\s"'<>#]*)/g, (all, base, q) => { ctx.originals.add(q); return base + label(ctx, 'QUERY', q); });
    const simple = (re, kind) => { s = s.replace(re, m => { ctx.originals.add(m); return label(ctx, kind, m); }); };
    simple(/(\+?1[\s-]?)?\(?\b\d{3}\)?[\s-]?\d{3}[\s-]?\d{4}\b/g, 'PHONE');          // 3. phones
    simple(/\b\d{3}[\s-]?\d{3}[\s-]?\d{3}\b/g, 'ID');                                // 4. SIN-like
    simple(/\b\d{7,16}\b/g, 'ACCOUNT');                                             // 5. account-like
    simple(/\$\s?\d[\d,]*(\.\d{2})?/g, 'AMOUNT');                                    // 6. amounts
    simple(/\b[A-Z]\d[A-Z]\s?\d[A-Z]\d\b/g, 'POSTAL');                               // 7. postal codes
    simple(/\b\d+\s+\w+(\s\w+)?\s(St|Street|Ave|Avenue|Rd|Road|Blvd|Dr)\b/g, 'ADDRESS'); // 8. street addresses
    // 9. names (longest first so "Lisa Chen" wins over "Lisa")
    const names = ctx.names.slice().sort((a, b) => b.length - a.length);
    for (const n of names) {
      const re = new RegExp(`(^|[^\\p{L}\\[_])${escRe(n)}(?![\\p{L}])`, 'gu');
      s = s.replace(re, (all, pre) => { ctx.originals.add(n); return pre + label(ctx, 'NAME', n); });
    }
    return s;
  };

  RFL.restore = function (str, map) {
    return String(str == null ? '' : str).replace(LABEL_RE, l => (map && Object.prototype.hasOwnProperty.call(map, l) ? map[l] : l));
  };
})(typeof globalThis !== 'undefined' ? globalThis : window);
