// ClearConsent settings popup.
const DEFAULT_ENDPOINT = 'https://openrouter.ai/api/v1/chat/completions';
const DEFAULT_MODEL = 'openai/gpt-4o-mini';
const $ = id => document.getElementById(id);

function fillLanguages() {
  globalThis.CC_LANGUAGES.forEach(l => {
    const o = document.createElement('option');
    o.value = l.code; o.textContent = l.name;
    $('language').appendChild(o);
  });
}

function fillPersonas(current) {
  const box = $('personas');
  box.innerHTML = '';
  Object.entries(globalThis.CC_PERSONAS).forEach(([id, p]) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.textContent = p.label;
    b.setAttribute('aria-pressed', String(current === id));
    b.addEventListener('click', () => {
      const s = { persona: id, language: p.language, level: p.level, size: p.size };
      chrome.storage.local.set(s, () => show(s));
    });
    box.appendChild(b);
  });
}

function show(s) {
  $('language').value = s.language;
  $('level').value = s.level;
  $('size').value = s.size;
  fillPersonas(s.persona);
}

function saveField(key) {
  return () => chrome.storage.local.set({ [key]: $(key).value, persona: '' }, () => {
    chrome.storage.local.get(Object.keys(globalThis.CC_DEFAULT_SETTINGS), show);
  });
}

async function refreshKeyStatus() {
  const { aiKey } = await chrome.storage.session.get('aiKey');
  $('keystatus').textContent = aiKey ? '✔ A key is set for this browser session.' : 'No key set. The demo can still show saved results.';
}

fillLanguages();
chrome.storage.local.get(Object.keys(globalThis.CC_DEFAULT_SETTINGS).concat(['aiModel', 'aiEndpoint']), stored => {
  show(Object.assign({}, globalThis.CC_DEFAULT_SETTINGS, stored));
  $('model').value = stored.aiModel || DEFAULT_MODEL;
  $('endpoint').value = stored.aiEndpoint || DEFAULT_ENDPOINT;
});
['language', 'level', 'size'].forEach(k => $(k).addEventListener('change', saveField(k)));
$('model').addEventListener('change', () => chrome.storage.local.set({ aiModel: $('model').value.trim() || DEFAULT_MODEL }));
$('endpoint').addEventListener('change', () => chrome.storage.local.set({ aiEndpoint: $('endpoint').value.trim() || DEFAULT_ENDPOINT }));
$('savekey').addEventListener('click', async () => {
  const v = $('key').value.trim();
  if (!v) return;
  await chrome.storage.session.set({ aiKey: v });
  $('key').value = '';
  refreshKeyStatus();
});
$('clearkey').addEventListener('click', async () => {
  await chrome.storage.session.remove('aiKey');
  refreshKeyStatus();
});
refreshKeyStatus();
