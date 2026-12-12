// AI pipeline (SDD §6.8). Receives REDACTED email data only.
import { callModel, PROVIDERS } from './providers.js';
import { AGENTS, buildSystem, buildUser, buildExplainer, agentSchema } from './prompts.js';
import { validateFlags, explanationOk, shapeExplanation } from './validate.js';

const TIMEOUT_MS = 12000;
const DAILY_CAP = 300;
const DEFAULTS = { provider: 'anthropic', model: 'claude-haiku-5-5', apiKey: '', mode: 'full', lang: 'en', recordFixtures: false };

let dataP = null;
export function loadData() {
  if (!dataP) {
    const get = n => fetch(chrome.runtime.getURL(`data/${n}.json`)).then(r => r.json());
    dataP = Promise.all([get('redflags'), get('i18n'), get('fixtures')]).then(([taxonomy, i18n, fixtures]) => {
      const tax = {};
      for (const f of taxonomy.flags) tax[f.id] = Object.assign({}, f, { source: taxonomy.sources[f.src] });
      return { tax, i18n, fixtures };
    });
  }
  return dataP;
}

export async function getSettings() {
  return Object.assign({}, DEFAULTS, await chrome.storage.local.get(Object.keys(DEFAULTS)));
}

async function underDailyCap() {
  const today = new Date().toISOString().slice(0, 10);
  const { usage } = await chrome.storage.local.get('usage');
  const u = usage && usage.date === today ? usage : { date: today, count: 0 };
  if (u.count >= DAILY_CAP) return false;
  u.count += 1;
  await chrome.storage.local.set({ usage: u });
  return true;
}

function withTimeout(fn, ms) {
  const ac = new AbortController();
  const timer = setTimeout(() => ac.abort(new Error('timeout')), ms);
  return Promise.race([
    fn(ac.signal),
    new Promise((_, rej) => ac.signal.addEventListener('abort', () => rej(new Error('timeout'))))
  ]).finally(() => clearTimeout(timer));
}

const ids = flags => flags.map(f => f.flag);
function mergeFlags(first, second) {
  const out = first.slice();
  for (const f of second) if (!out.some(o => o.flag === f.flag)) out.push(f);
  return out.sort((a, b) => a.flag.localeCompare(b.flag));
}

// Request the on-device Prompt API can run in the content script (English only).
export async function promptApiRequest(emailData, ruleHits) {
  const { tax } = await loadData();
  return {
    system: buildSystem('wording'),
    user: buildUser({ tax, allowed: AGENTS.wording.allowed, ruleHits, emailData }),
    schema: agentSchema('wording', AGENTS.wording.allowed)
  };
}

async function explain({ s, tax, i18n, flags, lang, signal, bodies }) {
  if (!flags.length) return null;
  const req = buildExplainer({ tax, flags, lang });
  try {
    const raw = await callModel({ provider: s.provider, model: s.model, apiKey: s.apiKey, signal, onBody: b => bodies.push(b), ...req });
    const ex = shapeExplanation(raw, lang, ids(flags));
    return ex && explanationOk(ex, lang, i18n.banned) ? ex : null; // null -> i18n templates
  } catch (_) { return null; }
}

async function runPipeline({ s, emailData, ruleHits, lang, hasLinks, signal }) {
  const { tax, i18n } = await loadData();
  const bodies = [];
  const call = (agent, extra) => callModel({
    provider: s.provider, model: s.model, apiKey: s.apiKey, signal, onBody: b => bodies.push(b),
    system: buildSystem(agent),
    user: buildUser(Object.assign({ tax, allowed: AGENTS[agent].allowed, ruleHits, emailData }, extra)),
    schema: agentSchema(agent, AGENTS[agent].allowed)
  });
  const check = (flags, allowed) => validateFlags(flags, { haystack: emailData, tax, allowed });
  const ruleChecked = check(ruleHits.map(h => Object.assign({ source: tax[h.flag].source }, h))).kept;

  let found = [];      // [{agent, flags}]
  const agents = [];
  if (s.mode === 'cheap') {
    const r = await call('merged');
    found.push({ agent: 'merged', flags: check(r.flags, AGENTS.merged.allowed).kept, raw: r.flags || [] });
  } else {
    let run = ['sender', 'wording'].concat(hasLinks ? ['link'] : []);
    try {
      const o = await call('orchestrator');
      const picked = (o.run || []).filter(a => ['sender', 'link', 'wording'].includes(a));
      run = Array.from(new Set(picked.concat(['wording'])));
      agents.push({ agent: 'orchestrator', found: run, removedByChecker: [] });
    } catch (e) {
      if (signal.aborted) throw e;
      agents.push({ agent: 'orchestrator', found: run, removedByChecker: [], note: 'default plan' });
    }
    const settled = await Promise.allSettled(run.map(a => call(a).then(r => ({ agent: a, r }))));
    if (settled.every(x => x.status === 'rejected')) throw settled[0].reason;
    for (const x of settled) if (x.status === 'fulfilled') {
      found.push({ agent: x.value.agent, flags: check(x.value.r.flags, AGENTS[x.value.agent].allowed).kept, raw: x.value.r.flags || [] });
    }
  }

  // Code checker -> AI checker -> code checker.
  const candidates = found.flatMap(f => f.flags);
  let kept = check(candidates).kept;
  if (s.mode !== 'cheap' && kept.length) {
    try {
      const r = await call('checker', { candidates: kept });
      kept = check(r.flags).kept.filter(k => candidates.some(c => c.flag === k.flag)); // checker may only remove
    } catch (e) { if (signal.aborted) throw e; }
  }
  for (const f of found) {
    const all = Array.from(new Set(f.raw.map(r => r && r.flag).filter(Boolean)));
    agents.push({ agent: f.agent, found: all, removedByChecker: all.filter(id => !kept.some(k => k.flag === id) && !ruleChecked.some(k => k.flag === id)) });
  }
  if (s.mode !== 'cheap') agents.push({ agent: 'checker', found: ids(kept), removedByChecker: [] });

  const final = mergeFlags(ruleChecked, kept);
  const ex = await explain({ s, tax, i18n, flags: final, lang, signal, bodies });
  agents.push({ agent: 'explainer', found: ex ? [lang] : [], removedByChecker: [] });
  return { ok: true, mode: 'ai', flags: final, explain: ex, agents, aiSaw: emailData, model: s.model, bodies };
}

async function fixtureResult(emailId, lang, emailData) {
  const { fixtures, tax } = await loadData();
  const { recordedFixtures } = await chrome.storage.local.get('recordedFixtures');
  const fx = (recordedFixtures && recordedFixtures[emailId]) || fixtures[emailId];
  if (!fx) return { ok: false, reason: 'no-fixture' };
  const flags = (fx.flags || []).filter(f => tax[f.flag]).map(f => ({ flag: f.flag, evidence: f.evidence, source: tax[f.flag].source }));
  const explainAll = {};
  for (const [l, ex] of Object.entries(fx.explain || {})) {
    const perFlag = Array.isArray(ex.perFlag) ? Object.fromEntries(ex.perFlag.map(p => [p.flag, p.text])) : (ex.perFlag || {});
    explainAll[l] = { lang: l, sentences: ex.sentences || [], action: ex.action || '', perFlag };
  }
  return { ok: true, mode: 'fixture', flags, explainAll, agents: fx.agents || [], aiSaw: emailData };
}

async function record(emailId, lang, res) {
  const { recordedFixtures = {} } = await chrome.storage.local.get('recordedFixtures');
  const prev = recordedFixtures[emailId] || { explain: {} };
  recordedFixtures[emailId] = {
    mode: 'fixture',
    flags: res.flags.map(f => ({ flag: f.flag, evidence: f.evidence })), // redacted evidence only
    explain: Object.assign({}, prev.explain, res.explain ? { [lang]: { sentences: res.explain.sentences, action: res.explain.action, perFlag: res.explain.perFlag } } : {}),
    agents: res.agents.filter(a => !['orchestrator', 'explainer'].includes(a.agent)).map(a => ({ agent: a.agent, found: a.found, removedByChecker: a.removedByChecker })),
    recordedAt: new Date().toISOString()
  };
  await chrome.storage.local.set({ recordedFixtures });
}

// msg: {emailId, emailData (redacted), ruleHits (redacted), lang, hasLinks, debug}
export async function analyze(msg) {
  const s = await getSettings();
  const lang = msg.lang || s.lang;
  if (s.mode === 'offline') return { ok: false, reason: 'offline-mode' };
  if (s.mode === 'fixtures') return fixtureResult(msg.emailId, lang, msg.emailData);
  const fallback = async reason => ({ ok: false, reason, promptApi: await promptApiRequest(msg.emailData, msg.ruleHits) });
  if (!s.apiKey) return fallback('no-key');
  if (!(await underDailyCap())) return fallback('daily-cap');
  try {
    const res = await withTimeout(signal => runPipeline({ s, emailData: msg.emailData, ruleHits: msg.ruleHits || [], lang, hasLinks: !!msg.hasLinks, signal }), TIMEOUT_MS);
    if (s.recordFixtures) await record(msg.emailId, lang, res);
    const bodies = res.bodies; delete res.bodies;
    if (msg.debug) res.debugBodies = bodies;
    return res;
  } catch (e) {
    return fallback(String(e && e.message || e));
  }
}

// Re-explain already-checked flags in another language.
export async function explainOnly(msg) {
  const s = await getSettings();
  if (!s.apiKey || s.mode === 'offline' || s.mode === 'fixtures') return { ok: false, reason: 'unavailable' };
  const { tax, i18n } = await loadData();
  try {
    const ex = await withTimeout(signal => explain({ s, tax, i18n, flags: msg.flags || [], lang: msg.lang, signal, bodies: [] }), TIMEOUT_MS);
    if (ex && s.recordFixtures) {
      const { recordedFixtures = {} } = await chrome.storage.local.get('recordedFixtures');
      if (recordedFixtures[msg.emailId]) {
        recordedFixtures[msg.emailId].explain[msg.lang] = { sentences: ex.sentences, action: ex.action, perFlag: ex.perFlag };
        await chrome.storage.local.set({ recordedFixtures });
      }
    }
    return ex ? { ok: true, explain: ex } : { ok: false, reason: 'no-explanation' };
  } catch (e) { return { ok: false, reason: String(e && e.message || e) }; }
}

// Code-check flags produced by the on-device Prompt API.
export async function validateOnDevice(msg) {
  const { tax } = await loadData();
  const raw = msg.flags || [];
  const kept = validateFlags(raw, { haystack: msg.emailData, tax, allowed: AGENTS.wording.allowed }).kept;
  const ruleChecked = validateFlags((msg.ruleHits || []).map(h => Object.assign({ source: tax[h.flag].source }, h)), { haystack: msg.emailData, tax }).kept;
  const all = Array.from(new Set(raw.map(r => r && r.flag).filter(Boolean)));
  return {
    ok: true, mode: 'ondevice', flags: mergeFlags(ruleChecked, kept),
    agents: [{ agent: 'on-device wording', found: all, removedByChecker: all.filter(id => !kept.some(k => k.flag === id)) }],
    aiSaw: msg.emailData
  };
}

export async function testKey(override) {
  const s = Object.assign(await getSettings(), override || {});
  if (!s.apiKey) return { ok: false, reason: 'No key entered' };
  try {
    const r = await withTimeout(signal => callModel({
      provider: s.provider, model: s.model, apiKey: s.apiKey, signal, maxTokens: 200,
      system: 'Reply with JSON only.', user: 'Return {"ok": true}.',
      schema: { type: 'object', properties: { ok: { type: 'boolean' } }, required: ['ok'], additionalProperties: false }
    }), TIMEOUT_MS);
    return { ok: r && r.ok === true, reason: r && r.ok === true ? 'OK' : 'Unexpected reply' };
  } catch (e) { return { ok: false, reason: String(e && e.message || e) }; }
}

export { PROVIDERS };
