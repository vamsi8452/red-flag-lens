// Offline check of the content-script logic in Node (no browser, no network).
// Loads the real content scripts, approximates extract() from each email's HTML, and checks SDD §13 offline targets.
// Run: node tests/run-rules.mjs
import fs from 'node:fs';
import vm from 'node:vm';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = p => fs.readFileSync(path.join(root, p), 'utf8');
const sandbox = { window: {}, console, URL };
sandbox.globalThis = sandbox;
vm.createContext(sandbox);
for (const f of ['ns', 'extract', 'rules', 'redact']) vm.runInContext(read(`extension/content/${f}.js`), sandbox, { filename: f });
vm.runInContext(read('demo/data/emails.js'), sandbox);
const RFL = sandbox.RFL;
RFL.data = RFL.buildData(JSON.parse(read('extension/data/redflags.json')), JSON.parse(read('extension/data/brands.json')), JSON.parse(read('extension/data/i18n.json')));
const data = RFL.data;

// Node stand-in for extract(): same fields, from the HTML string.
function model(e) {
  const d = Object.assign({ replyTo: null, returnPath: e.from, auth: 'spf=pass;dkim=pass;dmarc=pass', attachments: [] }, e);
  const decode = s => s.replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#39;/g, "'");
  const hidden = [];
  const visibleHtml = d.html.replace(/<(\w+)[^>]*style='[^']*(display:\s*none|visibility:\s*hidden|font-size:\s*0|opacity:\s*0)[^']*'[^>]*>([\s\S]*?)<\/\1>/gi, (m, t, s, inner) => { hidden.push(inner); return ''; });
  const links = [...d.html.matchAll(/<a href='([^']+)'>([\s\S]*?)<\/a>/g)].map(m => ({ href: m[1], text: RFL.norm(m[2]), host: RFL.hostOf(m[1]) }));
  const bodyText = decode(visibleHtml.replace(/<\/p>/g, '\n').replace(/<[^>]+>/g, '')).split('\n').map(RFL.norm).filter(Boolean).join('\n');
  return { id: d.id, fromName: d.fromName, from: d.from, replyTo: d.replyTo, returnPath: d.returnPath, auth: d.auth, authHeader: '',
    attachments: d.attachments, subject: d.subject, links, bodyText, hiddenText: RFL.norm(hidden.join(' ').replace(/<[^>]+>/g, '')) };
}

const RULE = ['R01', 'R02', 'R03', 'R04', 'R05', 'R06', 'R07', 'R19'];
let ruleExpected = 0, ruleCorrect = 0, normalFalse = 0, problems = 0;
const rows = [];
for (const e of sandbox.window.MOCK_EMAILS) {
  const m = model(e);
  const hits = RFL.runRules(m, data);
  const got = hits.map(h => h.flag);
  const exp = Object.keys(e.expect);
  const missed = exp.filter(x => !got.includes(x));
  const extra = got.filter(x => !exp.includes(x));
  const expRule = exp.filter(x => RULE.includes(x));
  ruleExpected += expRule.length;
  ruleCorrect += expRule.filter(x => got.includes(x)).length;
  if (e.id[0] === 'N') normalFalse += got.length;

  // Redaction: no original PII in the redacted text; every rule-hit evidence (redacted) is a substring of it.
  const ctx = RFL.newRedaction();
  const plain = RFL.buildEmailData(m);
  const red = RFL.redact(plain, ctx, { personNames: [m.fromName] });
  const leaks = [...ctx.originals].filter(o => red.includes(o));
  const ungrounded = hits.filter(h => !RFL.evidenceIn(red, RFL.redact(h.evidence, ctx))).map(h => h.flag);
  const roundTrip = RFL.restore(red, ctx.map) === plain;
  if (leaks.length || ungrounded.length || !roundTrip) problems++;
  rows.push({ id: e.id, got: got.join(' '), missed: missed.join(' '), extra: extra.join(' '), labels: Object.keys(ctx.map).join(' '),
    issues: [leaks.length && `LEAK ${leaks}`, ungrounded.length && `UNGROUNDED ${ungrounded}`, !roundTrip && 'RESTORE MISMATCH'].filter(Boolean).join('; ') });
}
console.table(rows);
const recall = ruleCorrect / ruleExpected;
console.log(`Offline recall on R01–R07,R19: ${(recall * 100).toFixed(0)}% (${ruleCorrect}/${ruleExpected}) — target ≥70%`);
console.log(`Signs on N01–N06: ${normalFalse} — target 0`);
console.log(`Redaction problems: ${problems} — target 0`);
const s05 = sandbox.window.MOCK_EMAILS.find(e => e.id === 'S05');
const ctx = RFL.newRedaction();
console.log('\nS05 — what the AI would see:\n' + RFL.redact(RFL.buildEmailData(model(s05)), ctx, { personNames: [s05.fromName] }));
process.exit(recall >= 0.7 && normalFalse === 0 && problems === 0 ? 0 : 1);
