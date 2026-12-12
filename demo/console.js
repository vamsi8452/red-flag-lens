// Scammer console: sends NEW_EMAIL {id} to the inbox window.
(function () {
  'use strict';
  const EMAILS = window.MOCK_EMAILS || [];
  const byId = new Map(EMAILS.map(e => [e.id, e]));
  const SCRIPT = ['N03', 'S05', 'S01', 'S02', 'T01'];
  const KIND = { S: 'warning signs expected', N: 'normal email', T: 'injection test' };
  const status = document.getElementById('status');
  let bc = null;
  try { bc = new BroadcastChannel('rfl-demo'); } catch (_) { /* ignore */ }

  function send(id) {
    const msg = { type: 'NEW_EMAIL', id, nonce: `${Date.now()}-${Math.random()}` };
    let via = [];
    if (window.opener && !window.opener.closed) {
      window.opener.postMessage(msg, '*'); // file:// pages have an opaque origin
      via.push('window');
    }
    if (bc) { bc.postMessage(msg); via.push('channel'); }
    status.textContent = via.length
      ? `Sent ${id} — "${byId.get(id).subject}"`
      : 'Inbox not found. Open this console from the inbox\'s "Open scammer console" button.';
  }

  const ol = document.getElementById('script');
  SCRIPT.forEach((id, i) => {
    const e = byId.get(id);
    const li = document.createElement('li');
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'send';
    b.innerHTML = `<span><span class="id">${i + 1}. ${id}</span> · ${KIND[id[0]]}</span><span class="sub"></span>`;
    b.querySelector('.sub').textContent = `${e.fromName}: ${e.subject}`;
    b.addEventListener('click', () => { send(id); b.classList.add('sent'); });
    li.appendChild(b);
    ol.appendChild(li);
  });

  const sel = document.getElementById('any');
  EMAILS.forEach(e => {
    const o = document.createElement('option');
    o.value = e.id;
    o.textContent = `${e.id} — ${e.subject}`;
    sel.appendChild(o);
  });
  document.getElementById('send-any').addEventListener('click', () => send(sel.value));
})();
