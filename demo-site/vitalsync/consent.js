// VitalSync demo consent banner & trackers for hackathon demo.
(function () {
  const KEY = 'vitalsync_consent';

  const TRACKERS = [
    { category: 'statistics', type: 'script', src: 'https://telemetry.vitalsync-metrics.example/v.js' },
    { category: 'marketing', type: 'script', src: 'https://ads.healthpulse-network.example/tag.js' },
    { category: 'marketing', type: 'img', src: 'https://pixel.wellnessengage.example/p.gif?ev=pageview' },
    { category: 'marketing', type: 'script', src: 'https://data.broker-retarget.example/rt.js' },
    { category: 'statistics', type: 'script', src: 'https://events.apptracker.example/e.js' },
    { category: 'preferences', type: 'script', src: 'https://sync.wearablecloud.example/w.js' }
  ];

  function readConsent() {
    try { return JSON.parse(localStorage.getItem(KEY)); } catch (e) { return null; }
  }
  function writeConsent(c) {
    try { localStorage.setItem(KEY, JSON.stringify(c)); } catch (e) {}
  }

  function allowed(category, consent) {
    if (!consent) return true; // Dark pattern: unconsented visitors tracked anyway
    return !!consent[category];
  }

  function loadTrackers() {
    const consent = readConsent();
    TRACKERS.forEach(t => {
      if (!allowed(t.category, consent)) return;
      if (document.querySelector('[data-vs-tracker="' + t.src + '"]')) return;
      const el = document.createElement(t.type);
      if (t.type === 'img') { el.width = 1; el.height = 1; el.alt = ''; el.style.position = 'absolute'; el.style.left = '-9999px'; }
      else { el.async = true; }
      el.setAttribute('data-vs-tracker', t.src);
      el.setAttribute('data-vs-category', t.category);
      el.src = t.src;
      (t.type === 'img' ? document.body : document.head).appendChild(el);
    });
  }

  function showBanner() {
    if (readConsent()) return;
    const b = document.createElement('div');
    b.id = 'vs-banner';
    b.style.cssText = 'position:fixed;bottom:0;left:0;right:0;background:#0f172a;color:#fff;padding:20px;z-index:999999;box-shadow:0 -4px 16px rgba(0,0,0,.3);font-family:system-ui,sans-serif;font-size:14px;line-height:1.4;';
    b.innerHTML = `
      <div style="max-width:960px;margin:0 auto;display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:16px;">
        <div style="flex:1;min-width:280px;">
          <strong style="font-size:15px;display:block;margin-bottom:4px;">❤️ Your Privacy Matters to VitalSync</strong>
          We value your wellness and trust. We and our selected health research and advertising partners use cookies and device identifiers to personalize insights, deliver relevant content, and improve our services. By clicking "Agree & Continue" you consent to data sharing as described in our policies.
        </div>
        <div style="display:flex;gap:12px;align-items:center;">
          <a href="cookies.html" style="color:#94a3b8;font-size:13px;text-decoration:underline;">Customize preferences</a>
          <button id="vs-accept" style="background:#0f766e;color:#fff;border:0;padding:10px 22px;border-radius:999px;font-weight:700;font-size:15px;cursor:pointer;">Agree & Continue</button>
        </div>
      </div>
    `;
    document.body.appendChild(b);
    document.getElementById('vs-accept').addEventListener('click', () => {
      writeConsent({ necessary: true, preferences: true, statistics: true, marketing: true });
      b.remove();
    });
  }

  window.addEventListener('DOMContentLoaded', () => {
    loadTrackers();
    showBanner();
    const r = document.getElementById('vs-reset');
    if (r) r.addEventListener('click', e => { e.preventDefault(); localStorage.removeItem(KEY); location.reload(); });
  });
})();
