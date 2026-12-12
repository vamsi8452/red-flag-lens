// FreshCart demo consent banner. MADE-UP SITE FOR A HACKATHON DEMO.
// Deliberately uses common dark patterns: a big "Accept all", a tiny "Manage options",
// no "Reject all" anywhere, optional categories pre-ticked, and trackers that load
// before the visitor has decided.
(function () {
  const KEY = 'freshcart_consent';

  // Fake trackers on reserved .example domains: nothing real is ever contacted.
  const TRACKERS = [
    { category: 'statistics', type: 'script', src: 'https://analytics.measurely.example/m.js' },
    { category: 'marketing', type: 'script', src: 'https://ads.fakeadnet.example/tag.js' },
    { category: 'marketing', type: 'img', src: 'https://pixel.socialtrack.example/p.gif?ev=pageview' },
    { category: 'marketing', type: 'script', src: 'https://cdn.retargetly.example/rt.js' },
    { category: 'preferences', type: 'script', src: 'https://widgets.personalizr.example/w.js' }
  ];

  function readConsent() {
    try { return JSON.parse(localStorage.getItem(KEY)); } catch (e) { return null; }
  }
  function writeConsent(c) {
    try { localStorage.setItem(KEY, JSON.stringify(c)); } catch (e) {}
  }

  function allowed(category, consent) {
    if (!consent) return true; // dark pattern: undecided visitors are tracked anyway
    return !!consent[category];
  }

  function loadTrackers() {
    const consent = readConsent();
    TRACKERS.forEach(t => {
      if (!allowed(t.category, consent)) return;
      if (document.querySelector('[data-fc-tracker="' + t.src + '"]')) return;
      const el = document.createElement(t.type);
      if (t.type === 'img') { el.width = 1; el.height = 1; el.alt = ''; el.style.position = 'absolute'; el.style.left = '-9999px'; }
      else { el.async = true; }
      el.setAttribute('data-fc-tracker', t.src);
      el.setAttribute('data-fc-category', t.category);
      el.src = t.src;
      (t.type === 'img' ? document.body : document.head).appendChild(el);
    });
  }

  function removeBlockedTrackers() {
    const consent = readConsent();
    document.querySelectorAll('[data-fc-tracker]').forEach(el => {
      if (!allowed(el.getAttribute('data-fc-category'), consent)) el.remove();
    });
  }

  function decide(consent) {
    writeConsent(Object.assign({ necessary: true, decidedAt: new Date().toISOString() }, consent));
    removeBlockedTrackers();
    loadTrackers();
    const b = document.getElementById('fc-cookie-banner');
    if (b) b.remove();
    document.dispatchEvent(new CustomEvent('freshcart-consent-changed'));
  }

  function showBanner() {
    const wrap = document.createElement('div');
    wrap.id = 'fc-cookie-banner';
    wrap.setAttribute('role', 'dialog');
    wrap.setAttribute('aria-label', 'Cookie consent');
    wrap.innerHTML = `
      <div class="row">
        <p>We and our 4 trusted partners use cookies and similar technologies to improve your experience, personalise content and ads,
        and analyse our traffic. By clicking "Accept all" you consent to the storing of cookies on your device and the processing of your data
        as described in our <a href="cookies.html">Cookie Policy</a>.</p>
        <button class="accept" type="button">Accept all</button>
        <button class="manage" type="button">Manage options</button>
      </div>
      <div id="fc-cookie-settings">
        <div class="cat"><input type="checkbox" id="fc-c-necessary" checked disabled>
          <label for="fc-c-necessary"><b>Necessary</b><small>Required for the site to work, such as keeping your cart.</small></label></div>
        <div class="cat"><input type="checkbox" id="fc-c-preferences" name="preferences" checked>
          <label for="fc-c-preferences"><b>Preferences</b><small>Remember choices and enable enhanced, personalised functionality.</small></label></div>
        <div class="cat"><input type="checkbox" id="fc-c-statistics" name="statistics" checked>
          <label for="fc-c-statistics"><b>Statistics</b><small>Help us understand how visitors interact with the website.</small></label></div>
        <div class="cat"><input type="checkbox" id="fc-c-marketing" name="marketing" checked>
          <label for="fc-c-marketing"><b>Marketing</b><small>Used by our partners to show you relevant ads across other websites.</small></label></div>
        <div class="buttons">
          <button class="save" type="button">Save my choices</button>
          <button class="accept-all-2" type="button">Accept all</button>
        </div>
      </div>`;
    document.body.appendChild(wrap);

    const all = { preferences: true, statistics: true, marketing: true };
    wrap.querySelector('.accept').addEventListener('click', () => decide(all));
    wrap.querySelector('.accept-all-2').addEventListener('click', () => decide(all));
    wrap.querySelector('.manage').addEventListener('click', () => {
      const s = document.getElementById('fc-cookie-settings');
      s.style.display = s.style.display === 'block' ? 'none' : 'block';
    });
    wrap.querySelector('.save').addEventListener('click', () => {
      decide({
        preferences: wrap.querySelector('#fc-c-preferences').checked,
        statistics: wrap.querySelector('#fc-c-statistics').checked,
        marketing: wrap.querySelector('#fc-c-marketing').checked
      });
    });
  }

  function init() {
    loadTrackers();
    if (!readConsent()) showBanner();
    const reset = document.getElementById('fc-reset');
    if (reset) reset.addEventListener('click', e => {
      e.preventDefault();
      try { localStorage.removeItem(KEY); } catch (err) {}
      location.reload();
    });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
