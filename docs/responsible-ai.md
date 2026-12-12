# Responsible AI note — Red Flag Lens

**Who it serves.** People targeted in their second language: international students renting for the first time, newcomers looking for work, and older adults with a helper. Explanations are offered in English, Tamil, Tagalog, Mandarin, Cantonese, Spanish, Punjabi, Telugu and Hindi.

**Rights it supports.** Privacy, information in your own language, and freedom from deception.

**Personal information.** Redacted inside the page before any AI call (names, emails, phones, amounts, ID-like numbers, addresses). The panel "What the AI saw" shows the exact redacted text. Only settings and the API key are stored, in the browser.

**When it's wrong.**
- It can miss things, so it says "our checks", shows the evidence for every sign, and never says "safe".
- Every AI sign must quote the email word for word and link to official Canadian guidance; code drops any sign that doesn't. A second AI checker can only remove signs, never add them.
- False alarms are measured on 6 normal emails (target: zero).

**Prompt injection.** Email text is wrapped as data, hidden text is flagged (R19), the model has no tools, outputs are schema-checked, the headline comes from a template, and explanations with banned words ("safe", "scam", "fraud", "legit", "guaranteed" and translations) are replaced by templates.

**Who is left out.** Phone-only users and people without Chrome; languages with no installed voice for read-aloud; Translator API gaps (Tagalog, Punjabi, Cantonese). Lookalike detection only knows the brands in `brands.json`.

**Does it need AI?** No. Rules catch header, link and attachment signs offline. AI adds wording signs and plain-language explanations.

**What we won't build.** Auto-delete, sender scores, tracking, legal or immigration advice, or access to real inboxes.
