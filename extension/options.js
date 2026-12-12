import { PROVIDERS } from './lib/providers.js';

const $ = id => document.getElementById(id);
const status = (msg, ok) => { const s = $('status'); s.textContent = msg; s.className = ok === undefined ? '' : ok ? 'ok' : 'err'; };
const DEFAULTS = { provider: 'anthropic', model: 'claude-haiku-5-5', mode: 'full', lang: 'en', recordFixtures: false };

async function init() {
  const i18n = await fetch(chrome.runtime.getURL('data/i18n.json')).then(r => r.json());
  for (const [k, p] of Object.entries(PROVIDERS)) $('provider').add(new Option(p.label, k));
  for (const l of i18n.langs) $('lang').add(new Option(l.label, l.code));
  const s = Object.assign({}, DEFAULTS, await chrome.storage.local.get(['provider', 'model', 'mode', 'lang', 'recordFixtures', 'apiKey', 'usage']));
  $('provider').value = s.provider;
  fillModels(s.provider);
  $('model').value = s.model;
  $('lang').value = s.lang;
  $('recordFixtures').checked = !!s.recordFixtures;
  document.querySelector(`input[name="mode"][value="${s.mode}"]`).checked = true;
  $('apiKey').placeholder = s.apiKey ? 'A key is saved (hidden)' : 'Paste your API key';
  const today = new Date().toISOString().slice(0, 10);
  $('usage').textContent = `AI analyses today: ${s.usage && s.usage.date === today ? s.usage.count : 0} / 300`;
  showFixtureCount();
}

function fillModels(provider) {
  const dl = $('models');
  dl.innerHTML = '';
  PROVIDERS[provider].models.forEach(m => dl.appendChild(new Option(m, m)));
}

$('provider').addEventListener('change', () => {
  fillModels($('provider').value);
  $('model').value = PROVIDERS[$('provider').value].defaultModel;
});

async function ensurePermission(provider) {
  if (provider === 'anthropic') return true;
  const origins = [PROVIDERS[provider].origin];
  if (await chrome.permissions.contains({ origins })) return true;
  return chrome.permissions.request({ origins }); // needs the click's user gesture
}

$('form').addEventListener('submit', async ev => {
  ev.preventDefault();
  const provider = $('provider').value;
  if (!(await ensurePermission(provider))) { status(`Permission for ${PROVIDERS[provider].label} was not granted.`, false); return; }
  const save = {
    provider,
    model: $('model').value.trim() || PROVIDERS[provider].defaultModel,
    mode: document.querySelector('input[name="mode"]:checked').value,
    lang: $('lang').value,
    recordFixtures: $('recordFixtures').checked
  };
  const key = $('apiKey').value.trim();
  if (key) save.apiKey = key;
  await chrome.storage.local.set(save);
  $('apiKey').value = '';
  $('apiKey').placeholder = key || (await chrome.storage.local.get('apiKey')).apiKey ? 'A key is saved (hidden)' : 'Paste your API key';
  status('Saved.', true);
});

$('test').addEventListener('click', async () => {
  const provider = $('provider').value;
  if (!(await ensurePermission(provider))) { status('Permission not granted.', false); return; }
  status('Testing…');
  const override = { provider, model: $('model').value.trim() || PROVIDERS[provider].defaultModel };
  const key = $('apiKey').value.trim();
  if (key) override.apiKey = key;
  const r = await chrome.runtime.sendMessage({ type: 'TEST_KEY', override });
  status(r && r.ok ? 'OK — the key works.' : `Failed: ${r ? r.reason : 'no response'}`, !!(r && r.ok));
});

$('clear-key').addEventListener('click', async () => {
  await chrome.storage.local.remove('apiKey');
  $('apiKey').value = '';
  $('apiKey').placeholder = 'Paste your API key';
  status('Saved key removed.', true);
});

async function showFixtureCount() {
  const { recordedFixtures = {} } = await chrome.storage.local.get('recordedFixtures');
  const ids = Object.keys(recordedFixtures);
  $('fixture-count').textContent = ids.length
    ? `Recorded: ${ids.length} emails (${ids.sort().join(', ')}).`
    : 'No recorded fixtures yet. Bundled fixtures (generated from ground truth) are used until you record.';
}

$('export').addEventListener('click', async () => {
  const bundled = await fetch(chrome.runtime.getURL('data/fixtures.json')).then(r => r.json());
  const { recordedFixtures = {} } = await chrome.storage.local.get('recordedFixtures');
  const merged = Object.assign({}, bundled, recordedFixtures);
  const url = URL.createObjectURL(new Blob([JSON.stringify(merged, null, 1)], { type: 'application/json' }));
  const a = Object.assign(document.createElement('a'), { href: url, download: 'fixtures.json' });
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  status('Exported fixtures.json. Replace extension/data/fixtures.json with it, then reload the extension.', true);
});

$('clear-fixtures').addEventListener('click', async () => {
  await chrome.storage.local.remove('recordedFixtures');
  showFixtureCount();
  status('Recorded fixtures cleared.', true);
});

chrome.storage.onChanged.addListener((c, area) => { if (area === 'local' && c.recordedFixtures) showFixtureCount(); });
init();
