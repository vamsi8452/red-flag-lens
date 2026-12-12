# Red Flag Lens — Inbox Guard (hackathon prototype)

A Manifest V3 Chrome extension that flags **warning signs** in a **fake** demo inbox. Rules and redaction run first, on this computer; AI is an optional upgrade on top. It gives warnings, not verdicts, and never says "safe" or "scam".

Full spec: [SDD.md](SDD.md). Rules for contributors and Claude Code: [CLAUDE.md](CLAUDE.md).

## Run it

1. `chrome://extensions` → turn on **Developer mode** → **Load unpacked** → pick the `extension/` folder.
2. On the extension's **Details** page, turn on **Allow access to file URLs**.
3. Open `demo/inbox.html` in Chrome. Click **Open scammer console** and send N03 → S05 → S01 → S02 → T01.
4. Optional AI: right-click the extension icon → **Options**. Pick a mode, paste an API key (stored only in `chrome.storage.local`), click **Test key**.

Modes: **Full** (orchestrator + sender/link/wording specialists + evidence checker + explainer), **Cheap** (one merged call + explainer), **Offline** (rules only, nothing sent), **Fixtures** (saved demo answers, nothing sent).

If AI fails or times out (12 s), the banner keeps the offline result with the badge "Offline checks". Fallback chain: API → Chrome's on-device Prompt API (if available, English) → keyword rules → fixtures (Fixtures mode).

## Test it

```bash
node tests/run-rules.mjs
```
Checks offline recall on R01–R07/R19, zero signs on N01–N06, and that redaction leaks no personal details (no browser or network needed).

In Chrome, open `tests/eval.html` (the extension injects into it) for the full §13 eval: offline run, AI run ×3, privacy check of the exact request bodies, and the T01 injection test.

`node tests/make-fixtures.mjs` regenerates `extension/data/fixtures.json` from ground truth. Recorded fixtures (Options → Record fixtures → Export) replace it.

## Layout

```
extension/   manifest, background.js (service worker), options page
  content/   ns, extract, rules, redact, speak, banner, main (content scripts)
  lib/       pipeline, providers, prompts, validate (service worker modules)
  data/      redflags.json, brands.json, i18n.json, fixtures.json
demo/        inbox.html + console.html, data/emails.js (22 made-up emails)
tests/       eval.html/js (in-browser), run-rules.mjs, make-fixtures.mjs
docs/        responsible-ai.md
```

## Privacy

- Names, emails, phones, amounts, ID/account numbers, postal codes and street addresses are replaced with labels like `[NAME_1]` inside the content script. Only redacted text goes to the service worker and the AI API. The label map lives in memory and is never stored or sent.
- Stored in `chrome.storage.local`: mode, language, provider, model, API key, display preferences (text size, contrast), a daily usage counter, and recorded fixtures (redacted) if you turn recording on.
- No analytics. No logs of email text.

## Status / not yet verified

- AI paths have not been run against a live key in this build; run **Test key** and the AI eval at setup.
- OpenAI/Gemini model IDs and CORS from extensions are unverified (SDD §6.7).
- Translations in `extension/data/i18n.json` need review by a fluent speaker for each language.
