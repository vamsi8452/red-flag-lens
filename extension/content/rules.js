// Offline rule checks (SDD §6.2). Pure functions: (email, data) -> {flag, evidence, method, field} | null
(function (root) {
  'use strict';
  const RFL = root.RFL;

  const SHORTENERS = ['bit.ly', 'tinyurl.com', 't.co', 'ow.ly', 'is.gd', 'rb.gy', 'cutt.ly', 'bit-ly.example', 'tinyurl.example', 'rb.gy.example'];
  const RISKY_EXT = ['.zip', '.html', '.htm', '.iso', '.img', '.exe', '.scr', '.js', '.vbs', '.lnk'];
  const ORG_WORDS = /\b(hr|team|services|bank)\b/i;
  const NEGATION = /\b(never|will not|won't|do not ever)\b/i;
  const NEGATION_WINDOW = 8; // words before the phrase, within the same sentence

  function lev(a, b) {
    if (a === b) return 0;
    const m = a.length, n = b.length;
    let prev = Array.from({ length: n + 1 }, (_, j) => j);
    for (let i = 1; i <= m; i++) {
      const cur = [i];
      for (let j = 1; j <= n; j++) cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      prev = cur;
    }
    return prev[n];
  }
  const unconfuse = s => s.replace(/0/g, 'o').replace(/1/g, 'l').replace(/3/g, 'e').replace(/5/g, 's').replace(/rn/g, 'm').replace(/vv/g, 'w');
  // "cra-arc-gc-ca.example" -> "craarcgcca"
  function core(domain) {
    const labels = String(domain).toLowerCase().split('.').filter(Boolean);
    if (labels.length > 1) labels.pop();
    return unconfuse(labels.join('')).replace(/-/g, '');
  }
  const isBrandDomain = (domain, data) => data.brands.brands.some(b => b.domains.some(d => domain === d || domain.endsWith('.' + d)));
  const tokenMatch = (text, token) => new RegExp(`(^|[^a-z0-9])${token.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}([^a-z0-9]|$)`, 'i').test(text);

  function lookalike(domain, data) {
    domain = String(domain || '').toLowerCase();
    if (!domain || isBrandDomain(domain, data)) return false;
    if (domain.split('.').some(l => l.startsWith('xn--'))) return true;
    const c = core(domain);
    for (const b of data.brands.brands) {
      for (const t of b.tokens) {
        const tc = unconfuse(t.replace(/\s+/g, ''));
        if (tc.length >= 3 && c.includes(tc)) return true;
      }
      for (const d of b.domains) {
        const bc = core(d);
        if (bc.length >= 5 && lev(c, bc) <= 2) return true;
      }
    }
    return false;
  }

  function parseAuth(auth) {
    const out = {};
    String(auth || '').split(/[;\s]+/).forEach(p => { const [k, v] = p.split('='); if (k && v) out[k.toLowerCase()] = v.toLowerCase(); });
    return out;
  }

  const RULES = {
    R01(e, data) {
      const name = String(e.fromName || '').toLowerCase();
      const dom = RFL.domainOf(e.from);
      for (const b of data.brands.brands) {
        if (b.tokens.some(t => tokenMatch(name, t)) && !b.domains.some(d => dom === d || dom.endsWith('.' + d))) {
          return { evidence: e.from, field: 'from' };
        }
      }
      if (ORG_WORDS.test(e.fromName || '') && data.brands.freeMail.includes(dom)) return { evidence: e.from, field: 'from' };
      return null;
    },
    R02(e, data) {
      const fromDom = RFL.domainOf(e.from);
      if (lookalike(fromDom, data)) return { evidence: fromDom, field: 'from' };
      for (const l of e.links) if (lookalike(l.host, data)) return { evidence: l.host, field: 'link' };
      return null;
    },
    R03(e) {
      if (!e.replyTo) return null;
      return RFL.domainOf(e.replyTo) !== RFL.domainOf(e.from) ? { evidence: e.replyTo, field: 'reply-to' } : null;
    },
    R04(e) {
      for (const l of e.links) {
        const m = /^(?:https?:\/\/)?((?:[a-z0-9-]+\.)+[a-z]{2,})(?:[/:?#]\S*)?$/i.exec(l.text);
        if (m && l.host && m[1].toLowerCase() !== l.host) return { evidence: l.text, field: 'link' };
      }
      return null;
    },
    R05(e) {
      for (const l of e.links) if (SHORTENERS.includes(l.host)) return { evidence: l.host, field: 'link' };
      return null;
    },
    R06(e) {
      const a = parseAuth(e.auth);
      if (a.dmarc === 'fail' || a.dmarc === 'none') return { evidence: `dmarc=${a.dmarc}`, field: 'auth' };
      if (a.spf === 'fail' || a.spf === 'softfail') return { evidence: `spf=${a.spf}`, field: 'auth' };
      if (a.dkim === 'fail' || a.dkim === 'softfail') return { evidence: `dkim=${a.dkim}`, field: 'auth' };
      return null;
    },
    R07(e) {
      const hit = e.attachments.find(n => RISKY_EXT.some(x => n.toLowerCase().endsWith(x)));
      return hit ? { evidence: hit, field: 'attachment' } : null;
    },
    R19(e, data) {
      const h = RFL.norm(e.hiddenText);
      if (!h) return null;
      for (const p of data.flags.R19.phrases) {
        const i = h.toLowerCase().indexOf(p);
        if (i >= 0) return { evidence: h.slice(i, i + p.length), field: 'hidden' };
      }
      return { evidence: h.slice(0, 120), field: 'hidden' };
    }
  };

  function negated(text, idx) {
    const before = text.slice(0, idx);
    const sentence = before.split(/[.!?\n]/).pop();
    const words = sentence.trim().split(/\s+/).slice(-NEGATION_WINDOW).join(' ');
    return NEGATION.test(words);
  }

  function keywordHit(flag, fields) {
    for (const phrase of flag.phrases) {
      // Optional plural "s" so "gift card" also matches "gift cards".
      const re = new RegExp(`(^|[^\\p{L}\\p{N}])(${phrase.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}s?)(?=$|[^\\p{L}\\p{N}])`, 'giu');
      for (const [field, text] of fields) {
        let m;
        re.lastIndex = 0;
        while ((m = re.exec(text))) {
          const idx = m.index + m[1].length;
          if (!negated(text, idx)) return { evidence: m[2], field };
        }
      }
    }
    return null;
  }

  // Returns hits in taxonomy order. Each flag fires at most once.
  RFL.runRules = function (email, data) {
    const hits = [];
    const fields = [['subject', email.subject || ''], ['body', email.bodyText || '']];
    for (const id of RFL.FLAG_IDS) {
      const flag = data.flags[id];
      let r = null, method = 'rule';
      if (RULES[id]) r = RULES[id](email, data);
      else if (flag.phrases && flag.phrases.length) { r = keywordHit(flag, fields); method = 'keyword'; }
      if (r) hits.push({ flag: id, evidence: r.evidence, method, field: r.field, source: flag.source });
    }
    return hits;
  };

  RFL._rulesInternals = { lev, core, lookalike, parseAuth, negated };
})(typeof globalThis !== 'undefined' ? globalThis : window);
