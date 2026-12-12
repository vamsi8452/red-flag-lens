// Service worker: the only place AI APIs are called (SDD §6.6 notes). Receives redacted data only.
import { analyze, explainOnly, validateOnDevice, testKey } from './lib/pipeline.js';

const HANDLERS = {
  ANALYZE: msg => analyze(msg),
  EXPLAIN: msg => explainOnly(msg),
  VALIDATE: msg => validateOnDevice(msg),
  TEST_KEY: msg => testKey(msg.override)
};

chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
  const h = msg && HANDLERS[msg.type];
  if (!h || sender.id !== chrome.runtime.id) return false;
  Promise.resolve()
    .then(() => h(msg))
    .then(sendResponse, e => sendResponse({ ok: false, reason: String(e && e.message || e) }));
  return true; // async response
});
