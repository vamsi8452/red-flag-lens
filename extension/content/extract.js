// extract(el) -> email model (SDD §6.1). Reads the reading pane's data-* attributes and rendered DOM.
(function (root) {
  'use strict';
  const RFL = root.RFL;
  const BLOCK = /^(P|DIV|BR|LI|UL|OL|H[1-6]|TR|TABLE|SECTION|ARTICLE|BLOCKQUOTE)$/;

  function isHidden(el) {
    const cs = el.ownerDocument.defaultView.getComputedStyle(el);
    return cs.display === 'none' || cs.visibility === 'hidden' || parseFloat(cs.fontSize) === 0 || parseFloat(cs.opacity) === 0;
  }

  // Split body text into what a reader sees and what is hidden.
  function splitText(node) {
    let visible = '', hidden = '';
    (function walk(n) {
      for (const c of n.childNodes) {
        if (c.nodeType === 3) { visible += c.data; continue; }
        if (c.nodeType !== 1) continue;
        if (isHidden(c)) { hidden += ' ' + c.textContent; continue; }
        if (c.tagName === 'BR') { visible += '\n'; continue; }
        walk(c);
        if (BLOCK.test(c.tagName)) visible += '\n';
      }
    })(node);
    const clean = s => s.split('\n').map(l => RFL.norm(l)).filter(Boolean).join('\n');
    return { visible: clean(visible), hidden: RFL.norm(hidden) };
  }

  RFL.extract = function (el) {
    const a = n => el.getAttribute(n) || '';
    const body = el.querySelector('.email-body') || el;
    const parts = splitText(body);
    const links = Array.from(body.querySelectorAll('a[href]')).map(x => {
      const href = x.getAttribute('href');
      return { text: RFL.norm(x.textContent), href, host: RFL.hostOf(href) };
    });
    const subjectEl = el.querySelector('#email-subject, .email-subject');
    const authEl = el.querySelector('[data-header="authentication-results"]');
    const from = a('data-from');
    return {
      id: a('data-email-id'),
      fromName: a('data-from-name'),
      from,
      replyTo: a('data-reply-to') || null,
      returnPath: a('data-return-path') || from,
      auth: a('data-auth') || 'spf=pass;dkim=pass;dmarc=pass',
      authHeader: authEl ? RFL.norm(authEl.textContent) : '',
      attachments: a('data-attachments') ? a('data-attachments').split('|').filter(Boolean) : [],
      subject: subjectEl ? RFL.norm(subjectEl.textContent) : '',
      links,
      bodyText: parts.visible,
      hiddenText: parts.hidden
    };
  };

  // For tests/eval.html: render an email object the way the inbox does, off-screen, then extract it.
  RFL.extractFromObject = function (e, doc) {
    doc = doc || document;
    const host = doc.createElement('div');
    host.style.cssText = 'position:absolute;left:-10000px;top:0;width:600px;';
    const d = Object.assign({ replyTo: null, returnPath: e.from, auth: 'spf=pass;dkim=pass;dmarc=pass', attachments: [] }, e);
    host.setAttribute('data-email-id', d.id);
    host.setAttribute('data-from', d.from);
    host.setAttribute('data-from-name', d.fromName);
    host.setAttribute('data-reply-to', d.replyTo || '');
    host.setAttribute('data-return-path', d.returnPath || '');
    host.setAttribute('data-auth', d.auth);
    host.setAttribute('data-attachments', d.attachments.join('|'));
    const subj = doc.createElement('h1');
    subj.className = 'email-subject';
    subj.textContent = d.subject;
    const body = doc.createElement('div');
    body.className = 'email-body';
    body.innerHTML = d.html; // made-up demo data from demo/data/emails.js
    host.append(subj, body);
    doc.body.appendChild(host);
    try { return RFL.extract(host); } finally { host.remove(); }
  };

  // The text block that is redacted and wrapped in <email_data> (SDD §7).
  RFL.buildEmailData = function (m) {
    const auth = Object.fromEntries(m.auth.split(';').map(p => p.trim().split('=')));
    const authHeader = m.authHeader ||
      `mx.inbox.example; spf=${auth.spf || 'none'} smtp.mailfrom=${RFL.domainOf(m.returnPath)}; dkim=${auth.dkim || 'none'}; dmarc=${auth.dmarc || 'none'} header.from=${RFL.domainOf(m.from)}`;
    const stripQuery = h => String(h).replace(/[?#].*$/, '');
    const lines = [
      `From: "${m.fromName}" <${m.from}>`,
      m.replyTo ? `Reply-To: ${m.replyTo}` : null,
      `Return-Path: <${m.returnPath}>`,
      `Authentication-Results: ${authHeader}`,
      `Subject: ${m.subject}`,
      '',
      'Body:',
      m.bodyText,
      '',
      'Links:',
      m.links.length ? m.links.map(l => `- ${l.text} -> ${stripQuery(l.href)}`).join('\n') : '(none)',
      `Attachments: ${m.attachments.length ? m.attachments.join(', ') : '(none)'}`
    ];
    if (m.hiddenText) lines.push('', 'Hidden text (invisible to the reader):', m.hiddenText);
    return lines.filter(l => l !== null).join('\n');
  };
})(typeof globalThis !== 'undefined' ? globalThis : window);
