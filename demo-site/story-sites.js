// Fictional demo sites based on the two stories in simulation/data.js.
(function () {
  const sites = {
    telenova: {
      name: 'TeleNova Mobile', icon: '📶', heading: 'Unlimited Canada-wide talk and text',
      intro: 'Plans from $35/month. Bring your own phone or get a new one with a 24-month plan.',
      cta: 'Choose a plan', signup: 'Open your TeleNova account', submit: 'Continue to checkout',
      banner: 'We value your privacy. We and our selected partners store and access information on your device to deliver personalised ads and content, measure performance and develop products. You can change your choices at any time.',
      accept: 'Accept and continue', manage: 'Settings', save: 'Confirm choices',
      items: [['📱', 'Basic 20 GB', '$35/mo'], ['🚀', 'Plus 60 GB', '$50/mo'], ['🌍', 'World 100 GB', '$65/mo'], ['🎧', 'Music add-on', '$5/mo']],
      categories: [['necessary', 'Strictly necessary'], ['statistics', 'Measure performance'], ['marketing', 'Personalised ads'], ['preferences', 'Develop products'], ['legit', 'Legitimate interest (partners)']],
      trackers: [['statistics', 'https://stats.metricly.example/p.js'], ['marketing', 'https://ads.adcloud.example/p.js'], ['marketing', 'https://sync.databridge.example/p.js'], ['legit', 'https://id.crossdevice.example/p.js'], ['marketing', 'https://pixel.socialtrack.example/p.js'], ['preferences', 'https://cdn.abtester.example/p.js']]
    },
    pixelpals: {
      name: 'PixelPals', icon: '🎨', heading: 'Draw, play and chat with friends!',
      intro: 'Make your own avatar, draw together, and collect Gems to unlock new worlds.',
      cta: 'Start playing free', signup: 'Make your PixelPals account', submit: 'Let’s play!',
      banner: 'Cookies help make PixelPals more fun! 🍪 We and a few partners use them to remember your game, show you cool stuff and keep things running.',
      accept: 'Yay, OK!', manage: 'more options', save: 'Done',
      items: [['🖍️', 'Draw Together', 'Free'], ['🦄', 'Avatar Studio', 'Free'], ['💎', 'Gem Pack', '$4.99'], ['🏰', 'Castle World', '300 Gems']],
      categories: [['necessary', 'Game saves'], ['marketing', 'Fun picks for you'], ['statistics', 'Help us improve']],
      trackers: [['marketing', 'https://ads.kidsreach.example/p.js'], ['marketing', 'https://pixel.socialtrack.example/p.js'], ['statistics', 'https://events.playmetrics.example/p.js'], ['statistics', 'https://replay.tapcorder.example/p.js']]
    }
  };
  const id = document.body.dataset.site;
  const site = sites[id];
  if (!site) return;
  const key = 'cc_story_consent_' + id;
  const links = '<a href="cookies.html">Cookie Policy</a> · <a href="privacy.html">Privacy Policy</a> · <a href="terms.html">Terms of Service</a>';
  document.getElementById('site-head').innerHTML = `<a class="logo" href="index.html">${site.icon} ${site.name}</a><nav><a href="index.html">Home</a> <a href="signup.html">Sign up</a></nav>`;
  document.getElementById('site-foot').innerHTML = `${links} · <a href="#" id="reset-demo">Reset demo</a><p>Fictional site. Do not enter real information.</p>`;

  const main = document.getElementById('site-main');
  if (document.body.dataset.page === 'home') {
    main.innerHTML = `<section class="hero"><h1>${site.heading}</h1><p>${site.intro}</p><a class="cta" href="signup.html">${site.cta}</a></section><div class="grid">${site.items.map(item => `<div class="card"><span>${item[0]}</span><h2>${item[1]}</h2><b>${item[2]}</b></div>`).join('')}</div>`;
  } else if (document.body.dataset.page === 'signup') {
    main.innerHTML = `<section class="paper"><h1>${site.signup}</h1><p>Demo only: use made-up details. Nothing is sent or saved.</p><form id="signup-form"><label>Name <input type="text" autocomplete="off"></label><label>Email <input type="email" autocomplete="off"></label><label class="agree"><input type="checkbox"> <span>I agree to the <a href="terms.html">Terms of Service</a>, <a href="privacy.html">Privacy Policy</a> and <a href="cookies.html">Cookie Policy</a>.</span></label><button type="submit">${site.submit}</button><p id="signup-result" hidden>Demo only: nothing was sent or saved.</p></form></section>`;
    document.getElementById('signup-form').addEventListener('submit', e => { e.preventDefault(); document.getElementById('signup-result').hidden = false; });
  }

  function readConsent() {
    try { return JSON.parse(localStorage.getItem(key)); } catch (e) { return null; }
  }
  function updateTrackers(consent) {
    document.querySelectorAll('[data-story-tracker]').forEach(el => el.remove());
    site.trackers.forEach(([category, src]) => {
      if (consent && !consent[category]) return;
      const script = document.createElement('script');
      script.async = true; script.src = src; script.dataset.storyTracker = category;
      document.head.appendChild(script);
    });
  }
  function decide(consent) {
    localStorage.setItem(key, JSON.stringify(consent));
    updateTrackers(consent);
    const banner = document.getElementById('story-cookie-banner');
    if (banner) banner.remove();
  }
  function showBanner() {
    const banner = document.createElement('div');
    banner.id = 'story-cookie-banner';
    banner.setAttribute('role', 'dialog');
    banner.setAttribute('aria-label', 'Cookie consent');
    banner.innerHTML = `<div class="banner-panel"><p>${site.banner} <a href="cookies.html">Cookie Policy</a></p><button class="accept" type="button">${site.accept}</button> <button class="manage" type="button">${site.manage}</button><div class="settings" hidden>${site.categories.map(([category, label]) => `<label><input type="checkbox" name="${category}" checked ${category === 'necessary' ? 'disabled' : ''}> ${label}${category === 'legit' ? ' — object separately to stop this.' : ''}</label>`).join('')}<button class="save" type="button">${site.save}</button></div></div>`;
    document.body.appendChild(banner);
    banner.querySelector('.manage').addEventListener('click', () => { const panel = banner.querySelector('.settings'); panel.hidden = !panel.hidden; });
    banner.querySelector('.accept').addEventListener('click', () => decide(Object.fromEntries(site.categories.map(([category]) => [category, true]))));
    banner.querySelector('.save').addEventListener('click', () => decide(Object.fromEntries(Array.from(banner.querySelectorAll('input'), input => [input.name, input.checked]))));
  }
  document.getElementById('reset-demo').addEventListener('click', e => { e.preventDefault(); localStorage.removeItem(key); location.reload(); });
  const consent = readConsent();
  updateTrackers(consent);
  if (!consent) showBanner();
})();
