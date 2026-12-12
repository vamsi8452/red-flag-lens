// Code evidence checker (SDD §6.4). Runs before and after the AI checker.
const norm = s => String(s == null ? '' : s).replace(/\s+/g, ' ').trim().toLowerCase();
const normUrl = s => String(s || '').trim().replace(/\/+$/, '');

// flags: [{flag, evidence, source}] -> {kept, removed:[{flag, reason}]}
export function validateFlags(flags, { haystack, tax, allowed }) {
  const hay = norm(haystack);
  const kept = [], removed = [];
  const seen = new Set();
  for (const f of flags || []) {
    const id = f && f.flag;
    let reason = null;
    if (!id || !tax[id]) reason = 'unknown id';
    else if (allowed && !allowed.includes(id)) reason = 'not allowed for this agent';
    else if (!f.evidence || norm(f.evidence).length < 2 || String(f.evidence).length > 300) reason = 'bad evidence';
    else if (!hay.includes(norm(f.evidence))) reason = 'evidence not in email';
    else if (normUrl(f.source) !== normUrl(tax[id].source)) reason = 'wrong source';
    else if (seen.has(id)) reason = 'duplicate';
    if (reason) { removed.push({ flag: id, reason }); continue; }
    seen.add(id);
    kept.push({ flag: id, evidence: String(f.evidence).trim(), source: tax[id].source });
  }
  return { kept, removed };
}

// Explainer text must not contain banned words (in English or the chosen language).
export function explanationOk(ex, lang, banned) {
  if (!ex) return false;
  const words = (banned.en || []).concat(banned[lang] || []);
  const texts = [].concat(ex.sentences || [], [ex.action || ''], Object.values(ex.perFlag || {}));
  return !texts.some(t => words.some(w => {
    if (/^[\x00-\x7F]+$/.test(w) || /^[a-zà-ÿ]+$/i.test(w)) return new RegExp(`(^|[^\\p{L}])${w}([^\\p{L}]|$)`, 'iu').test(t);
    return t.includes(w);
  }));
}

// Shape the explainer output into SDD §6.4: perFlag as an object, max 3 sentences.
export function shapeExplanation(raw, lang, ids) {
  if (!raw || typeof raw !== 'object') return null;
  const perFlag = {};
  for (const p of raw.perFlag || []) if (p && ids.includes(p.flag) && typeof p.text === 'string') perFlag[p.flag] = p.text.trim();
  const sentences = (raw.sentences || []).filter(s => typeof s === 'string' && s.trim()).slice(0, 3).map(s => s.trim());
  const action = typeof raw.action === 'string' ? raw.action.trim() : '';
  if (!sentences.length || !action) return null;
  return { lang, sentences, action, perFlag };
}
