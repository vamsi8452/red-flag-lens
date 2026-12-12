// callModel({provider, model, system, user, schema, apiKey, signal, maxTokens}) -> parsed JSON
// Only the service worker imports this. Keys come from chrome.storage.local at runtime, never from files.

export const PROVIDERS = {
  anthropic: { label: 'Anthropic (Claude)', defaultModel: 'claude-haiku-5-5', origin: 'https://api.anthropic.com/*',
    models: ['claude-haiku-5-5', 'claude-sonnet-5-5', 'claude-opus-5-5'] },
  // Unverified per SDD §6.7: model IDs and CORS from extensions must be tested during setup.
  openai: { label: 'OpenAI (unverified)', defaultModel: 'gpt-6.1-terra', origin: 'https://api.openai.com/*', models: ['gpt-6.1-terra'] },
  gemini: { label: 'Google Gemini (unverified)', defaultModel: 'gemini-3.8-flash', origin: 'https://generativelanguage.googleapis.com/*', models: ['gemini-3.8-flash'] }
};

export class ModelError extends Error {
  constructor(message, status) { super(message); this.status = status; }
}

function parseJsonLoose(text) {
  const t = String(text || '').trim();
  try { return JSON.parse(t); } catch (_) { /* fall through */ }
  const m = t.match(/\{[\s\S]*\}/);
  if (m) return JSON.parse(m[0]);
  throw new ModelError('Model did not return JSON');
}

async function postJson(url, headers, body, signal) {
  const r = await fetch(url, { method: 'POST', headers, body: JSON.stringify(body), signal });
  const text = await r.text();
  if (!r.ok) throw new ModelError(`HTTP ${r.status}: ${text.slice(0, 300)}`, r.status);
  return JSON.parse(text);
}

async function callAnthropic({ model, system, user, schema, apiKey, signal, maxTokens }) {
  const headers = {
    'x-api-key': apiKey,
    'anthropic-version': '2023-06-01',
    'content-type': 'application/json',
    'anthropic-dangerous-direct-browser-access': 'true'
  };
  const body = { model, max_tokens: maxTokens, system, messages: [{ role: 'user', content: user }], output_config: { format: { type: 'json_schema', schema } } };
  // Short, latency-sensitive calls: Haiku runs without thinking; larger models get low effort.
  if (/^claude-haiku/.test(model)) body.thinking = { type: 'disabled' };
  else body.output_config.effort = 'low';
  let res;
  try {
    res = await postJson('https://api.anthropic.com/v1/messages', headers, body, signal);
  } catch (e) {
    if (e.status !== 400) throw e;
    // Retry once with a plainer request (SDD §6.7: on 400 about output_config, retry without it and validate locally).
    const plain = { model, max_tokens: maxTokens, system: system + '\nReply with one JSON object only.', messages: [{ role: 'user', content: user }] };
    res = await postJson('https://api.anthropic.com/v1/messages', headers, plain, signal);
  }
  if (res.stop_reason === 'refusal') throw new ModelError('Model declined the request');
  const text = (res.content || []).filter(b => b.type === 'text').map(b => b.text).join('');
  return parseJsonLoose(text);
}

async function callOpenAI({ model, system, user, schema, apiKey, signal, maxTokens }) {
  const res = await postJson('https://api.openai.com/v1/chat/completions',
    { 'authorization': `Bearer ${apiKey}`, 'content-type': 'application/json' },
    { model, max_completion_tokens: maxTokens, messages: [{ role: 'system', content: system }, { role: 'user', content: user }],
      response_format: { type: 'json_schema', json_schema: { name: 'flags', schema, strict: true } } }, signal);
  return parseJsonLoose(res.choices && res.choices[0] && res.choices[0].message && res.choices[0].message.content);
}

async function callGemini({ model, system, user, schema, apiKey, signal, maxTokens }) {
  const res = await postJson(`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`,
    { 'x-goog-api-key': apiKey, 'content-type': 'application/json' },
    { systemInstruction: { parts: [{ text: system }] }, contents: [{ role: 'user', parts: [{ text: user }] }],
      generationConfig: { maxOutputTokens: maxTokens, responseMimeType: 'application/json', responseJsonSchema: schema } }, signal);
  const parts = res.candidates && res.candidates[0] && res.candidates[0].content && res.candidates[0].content.parts;
  return parseJsonLoose(parts && parts.map(p => p.text || '').join(''));
}

// onBody(bodyString) lets the pipeline keep the exact request text for the privacy test (memory only).
export async function callModel(opts) {
  const o = Object.assign({ provider: 'anthropic', maxTokens: 1500 }, opts);
  if (!o.apiKey) throw new ModelError('No API key');
  if (o.onBody) o.onBody(`${o.system}\n${o.user}`);
  if (o.provider === 'openai') return callOpenAI(o);
  if (o.provider === 'gemini') return callGemini(o);
  return callAnthropic(o);
}
