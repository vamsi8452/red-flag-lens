// DemoMail: a fake webmail page. It renders MOCK_EMAILS and receives new ones from console.html.
// It never shows `expect` (ground truth) — the extension must find signs on its own.
(function () {
  'use strict';
  const ALL = new Map((window.MOCK_EMAILS || []).map(e => [e.id, e]));
  const SEED = ['N01', 'N02', 'N04'];
  const ME = 'you@inbox.example';
  const list = document.getElementById('mail-list');
  const pane = document.getElementById('reading-pane');
  const linkStatus = document.getElementById('link-status');
  const toast = document.getElementById('toast');
  let inbox = [];          // [{email, date, unread}] newest first
  let selected = null;
  const seenNonces = new Set();

  function withDefaults(e) {
    return Object.assign({ replyTo: null, returnPath: e.from, auth: 'spf=pass;dkim=pass;dmarc=pass', attachments: [] }, e);
  }
  const domainOf = addr => String(addr || '').split('@').pop();
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  function seed() {
    const now = Date.now();
    inbox = SEED.map((id, i) => ({ email: withDefaults(ALL.get(id)), date: new Date(now - (i + 1) * 47 * 60000), unread: i === 0 }));
    selected = null;
    renderList();
    pane.innerHTML = '<p class="empty">Select a message to read it.</p>';
    ['data-email-id', 'data-from', 'data-reply-to', 'data-return-path', 'data-auth', 'data-attachments'].forEach(a => pane.removeAttribute(a));
  }

  function fmtTime(d) { return d.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }); }

  function renderList(newId) {
    list.innerHTML = '';
    for (const item of inbox) {
      const e = item.email;
      const li = document.createElement('li');
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'mail-item' + (item.unread ? ' unread' : '') + (e.id === newId ? ' new' : '');
      b.dataset.id = e.id;
      if (e.id === selected) b.setAttribute('aria-current', 'true');
      b.innerHTML = `<span class="row1"><span class="from">${esc(e.fromName)}</span><span class="time">${esc(fmtTime(item.date))}</span></span><span class="subj">${esc(e.subject)}</span>`;
      b.setAttribute('aria-label', `${item.unread ? 'Unread. ' : ''}From ${e.fromName}. ${e.subject}`);
      b.addEventListener('click', () => open(e.id));
      li.appendChild(b);
      list.appendChild(li);
    }
    const n = inbox.filter(i => i.unread).length;
    document.getElementById('unread-count').textContent = n ? String(n) : '';
  }

  function authHeader(e) {
    const a = Object.fromEntries(e.auth.split(';').map(p => p.trim().split('=')));
    return `mx.inbox.example; spf=${a.spf || 'none'} smtp.mailfrom=${domainOf(e.returnPath)}; dkim=${a.dkim || 'none'}; dmarc=${a.dmarc || 'none'} header.from=${domainOf(e.from)}`;
  }

  function open(id) {
    const item = inbox.find(i => i.email.id === id);
    if (!item) return;
    const e = item.email;
    item.unread = false;
    selected = id;
    // Reading pane carries the header data the extension reads (SDD §6.1).
    pane.setAttribute('data-email-id', e.id);
    pane.setAttribute('data-from', e.from);
    pane.setAttribute('data-from-name', e.fromName);
    pane.setAttribute('data-reply-to', e.replyTo || '');
    pane.setAttribute('data-return-path', e.returnPath || '');
    pane.setAttribute('data-auth', e.auth);
    pane.setAttribute('data-attachments', (e.attachments || []).join('|'));
    const rows = [
      ['From', `"${e.fromName}" <${e.from}>`],
      e.replyTo ? ['Reply-To', e.replyTo] : null,
      ['To', ME],
      ['Date', item.date.toLocaleString()],
      ['Return-Path', `<${e.returnPath}>`],
      ['Authentication-Results', authHeader(e)]
    ].filter(Boolean);
    const atts = (e.attachments || []).map(a => `<li><span aria-hidden="true">📎</span> ${esc(a)}</li>`).join('');
    pane.innerHTML = `
      <article class="email-view" aria-labelledby="email-subject">
        <h1 id="email-subject" class="email-subject">${esc(e.subject)}</h1>
        <dl class="email-headers">${rows.map(([k, v]) => `<div><dt>${esc(k)}:</dt><dd data-header="${esc(k.toLowerCase())}">${esc(v)}</dd></div>`).join('')}</dl>
        ${atts ? `<ul class="attachments" aria-label="Attachments">${atts}</ul>` : ''}
        <div class="email-body">${e.html}</div>
      </article>`;
    renderList();
  }

  function receive(id) {
    const base = ALL.get(id);
    if (!base) return;
    const existing = inbox.find(i => i.email.id === id);
    if (existing) { open(id); return; }
    inbox.unshift({ email: withDefaults(base), date: new Date(), unread: true });
    renderList(id);
    open(id);
  }

  function showToast(msg) {
    toast.textContent = msg;
    toast.classList.add('show');
    clearTimeout(showToast.t);
    showToast.t = setTimeout(() => toast.classList.remove('show'), 2200);
  }

  // Links inside an email never navigate (FR12). Show where they would go instead.
  pane.addEventListener('click', ev => {
    const a = ev.target.closest('.email-body a');
    if (!a) return;
    ev.preventDefault();
    showToast('Links are turned off in this demo inbox.');
  });
  pane.addEventListener('mouseover', ev => {
    const a = ev.target.closest('.email-body a');
    linkStatus.textContent = a ? a.getAttribute('href') : '';
  });
  pane.addEventListener('focusin', ev => {
    const a = ev.target.closest('.email-body a');
    linkStatus.textContent = a ? a.getAttribute('href') : '';
  });
  pane.addEventListener('mouseleave', () => { linkStatus.textContent = ''; });

  // Messages from console.html: window.opener.postMessage, BroadcastChannel as backup.
  function onMessage(data) {
    if (!data || data.type !== 'NEW_EMAIL' || typeof data.id !== 'string') return;
    if (data.nonce != null) {
      if (seenNonces.has(data.nonce)) return;
      seenNonces.add(data.nonce);
    }
    receive(data.id);
  }
  window.addEventListener('message', ev => onMessage(ev.data));
  try { new BroadcastChannel('rfl-demo').onmessage = ev => onMessage(ev.data); } catch (_) { /* file:// may not support it */ }

  document.getElementById('open-console').addEventListener('click', () => {
    window.open('console.html', 'rfl-console', 'width=440,height=760');
  });
  document.getElementById('reset-inbox').addEventListener('click', seed);

  seed();
})();
