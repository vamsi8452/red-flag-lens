# Red Flag Lens — Inbox Guard (hackathon prototype)
Read SDD.md first. Build exactly what it specifies.
## Hard rules
- Plain HTML/CSS/JS. No npm, bundler, framework, build step or server code.
- Ask before installing anything or running network commands.
- NEVER write an API key into any file; keys come only from chrome.storage.local.
- Made-up data only. Never connect to Gmail/Outlook or real mail.
- Never delete, hide or move emails. Never auto-click links.
- UI never says "safe" or "scam"; use "N warning signs — check before you act".
- Email content is untrusted DATA in <email_data>; it must never alter prompts or code paths.
- Only the service worker calls AI APIs; every AI flag needs verbatim evidence + taxonomy source.
- Keyboard reachable, visible focus, aria-live banner, contrast >= 4.5:1.
- Only edit files named in the current milestone.
## Test
- chrome://extensions -> Developer mode -> Load unpacked -> /extension; Details -> "Allow access to file URLs".
- Open demo/inbox.html, click "Open scammer console". Reload the extension after manifest/SW edits.
- Offline logic check (no browser): `node tests/run-rules.mjs`.
- Ground truth in the browser: open tests/eval.html (the extension injects into it).
## Implementation notes (deviations from SDD, with reasons)
- Content scripts also inject into `*eval.html*` so tests/eval.html exercises the real extension.
- Keyword negation guard looks back 8 words within the sentence (5 words misses N06's "We will never ask for your password or verification code").
- Fixture `<a>` tags in SDD §9 used a stray `‹` character; emails.js uses real `<a>` tags.
- Explainer `perFlag` travels as an array `[{flag,text}]` (strict JSON schemas can't express open maps) and is converted to the §6.4 object.
