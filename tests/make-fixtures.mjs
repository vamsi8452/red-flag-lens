// Dev tool: generates extension/data/fixtures.json from the ground truth in demo/data/emails.js (SDD §10).
// Recorded fixtures (Options -> Record fixtures -> Export) replace these. Run: node tests/make-fixtures.mjs
import fs from 'node:fs';
import vm from 'node:vm';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const ctx = { window: {} };
vm.runInNewContext(fs.readFileSync(path.join(root, 'demo/data/emails.js'), 'utf8'), ctx);
const emails = ctx.window.MOCK_EMAILS;

const SENDER = ['R01', 'R02', 'R03', 'R06'];
const LINK = ['R04', 'R05', 'R07'];
const out = {};
for (const e of emails) {
  const ids = Object.keys(e.expect).sort();
  const agents = [];
  const s = ids.filter(i => SENDER.includes(i));
  const l = ids.filter(i => LINK.includes(i));
  const w = ids.filter(i => !SENDER.includes(i) && !LINK.includes(i));
  if (s.length) agents.push({ agent: 'sender', found: s, removedByChecker: [] });
  if (l.length) agents.push({ agent: 'link', found: l, removedByChecker: [] });
  if (w.length) agents.push({ agent: 'wording', found: w, removedByChecker: [] });
  out[e.id] = { mode: 'fixture', flags: ids.map(id => ({ flag: id, evidence: e.expect[id] })), agents, generated: true };
}

// S05 as specified in SDD §10, including the deliberate R14 removal so the demo shows the checker.
out.S05 = {
  mode: 'fixture',
  flags: [
    { flag: 'R11', evidence: 'I cannot show the unit, but I can mail you the keys' },
    { flag: 'R08', evidence: 'Many students want it' },
    { flag: 'R13', evidence: 'passport and SIN' },
    { flag: 'R17', evidence: 'WhatsApp' },
    { flag: 'R03', evidence: 'lisa.chen.rentals@othermail.test' }
  ],
  explain: {
    en: {
      sentences: ['The sender says they cannot show you the unit but wants a deposit first.', 'They also ask for your passport and SIN and want to move to WhatsApp.'],
      action: 'Do not send money or ID until you have seen the unit in person and checked who owns it.'
    }
  },
  agents: [
    { agent: 'sender', found: ['R03'], removedByChecker: [] },
    { agent: 'wording', found: ['R11', 'R08', 'R13', 'R17', 'R14'], removedByChecker: ['R14'] }
  ]
};

fs.writeFileSync(path.join(root, 'extension/data/fixtures.json'), JSON.stringify(out, null, 1) + '\n');
console.log(`Wrote fixtures for ${Object.keys(out).length} emails.`);
