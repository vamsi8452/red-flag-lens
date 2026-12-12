// ClearConsent background service worker: the only place that talks to the AI service.
// The API key lives in chrome.storage.session (memory only, cleared when the browser closes).
// It is never written to a file and never sent to web pages.

const DEFAULT_AI = {
  endpoint: 'https://openrouter.ai/api/v1/chat/completions',
  model: 'openai/gpt-6-luna'
};

const LANGUAGE_NAMES = { en: 'English', fr: 'French', bg: 'Bulgarian', hi: 'Hindi' };

const LEVEL_RULES = {
  simple: 'Use very plain words. Sentences under 20 words. No legal terms. Write for an adult who is not confident with computers.',
  standard: 'Use plain, everyday language. Sentences under 25 words. Avoid legal terms, or explain them in a few words.',
  kid: 'Write for a 12-year-old. Sentences under 12 words. Use simple, friendly words. Speak to the reader as "you".'
};

async function getAiConfig() {
  const local = await chrome.storage.local.get(['aiEndpoint', 'aiModel']);
  const session = await chrome.storage.session.get(['aiKey']);
  return {
    endpoint: local.aiEndpoint || DEFAULT_AI.endpoint,
    model: local.aiModel || DEFAULT_AI.model,
    key: session.aiKey || ''
  };
}

async function callModel(messages, maxTokens) {
  const cfg = await getAiConfig();
  if (!cfg.key) return { error: 'nokey' };
  let res;
  try {
    res = await fetch(cfg.endpoint, {
      method: 'POST',
      headers: {
        'Authorization': 'Bearer ' + cfg.key,
        'Content-Type': 'application/json',
        'X-Title': 'ClearConsent hackathon demo'
      },
      body: JSON.stringify({ model: cfg.model, messages, temperature: 0.2, max_tokens: maxTokens || 2500 })
    });
  } catch (e) {
    return { error: 'Could not reach the AI service (' + (e.message || e) + ')' };
  }
  if (!res.ok) {
    let detail = '';
    try { detail = (await res.text()).slice(0, 2000); } catch (e) {}
    return { error: 'AI service answered ' + res.status + (detail ? ': ' + detail : '') };
  }
  const data = await res.json();
  const text = data && data.choices && data.choices[0] && data.choices[0].message && data.choices[0].message.content;
  if (!text) return { error: 'The AI service sent an empty answer.' };
  return { text };
}

function extractJson(text) {
  const start = text.indexOf('{');
  const end = text.lastIndexOf('}');
  if (start < 0 || end <= start) throw new Error('no JSON in the answer');
  return JSON.parse(text.slice(start, end + 1));
}

async function analyze(docs, settings) {
  const language = LANGUAGE_NAMES[settings.language] || 'English';
  const level = LEVEL_RULES[settings.level] || LEVEL_RULES.standard;
  const system = [
    'You help people who are not confident online understand website legal documents before they agree to them.',
    'You are on the side of the reader. You explain; you never give legal advice, never say a clause is legal or illegal, and never tell the reader what to sign.',
    'Return ONLY a JSON object, no other text, in this shape:',
    '{"summary": ["..."], "flags": [{"title": "...", "category": "...", "severity": "high|medium", "quote": "...", "explanation": "..."}]}',
    'summary: 3 to 5 short bullets on what the reader is agreeing to.',
    'flags: up to 8 clauses that may work against the reader, most serious first.',
    'title: a short, specific heading for this flag, ideally 3 to 7 words. Give different flags distinct headings. Base it on the quoted clause; do not add claims or use a generic heading.',
    'category must be one of: data_sharing, ai_training, arbitration, auto_renewal, unilateral_changes, location_tracking, minors, other.',
    'quote: copy ONE sentence or clause EXACTLY as it appears in the documents, character for character, in the original language, at most 45 words. Do not shorten, fix or translate it.',
    'explanation: one or two plain sentences on what it means for the reader.',
    'Do not flag ordinary clauses that are fair to the reader, such as refunds, order confirmations, or cookies needed for the site to work.',
    'Write titles, summary and explanations in ' + language + '. ' + level
  ].join('\n');
  const user = docs.map(d => '=== ' + d.title + ' ===\n' + d.text).join('\n\n');
  const out = await callModel([{ role: 'system', content: system }, { role: 'user', content: user }], 3000);
  if (out.error) return out;
  try {
    const parsed = extractJson(out.text);
    if (!Array.isArray(parsed.summary) || !Array.isArray(parsed.flags)) throw new Error('missing summary or flags');
    return { result: parsed };
  } catch (e) {
    return { error: 'Could not read the AI answer (' + e.message + ')' };
  }
}

async function example(flag, settings) {
  const language = LANGUAGE_NAMES[settings.language] || 'English';
  const level = LEVEL_RULES[settings.level] || LEVEL_RULES.standard;
  const name = settings.storyName || 'Sam';
  const system = [
    'You explain one clause from a website legal document with a short made-up story.',
    'Write 2 to 4 sentences. Start with "Imagine" (or the same word in the target language).',
    'The story is about a made-up person called ' + name + '. Show one realistic thing that could happen to them because of this clause.',
    'Do not exaggerate, do not give legal advice, and do not say what they should do.',
    'Reply with the story only, in ' + language + '. ' + level
  ].join('\n');
  const user = 'Clause: "' + flag.quote + '"\nWhat it means: ' + flag.explanation;
  const out = await callModel([{ role: 'system', content: system }, { role: 'user', content: user }], 400);
  if (out.error) return out;
  return { story: out.text.trim() };
}

chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
  if (msg && msg.type === 'cc-analyze') {
    analyze(msg.docs, msg.settings).then(sendResponse);
    return true;
  }
  if (msg && msg.type === 'cc-example') {
    example(msg.flag, msg.settings).then(sendResponse);
    return true;
  }
  if (msg && msg.type === 'cc-has-key') {
    getAiConfig().then(cfg => sendResponse({ hasKey: !!cfg.key }));
    return true;
  }
  return false;
});
