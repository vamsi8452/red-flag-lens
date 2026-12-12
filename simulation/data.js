// All content is made up for a hackathon demo. Every quote below appears word for word in its document.
const SITES = {

/* ================= MOLLY: FreshCart groceries ================= */
molly: {
  persona: { name: 'Molly', who: 'Busy parent, 58', barrier: 'Overwhelmed by pop-ups. Clicks "Accept all" to make them go away.', lang: 'en', level: 'simple', size: 'large', icon: '🧺' },
  site: { name: 'FreshCart', logo: '🥕', color: '#2f7d32', domain: 'freshcart.example', tagline: 'Fresh groceries, delivered today', sub: 'Fruit, vegetables, bread and more from local farms, at your door in two hours.', cta: 'Create a free account',
    items: [['🍎', 'Ontario apples', '3 lb bag', '$4.99'], ['🥖', 'Sourdough loaf', 'Baked this morning', '$5.49'], ['🥬', 'Romaine lettuce', '2 heads', '$3.29'], ['🧀', 'Aged cheddar', '400 g', '$8.99']],
    signupTitle: 'Create your FreshCart account', signupBtn: 'Create account' },
  banner: { style: 'bar', text: 'We and our 4 trusted partners use cookies and similar technologies to improve your experience, personalise content and ads, and analyse our traffic. By clicking "Accept all" you consent to the storing of cookies on your device.', claimed: 4,
    accept: 'Accept all', manage: 'Manage options', save: 'Save my choices',
    cats: [['necessary', 'Necessary', 'Required for the site to work, such as keeping your cart.', 'locked'], ['preferences', 'Preferences', 'Remember choices and enable personalised features.'], ['statistics', 'Statistics', 'Help us understand how visitors use the website.'], ['marketing', 'Marketing', 'Used by our partners to show you relevant ads on other websites.']] },
  trackers: [['statistics', 'analytics.measurely.example', 'Measurely', 'analytics'], ['marketing', 'ads.fakeadnet.example', 'FakeAdNet', 'ads'], ['marketing', 'pixel.socialtrack.example', 'SocialTrack', 'ads'], ['marketing', 'cdn.retargetly.example', 'Retargetly', 'ads'], ['preferences', 'widgets.personalizr.example', 'Personalizr', 'other']],
  docs: {
    cookies: { title: 'Cookie Policy', sections: [
      ['What are cookies?', 'Cookies are small text files placed on your device when you visit a website. Similar technologies include pixels, tags and local storage.'],
      ['Necessary cookies', 'Necessary cookies keep your shopping cart working and let you sign in; they cannot be switched off.'],
      ['Marketing cookies', 'Marketing cookies are set by our advertising partners, including FakeAdNet, SocialTrack and Retargetly, to build a profile of your interests and show you relevant ads on other websites.'],
      ['How long cookies last', 'Marketing cookies stay on your device for up to 13 months after your last visit.'],
      ['Changing your mind', 'You can change your choices at any time using the "Manage options" link. Withdrawing your consent does not affect data already collected and shared with our partners.'] ] },
    privacy: { title: 'Privacy Policy', sections: [
      ['Information we collect', 'We collect information you provide directly, such as your name, email address, delivery address and payment details, and information collected automatically, such as device identifiers, browsing activity and purchase history.'],
      ['Location information', 'With your device permission, the FreshCart app collects your precise location, including in the background when the app is closed, to improve delivery estimates and to offer location-based promotions.'],
      ['Sharing your information', 'We share information with delivery partners and payment processors only as needed to fulfil your orders. We may also share or sell your personal information, including your purchase history and inferred preferences, to our marketing partners and other third parties for their own advertising purposes.'],
      ['Children', 'The Services are intended for a general audience. FreshCart does not verify the age of its users, and information collected from users under 13 may be used to personalise advertising.'],
      ['Your choices', 'You may request access to the personal information we hold about you by writing to privacy@freshcart.example.'] ] },
    terms: { title: 'Terms of Service', sections: [
      ['Changes to these Terms', 'FreshCart may modify these Terms at any time and at its sole discretion, without prior notice to you. Your continued use of the Services after any modification constitutes your acceptance of the modified Terms.'],
      ['Returns and refunds', 'Unopened, non-perishable items may be returned within 14 days of delivery for a full refund to your original payment method.'],
      ['FreshCart Plus membership', 'Your FreshCart Plus membership will renew automatically at the end of each monthly billing period, and FreshCart may change the membership fee at any time without notifying you in advance.'],
      ['Content you submit', 'You may submit reviews, ratings and photos. You agree that FreshCart may use your User Content, including reviews and photos, to train and improve its artificial intelligence and machine learning systems.'],
      ['Dispute resolution', 'Any dispute arising out of or relating to these Terms shall be resolved exclusively by final and binding arbitration, and you waive any right to participate in a class action lawsuit against FreshCart.'] ] }
  },
  results: { en: {
    cookies: { summary: ['5 companies get information about what you do on FreshCart.', 'Only "Necessary" cookies are needed to shop.', 'Ad cookies stay on your computer for over a year.'],
      flags: [
        { sev: 'high', title: 'Builds a profile of you for ads', quote: 'Marketing cookies are set by our advertising partners, including FakeAdNet, SocialTrack and Retargetly, to build a profile of your interests and show you relevant ads on other websites.', expl: 'Three ad companies learn what you like, then follow you to other websites with ads.', ex: 'Imagine you look at diabetic-friendly snacks on FreshCart. Later, on a news site, you see ads for blood sugar monitors.' },
        { sev: 'medium', title: 'Ad cookies last more than a year', quote: 'Marketing cookies stay on your device for up to 13 months after your last visit.', expl: 'If you accept, the ad cookies stay for up to 13 months, even if you never come back.', ex: 'Imagine you shop once in January. Until the next February, ad companies can still recognise your computer.' },
        { sev: 'medium', title: 'Changing your mind does not undo it', quote: 'Withdrawing your consent does not affect data already collected and shared with our partners.', expl: 'If you click "Accept all" today and change your mind tomorrow, the data already shared stays shared.', ex: 'Imagine you accept by mistake, then switch cookies off an hour later. The ad companies keep what they already got.' } ] },
    privacy: { summary: ['FreshCart keeps your name, address, payment details and everything you buy.', 'It can sell what you buy to other companies.', 'The app can track where you are, even when closed.'],
      flags: [
        { sev: 'high', title: 'Sells your shopping data', quote: 'We may also share or sell your personal information, including your purchase history and inferred preferences, to our marketing partners and other third parties for their own advertising purposes.', expl: 'FreshCart can sell what you buy, and what it guesses about you, to other companies.', ex: 'Imagine you buy baby formula every week. Other companies find out and start sending you baby product ads.' },
        { sev: 'high', title: 'Tracks your location when the app is closed', quote: 'the FreshCart app collects your precise location, including in the background when the app is closed, to improve delivery estimates and to offer location-based promotions.', expl: 'If you allow it, the app knows exactly where you are, all the time.', ex: 'Imagine you tap "Allow" once. The app then records your trips to the doctor and to friends’ homes.' },
        { sev: 'medium', title: 'Does not protect children’s data', quote: 'FreshCart does not verify the age of its users, and information collected from users under 13 may be used to personalise advertising.', expl: 'It does not check ages, and it may use children’s information for ads.', ex: 'Imagine your grandson uses your tablet to order snacks. His clicks can be used for ads aimed at him.' } ] },
    terms: { summary: ['FreshCart Plus charges you every month until you cancel.', 'You can return unopened items within 14 days.', 'FreshCart can change these rules whenever it wants.'],
      flags: [
        { sev: 'high', title: 'You give up group lawsuits', quote: 'Any dispute arising out of or relating to these Terms shall be resolved exclusively by final and binding arbitration, and you waive any right to participate in a class action lawsuit against FreshCart.', expl: 'If FreshCart wrongs many customers, you cannot join them in one case. You must complain alone.', ex: 'Imagine FreshCart overcharges thousands of people $5. Together they could act; alone, most people give up.' },
        { sev: 'high', title: 'Uses your photos to train AI', quote: 'You agree that FreshCart may use your User Content, including reviews and photos, to train and improve its artificial intelligence and machine learning systems.', expl: 'Your reviews and photos can be used to teach FreshCart’s computer systems.', ex: 'Imagine you post a photo of your family dinner. FreshCart’s AI learns from it, and you cannot take it back.' },
        { sev: 'medium', title: 'Price can go up without warning', quote: 'Your FreshCart Plus membership will renew automatically at the end of each monthly billing period, and FreshCart may change the membership fee at any time without notifying you in advance.', expl: 'FreshCart Plus keeps charging you, and the price can rise without a message.', ex: 'Imagine you join for $9.99 a month. Three months later you pay $14.99, and nobody told you.' },
        { sev: 'medium', title: 'Rules can change without telling you', quote: 'FreshCart may modify these Terms at any time and at its sole discretion, without prior notice to you.', expl: 'FreshCart can change these rules any time. Shopping again means you accept the new rules.', ex: 'Imagine a new delivery fee appears next month. No email, and you agreed by placing an order.' } ] }
  } }
},

/* ================= IGOR: TeleNova Mobile ================= */
igor: {
  persona: { name: 'Igor', who: 'Newcomer to Canada', barrier: 'Reads Bulgarian, not English. Needs a phone plan this week.', lang: 'bg', level: 'standard', size: 'normal', icon: '📱' },
  site: { name: 'TeleNova Mobile', logo: '📶', color: '#5b2a86', domain: 'telenova.example', tagline: 'Unlimited Canada-wide talk and text', sub: 'Plans from $35/month. Bring your own phone or get a new one with a 24-month plan.', cta: 'Choose a plan',
    items: [['📱', 'Basic 20 GB', 'Talk, text and data', '$35/mo'], ['🚀', 'Plus 60 GB', '5G, international texting', '$50/mo'], ['🌍', 'World 100 GB', 'Calls to 30 countries', '$65/mo'], ['🎧', 'Add-on', 'Music streaming', '$5/mo']],
    signupTitle: 'Open your TeleNova account', signupBtn: 'Continue to checkout' },
  banner: { style: 'modal', text: 'We value your privacy. We and our selected partners store and access information on your device to deliver personalised ads and content, measure performance and develop products. You can change your choices at any time.', claimed: null,
    accept: 'Accept and continue', manage: 'Settings', save: 'Confirm choices',
    cats: [['necessary', 'Strictly necessary', 'Keep you signed in and protect your account.', 'locked'], ['statistics', 'Measure performance', 'Count visits and how you use our pages.'], ['marketing', 'Personalised ads', 'Use your profile to choose ads for you.'], ['preferences', 'Develop products', 'Use your data to improve our services.'], ['legit', 'Legitimate interest (partners)', 'Our partners may use your data without consent. Object to stop this.']] },
  trackers: [['statistics', 'stats.metricly.example', 'Metricly', 'analytics'], ['marketing', 'ads.adcloud.example', 'AdCloud', 'ads'], ['marketing', 'sync.databridge.example', 'DataBridge', 'ads'], ['legit', 'id.crossdevice.example', 'CrossDevice ID', 'ads'], ['marketing', 'pixel.socialtrack.example', 'SocialTrack', 'ads'], ['preferences', 'cdn.abtester.example', 'ABTester', 'other']],
  docs: {
    cookies: { title: 'Cookie Policy', sections: [
      ['Technologies we use', 'We use cookies and similar technologies, including device fingerprinting, to recognise you across your phone, tablet and computer.'],
      ['Our partners', 'We share cookie data with up to 37 advertising and data partners listed on our website.'],
      ['Legitimate interest', 'Some partners process your data on the basis of legitimate interest, which remains switched on even if you reject individual purposes.'],
      ['Necessary cookies', 'Necessary cookies keep you signed in and protect your account.'] ] },
    privacy: { title: 'Privacy Policy', sections: [
      ['Information we collect', 'We collect your name, address, date of birth and payment information when you open an account.'],
      ['Network and location data', 'Network location data generated by your device may be shared in aggregated or de-identified form with marketing and analytics partners.'],
      ['Credit checks', 'We may obtain your credit report from a credit bureau and keep it for up to seven years after your account closes.'],
      ['Customer support calls', 'Calls with our customer support team are recorded and may be used to train automated assistants and voice recognition systems.'],
      ['Your rights', 'You may request access to the personal information we hold about you by contacting privacy@telenova.example.'] ] },
    terms: { title: 'Terms of Service', sections: [
      ['Agreement length', 'Your plan is a 24-month agreement. If you cancel early, you must pay the remaining balance of your device and an early cancellation fee of $150.'],
      ['Price changes', 'TeleNova may increase your monthly plan fee by up to $5 once per calendar year during your agreement.'],
      ['End of agreement', 'At the end of your agreement, your plan continues month to month at the then-current regular rate, which may be higher than your promotional rate.'],
      ['Your account', 'You can view your usage and bills at any time in the TeleNova app.'],
      ['Disputes', 'You agree to resolve any claim against TeleNova through individual binding arbitration and waive any right to a jury trial or class action.'] ] }
  },
  results: {
    bg: {
      cookies: { summary: ['6 компании получават информация за това, което правите на сайта.', 'Банерът не казва колко са партньорите. Политиката казва: до 37.', '„Законен интерес“ остава включен, ако не го изключите отделно.'],
        flags: [
          { sev: 'high', title: 'Разпознава ви на всички устройства', quote: 'We use cookies and similar technologies, including device fingerprinting, to recognise you across your phone, tablet and computer.', expl: 'Компанията може да разбере, че телефонът, таблетът и компютърът ви са на един и същ човек.', ex: 'Представете си, че търсите адвокат по имиграция на компютъра. После на телефона си виждате реклами за имиграционни услуги.' },
          { sev: 'high', title: 'Данните отиват до 37 партньори', quote: 'We share cookie data with up to 37 advertising and data partners listed on our website.', expl: 'Банерът казва „избрани партньори“. Всъщност са до 37 рекламни компании и търговци на данни.', ex: 'Представете си, че разглеждате планове с разговори до България. 37 компании научават, че имате връзки там.' },
          { sev: 'medium', title: '„Отхвърли“ не спира всичко', quote: 'Some partners process your data on the basis of legitimate interest, which remains switched on even if you reject individual purposes.', expl: 'Дори да изключите рекламите, някои партньори продължават да ползват данните ви, освен ако не възразите отделно.', ex: 'Представете си, че изключвате всички отметки. Без втора стъпка партньорите пак получават данните ви.' } ] },
      privacy: { summary: ['TeleNova пази името, адреса, датата на раждане и данните ви за плащане.', 'Може да провери кредитната ви история и да я пази 7 години.', 'Разговорите ви с поддръжката се записват.'],
        flags: [
          { sev: 'high', title: 'Споделя данни за местоположението ви', quote: 'Network location data generated by your device may be shared in aggregated or de-identified form with marketing and analytics partners.', expl: 'Къде е телефонът ви се споделя с рекламни компании. Пише „анонимно“, но такива данни често могат да се свържат обратно с вас.', ex: 'Представете си, че телефонът ви всяка нощ е на един адрес. Дори без име, адресът показва кой сте.' },
          { sev: 'medium', title: 'Пази кредитния ви отчет 7 години', quote: 'We may obtain your credit report from a credit bureau and keep it for up to seven years after your account closes.', expl: 'TeleNova може да поиска кредитната ви история и да я пази 7 години, след като напуснете.', ex: 'Представете си, че сменяте оператора след година. TeleNova пак пази кредитния ви отчет още 7 години.' },
          { sev: 'medium', title: 'Гласът ви обучава ИИ', quote: 'Calls with our customer support team are recorded and may be used to train automated assistants and voice recognition systems.', expl: 'Когато се обадите за помощ, записът може да обучава компютърни системи.', ex: 'Представете си, че звъните да обясните проблем с акцент. Записът ви учи гласовия робот на TeleNova.' } ] },
      terms: { summary: ['Договорът е за 24 месеца.', 'Цената може да се вдига всяка година.', 'Можете да виждате сметките си в приложението по всяко време.'],
        flags: [
          { sev: 'high', title: 'Скъпо е да прекратите рано', quote: 'Your plan is a 24-month agreement. If you cancel early, you must pay the remaining balance of your device and an early cancellation fee of $150.', expl: 'Ако прекратите преди 24 месеца, плащате остатъка за телефона плюс такса от $150.', ex: 'Представете си, че се местите в друг град след 6 месеца. Дължите остатъка за телефона и още $150.' },
          { sev: 'high', title: 'Отказвате се от групови дела', quote: 'You agree to resolve any claim against TeleNova through individual binding arbitration and waive any right to a jury trial or class action.', expl: 'Ако TeleNova навреди на много клиенти, не можете да се обедините с тях в съда.', ex: 'Представете си, че хиляди хора са таксувани грешно. Всеки трябва да се оплаква сам.' },
          { sev: 'medium', title: 'Цената се вдига всяка година', quote: 'TeleNova may increase your monthly plan fee by up to $5 once per calendar year during your agreement.', expl: 'Месечната такса може да расте с до $5 всяка година.', ex: 'Представете си план за $35. Във втората година плащате $40.' },
          { sev: 'medium', title: 'След договора плащате повече', quote: 'At the end of your agreement, your plan continues month to month at the then-current regular rate, which may be higher than your promotional rate.', expl: 'Когато договорът свърши, планът продължава автоматично на по-висока цена.', ex: 'Представете си, че две години плащате $35. От следващия месец плащате $55, без да сте се съгласили отново.' } ] }
    },
    en: {
      cookies: { summary: ['6 companies get information about what you do on the site.', 'The banner does not say how many partners. The policy says up to 37.', '"Legitimate interest" stays on unless you switch it off separately.'],
        flags: [
          { sev: 'high', title: 'Recognises you on all your devices', quote: 'We use cookies and similar technologies, including device fingerprinting, to recognise you across your phone, tablet and computer.', expl: 'The company can work out that your phone, tablet and computer all belong to you.', ex: 'Imagine you search for an immigration lawyer on your computer. Later your phone shows immigration service ads.' },
          { sev: 'high', title: 'Data goes to 37 partners', quote: 'We share cookie data with up to 37 advertising and data partners listed on our website.', expl: 'The banner says "selected partners". In fact it is up to 37 ad companies and data brokers.', ex: 'Imagine you look at plans with calls to Bulgaria. 37 companies learn you have ties there.' },
          { sev: 'medium', title: '"Reject" does not stop everything', quote: 'Some partners process your data on the basis of legitimate interest, which remains switched on even if you reject individual purposes.', expl: 'Even if you switch off ads, some partners keep using your data unless you object separately.', ex: 'Imagine you untick every box. Without a second step, partners still get your data.' } ] },
      privacy: { summary: ['TeleNova keeps your name, address, date of birth and payment details.', 'It may check your credit and keep the report for 7 years.', 'Your calls with support are recorded.'],
        flags: [
          { sev: 'high', title: 'Shares your location data', quote: 'Network location data generated by your device may be shared in aggregated or de-identified form with marketing and analytics partners.', expl: 'Where your phone goes is shared with ad companies. It says "de-identified", but location data can often be traced back to you.', ex: 'Imagine your phone is at one address every night. Even without a name, that address shows who you are.' },
          { sev: 'medium', title: 'Keeps your credit report for 7 years', quote: 'We may obtain your credit report from a credit bureau and keep it for up to seven years after your account closes.', expl: 'TeleNova can pull your credit history and keep it for 7 years after you leave.', ex: 'Imagine you switch carriers after a year. TeleNova still keeps your credit report for 7 more years.' },
          { sev: 'medium', title: 'Your voice trains AI', quote: 'Calls with our customer support team are recorded and may be used to train automated assistants and voice recognition systems.', expl: 'When you call for help, the recording can be used to train computer systems.', ex: 'Imagine you call to explain a problem in accented English. Your recording teaches TeleNova’s voice robot.' } ] },
      terms: { summary: ['The plan is a 24-month agreement.', 'The price can go up every year.', 'You can see your bills in the app at any time.'],
        flags: [
          { sev: 'high', title: 'Expensive to cancel early', quote: 'Your plan is a 24-month agreement. If you cancel early, you must pay the remaining balance of your device and an early cancellation fee of $150.', expl: 'Cancel before 24 months and you pay off the phone plus a $150 fee.', ex: 'Imagine you move cities after 6 months. You owe the rest of the phone and another $150.' },
          { sev: 'high', title: 'You give up group lawsuits', quote: 'You agree to resolve any claim against TeleNova through individual binding arbitration and waive any right to a jury trial or class action.', expl: 'If TeleNova wrongs many customers, you cannot join them in court.', ex: 'Imagine thousands of people are billed wrongly. Each one must complain alone.' },
          { sev: 'medium', title: 'Price goes up every year', quote: 'TeleNova may increase your monthly plan fee by up to $5 once per calendar year during your agreement.', expl: 'The monthly fee can rise by up to $5 each year.', ex: 'Imagine a $35 plan. In year two you pay $40.' },
          { sev: 'medium', title: 'You pay more after the agreement', quote: 'At the end of your agreement, your plan continues month to month at the then-current regular rate, which may be higher than your promotional rate.', expl: 'When the agreement ends, the plan continues automatically at a higher price.', ex: 'Imagine you pay $35 for two years. Next month you pay $55 without agreeing again.' } ] }
    }
  }
},

/* ================= PARVATI: PixelPals kids' game ================= */
parvati: {
  persona: { name: 'Parvati', who: 'Kid, 12', barrier: 'Wants to play with friends. Clicks whatever gets her into the game fastest.', lang: 'en', level: 'kid', size: 'normal', icon: '🎨' },
  site: { name: 'PixelPals', logo: '🎨', color: '#d6336c', domain: 'pixelpals.example', tagline: 'Draw, play and chat with friends!', sub: 'Make your own avatar, draw together, and collect Gems to unlock new worlds.', cta: 'Start playing free',
    items: [['🖍️', 'Draw Together', 'Live drawing rooms', 'Free'], ['🦄', 'Avatar Studio', '500+ outfits', 'Free'], ['💎', 'Gem Pack', '100 Gems', '$4.99'], ['🏰', 'Castle World', 'Unlock with Gems', '300 Gems']],
    signupTitle: 'Make your PixelPals account', signupBtn: 'Let’s play!' },
  banner: { style: 'pop', text: 'Cookies help make PixelPals more fun! 🍪 We and a few partners use them to remember your game, show you cool stuff and keep things running.', claimed: null,
    accept: 'Yay, OK!', manage: 'more options', save: 'Done',
    cats: [['necessary', 'Game saves', 'Keep your progress and settings.', 'locked'], ['marketing', 'Fun picks for you', 'Show you ads for things you might like.'], ['statistics', 'Help us improve', 'Record how you play.']] },
  trackers: [['marketing', 'ads.kidsreach.example', 'KidsReach Ads', 'ads'], ['marketing', 'pixel.socialtrack.example', 'SocialTrack', 'ads'], ['statistics', 'events.playmetrics.example', 'PlayMetrics', 'analytics'], ['statistics', 'replay.tapcorder.example', 'TapCorder', 'analytics']],
  docs: {
    cookies: { title: 'Cookie Policy', sections: [
      ['Gameplay cookies', 'Gameplay cookies save your progress and settings.'],
      ['Advertising', 'We and our advertising partners use cookies to show personalised ads to all players.'],
      ['Analytics', 'Analytics cookies record every tap, drawing and chat message to improve the game.'] ] },
    privacy: { title: 'Privacy Policy', sections: [
      ['Age', 'By creating an account you confirm that you are 13 or older or that a parent has given permission. We do not check.'],
      ['Voice chat', 'When voice chat is on, we record and store voice messages for up to 3 years.'],
      ['Friends Nearby', 'The Friends Nearby feature uses your device\'s precise location to show players near you.'],
      ['For parents', 'Parents can ask us to delete their child\'s account at any time by emailing help@pixelpals.example.'] ] },
    terms: { title: 'Terms of Service', sections: [
      ['Gems', 'Gems are a virtual currency. All Gem purchases are final and non-refundable, and purchases are charged to the payment method saved on the device without asking for a password.'],
      ['Your drawings', 'You give PixelPals ownership of all drawings and avatars you create in the app, and we may sell them as merchandise without paying you.'],
      ['Your account', 'We may suspend your account at any time without giving a reason, and any Gems in your account will be lost.'],
      ['Play nice', 'Be kind to other players. No bullying.'] ] }
  },
  results: { en: {
    cookies: { summary: ['4 companies watch what you do in the game.', 'Only "Game saves" is needed to play.', 'Ads are shown to kids too.'],
      flags: [
        { sev: 'high', title: 'Ads picked just for you', quote: 'We and our advertising partners use cookies to show personalised ads to all players.', expl: 'Ad companies learn what you like. Then they show you ads made for you.', ex: 'Imagine you draw a lot of unicorns. Soon you see ads for unicorn toys everywhere.' },
        { sev: 'medium', title: 'Every tap and chat is recorded', quote: 'Analytics cookies record every tap, drawing and chat message to improve the game.', expl: 'They save everything you tap, draw and type.', ex: 'Imagine you write a secret to your friend in chat. It gets saved by the game.' } ] },
    privacy: { summary: ['They do not check how old you are.', 'They keep voice messages for 3 years.', 'A parent can ask them to delete your account.'],
      flags: [
        { sev: 'high', title: 'No real parent check', quote: 'By creating an account you confirm that you are 13 or older or that a parent has given permission. We do not check.', expl: 'Clicking says you are 13 or a parent said yes. Nobody checks.', ex: 'Imagine you are 11 and click "Let’s play!". The game treats you like a grown-up player.' },
        { sev: 'high', title: 'Your voice is saved for 3 years', quote: 'When voice chat is on, we record and store voice messages for up to 3 years.', expl: 'If you talk in voice chat, they keep the recording for 3 years.', ex: 'Imagine you say your school’s name in voice chat. That recording stays until you are 15.' },
        { sev: 'high', title: 'Shows strangers where you are', quote: 'The Friends Nearby feature uses your device\'s precise location to show players near you.', expl: '"Friends Nearby" uses your exact location. Other players can see you are close.', ex: 'Imagine a stranger in the game sees you are 200 metres away. That is not safe.' } ] },
    terms: { summary: ['Gems cost real money.', 'You cannot get Gem money back.', 'Be kind to other players.'],
      flags: [
        { sev: 'high', title: 'Buys Gems with no password', quote: 'Gems are a virtual currency. All Gem purchases are final and non-refundable, and purchases are charged to the payment method saved on the device without asking for a password.', expl: 'Gems use real money from the card on the device. No password, and no money back.', ex: 'Imagine you tap "Buy" five times by accident. Your parent’s card pays $25, and they cannot get it back.' },
        { sev: 'high', title: 'They own your drawings', quote: 'You give PixelPals ownership of all drawings and avatars you create in the app, and we may sell them as merchandise without paying you.', expl: 'Your drawings belong to them. They can sell them and not pay you.', ex: 'Imagine your dragon drawing ends up on T-shirts in a store. You get nothing.' },
        { sev: 'medium', title: 'They can close your account any time', quote: 'We may suspend your account at any time without giving a reason, and any Gems in your account will be lost.', expl: 'They can lock your account and you lose your Gems.', ex: 'Imagine you saved 500 Gems. One day your account is closed, and the Gems are gone.' } ] }
  } }
},

/* ================= MAYA: VitalSync all-in-one health app ================= */
maya: {
  persona: { name: 'Maya', who: 'Active professional, 29', barrier: 'Tracks workouts, sleep and menstrual cycle. Assumes health data has medical confidentiality.', lang: 'en', level: 'standard', size: 'normal', icon: '🏃‍♀️' },
  site: { name: 'VitalSync', logo: '❤️', color: '#0f766e', domain: 'vitalsync.example', tagline: 'Your all-in-one health and wellness companion', sub: 'Track workouts, heart health, sleep recovery and menstrual cycles in one simple app.', cta: 'Start your 30-day trial',
    items: [['⌚', 'Daily Activity Sync', 'Steps, heart rate & active burn', 'Included'], ['🌙', 'Sleep & Recovery Score', 'REM stages and overnight HRV', 'Included'], ['🌸', 'Cycle & Reproductive Health', 'Period, symptom & ovulation tracking', 'Included'], ['🥗', 'Nutrition & Hydration', 'Macro tracking and meal logs', 'Included']],
    signupTitle: 'Set up your VitalSync account', signupBtn: 'Complete profile' },
  banner: { style: 'modal', text: 'We value your wellness and trust. We and our selected health research and advertising partners use cookies and device identifiers to personalize insights, deliver relevant content, and improve our services. By clicking "Agree & Continue" you consent to data sharing as described in our policies.', claimed: null,
    accept: 'Agree & Continue', manage: 'Customize preferences', save: 'Save settings',
    cats: [['necessary', 'Essential Sync', 'Required to sync with your wearable device and keep you signed in.', 'locked'], ['preferences', 'Personalized Features', 'Remember your workout preferences and dashboard settings.'], ['statistics', 'Usage Analytics', 'Measure how features and workouts are used.'], ['marketing', 'Health Insights & Ad Partners', 'Enable partners to deliver tailored wellness offers and sponsored health products.']] },
  trackers: [['statistics', 'telemetry.vitalsync-metrics.example', 'VitalMetrics', 'analytics'], ['marketing', 'ads.healthpulse-network.example', 'HealthPulse Ads', 'ads'], ['marketing', 'pixel.wellnessengage.example', 'WellnessEngage', 'ads'], ['marketing', 'data.broker-retarget.example', 'RetargetHealth', 'ads'], ['statistics', 'events.apptracker.example', 'AppTracker', 'analytics'], ['preferences', 'sync.wearablecloud.example', 'WearableCloud', 'other']],
  docs: {
    cookies: { title: 'Cookie & Tracking Policy', sections: [
      ['Tracking technologies', 'VitalSync uses cookies, software development kits (SDKs), and device identifiers to link your wearable devices, smartphones, and web browsers.'],
      ['Advertising partners', 'We partner with third-party networks, including HealthPulse Ads and WellnessEngage, to show personalized advertisements and wellness offers based on your browsing activity and app usage.'],
      ['Cross-site tracking', 'Advertising cookies place identifiers on your browser that follow your activity across external health, nutrition, and lifestyle websites for up to 18 months.'],
      ['Essential cookies', 'Essential cookies and device tokens maintain your sign-in status and data synchronization between your wearable and our cloud.'] ] },
    privacy: { title: 'Privacy Policy', sections: [
      ['Information you provide', 'We collect information you enter directly, including birthdate, biological sex, height, weight, daily workouts, sleep logs, and menstrual cycle dates, symptoms, and ovulation markers.'],
      ['Sharing reproductive health data', 'We may share de-identified and aggregated health trends, including menstrual cycle phases, symptom frequencies, and inferred fertility milestones, with commercial research partners, advertising networks, and data aggregators.'],
      ['Insurance and corporate wellness', 'If you connect VitalSync to an employer wellness program or health insurance partner, we share your activity summaries, recovery metrics, and sleep scores to determine eligibility for rewards, discounts, or underwriting evaluations.'],
      ['Precise location tracking', 'With your device permission, VitalSync collects real-time GPS location continuously during outdoor workouts and in the background when tracking routes, and may use aggregated route data for commercial foot-traffic analytics.'],
      ['Data retention upon account closure', 'When you delete your account, we delete personal contact details such as your name and email address. However, historical biometric logs, workout summaries, and recorded cycle trends are retained indefinitely in anonymized or pseudonymized research databases.'] ] },
    terms: { title: 'Terms of Service', sections: [
      ['Not medical care', 'VitalSync is not a licensed healthcare provider, medical device, or covered entity under HIPAA or provincial health privacy laws. The Services provide general wellness information only and do not establish a doctor-patient relationship.'],
      ['Subscription renewals', 'VitalSync Premium subscriptions automatically renew each year at the current rate unless cancelled at least 30 days prior to the renewal date. VitalSync may adjust renewal pricing upon notice posted on the website.'],
      ['User-submitted content', 'Any forum posts, symptom descriptions, product reviews, or wellness stories submitted to VitalSync Community become the exclusive property of VitalSync, and may be used in commercial advertisements without compensation.'],
      ['Limitation of liability', 'To the extent permitted by law, VitalSync is not liable for damages arising from unauthorized access, cyber attacks, or accidental breaches of your stored health and biometric information.'],
      ['Mandatory arbitration and class action waiver', 'You agree that any dispute or data breach claim arising from these Terms or the Services shall be settled through individual binding arbitration, and you expressly waive any right to bring or participate in a class action lawsuit.'] ] }
  },
  results: { en: {
    cookies: { summary: ['6 outside companies track your activity across your devices.', 'Ad cookies follow you across health and fitness websites for 18 months.', 'The banner claims your data stays private, but advertising networks are enabled by default.'],
      flags: [
        { sev: 'high', title: 'Follows you across external health sites', quote: 'Advertising cookies place identifiers on your browser that follow your activity across external health, nutrition, and lifestyle websites for up to 18 months.', expl: 'Ad networks link what you do in this app with other health websites you visit for a year and a half.', ex: 'Imagine you browse a fertility blog or heart clinic website. Ad networks connect that to your VitalSync profile.' },
        { sev: 'medium', title: 'Connects your phone, watch, and laptop', quote: 'VitalSync uses cookies, software development kits (SDKs), and device identifiers to link your wearable devices, smartphones, and web browsers.', expl: 'The company links all your devices together so you can be recognized everywhere.', ex: 'Imagine you track a workout on your smartwatch. Ads related to your fitness fatigue appear on your work laptop.' },
        { sev: 'medium', title: 'Ad networks get your app usage patterns', quote: 'We partner with third-party networks, including HealthPulse Ads and WellnessEngage, to show personalized advertisements and wellness offers based on your browsing activity and app usage.', expl: 'Ad companies receive signals about how often and when you use the app.', ex: 'Imagine an ad company notices you open the app at 3 AM to log insomnia, and begins serving you sleep aid ads.' } ] },
    privacy: { summary: ['VitalSync collects detailed workout, sleep, and menstrual cycle logs.', 'Inferred cycle phases and symptom data can be shared with advertisers.', 'Sleep and recovery scores are shared with insurance and employer wellness programs.', 'Biometric records stay in company archives even after deleting your account.'],
      flags: [
        { sev: 'high', title: 'Shares reproductive and cycle data with marketers', quote: 'We may share de-identified and aggregated health trends, including menstrual cycle phases, symptom frequencies, and inferred fertility milestones, with commercial research partners, advertising networks, and data aggregators.', expl: 'Your private period and fertility logs can be sold or shared with marketing firms and data brokers.', ex: 'Imagine you log late periods or morning sickness. Data brokers infer a pregnancy and sell targeted baby product ads to your profiles.' },
        { sev: 'high', title: 'Shares sleep & recovery data with insurers', quote: 'If you connect VitalSync to an employer wellness program or health insurance partner, we share your activity summaries, recovery metrics, and sleep scores to determine eligibility for rewards, discounts, or underwriting evaluations.', expl: 'Your sleep quality and heart health metrics can be handed over to insurance partners.', ex: 'Imagine your poor sleep scores or elevated resting heart rate are used by an underwriter to adjust your insurance risk tier.' },
        { sev: 'high', title: 'Tracks precise GPS workout routes', quote: 'With your device permission, VitalSync collects real-time GPS location continuously during outdoor workouts and in the background when tracking routes, and may use aggregated route data for commercial foot-traffic analytics.', expl: 'The app logs everywhere you run or walk, and can commercialize your route data.', ex: 'Imagine you start every morning run at your front door. Your routine and home location become part of a commercial dataset.' },
        { sev: 'medium', title: 'Biometric records are kept forever', quote: 'When you delete your account, we delete personal contact details such as your name and email address. However, historical biometric logs, workout summaries, and recorded cycle trends are retained indefinitely in anonymized or pseudonymized research databases.', expl: 'Deleting your account only removes your name. Your actual intimate health history stays in their database forever.', ex: 'Imagine you delete the app after three years. Your cycle history and heart rate data stay in their servers indefinitely.' } ] },
    terms: { summary: ['VitalSync is not a doctor and owes no medical confidentiality duties.', 'If private health data leaks, you cannot sue together in a class action.', 'Subscriptions renew automatically each year unless cancelled 30 days ahead.'],
      flags: [
        { sev: 'high', title: 'No medical privacy protections (not HIPAA/PIPEDA doctor-level)', quote: 'VitalSync is not a licensed healthcare provider, medical device, or covered entity under HIPAA or provincial health privacy laws. The Services provide general wellness information only and do not establish a doctor-patient relationship.', expl: 'Health apps do not have the legal privacy safeguards of a hospital or doctor.', ex: 'Imagine you expect hospital-grade confidentiality for your reproductive health logs. Legally, this app is treated just like a social media game.' },
        { sev: 'high', title: 'No class lawsuits if health data is breached', quote: 'You agree that any dispute or data breach claim arising from these Terms or the Services shall be settled through individual binding arbitration, and you expressly waive any right to bring or participate in a class action lawsuit.', expl: 'If hackers steal millions of sensitive health files, you cannot join other victims in court. You must pay to arbitrate alone.', ex: 'Imagine millions of users have their period and heart data leaked online. You cannot join a class action to hold the company accountable.' },
        { sev: 'medium', title: 'Disclaims liability for cyber breaches', quote: 'To the extent permitted by law, VitalSync is not liable for damages arising from unauthorized access, cyber attacks, or accidental breaches of your stored health and biometric information.', expl: 'The company tries to avoid responsibility if your personal health data is hacked or leaked.', ex: 'Imagine a server leak exposes your private symptom notes. The terms say the company is not responsible.' },
        { sev: 'medium', title: 'Your community forum stories become company property', quote: 'Any forum posts, symptom descriptions, product reviews, or wellness stories submitted to VitalSync Community become the exclusive property of VitalSync, and may be used in commercial advertisements without compensation.', expl: 'Personal health stories you share in user forums can be used in ads without your permission or pay.', ex: 'Imagine you write about overcoming post-partum depression in a forum. VitalSync quotes your story in a national ad campaign.' } ] }
  } }
}
};

/* Interface text for the helper card (presenter narration stays in English). */
const UI = {
  en: { helper: 'Helper', listen: 'Read aloud', english: 'Show in English', original: 'Original language', close: 'Close', open: 'Open helper',
    tab_cookies: 'Cookies', tab_privacy: 'Privacy', tab_terms: 'Terms', not_checked: 'Not checked', n_flags: '{n} to know', protected: 'Protected',
    m1_heading: 'This site wants to track you', m1_body: '{n} outside companies can see what you do here.', claim_num: 'The banner says {c} partners. We found {n}.', claim_vague: 'The banner does not say how many companies. We found {n}.',
    recommend: 'Our advice: allow only what the site needs to work.', protect: 'Protect me', more: 'Tell me more', less: 'Show less', working: 'Turning off tracking…', step_manage: 'Opening "{m}"…', step_untick: 'Switching off everything except what is needed…', step_object: 'Objecting to "legitimate interest"…', step_save: 'Saving your choice…',
    done_h: 'You are protected', done: 'Only what the site needs to work is allowed.', now: 'Outside trackers now: {n} (was {b}).', no_banner: 'A cookie choice was already made on this site.', accepted_all: 'Everything was accepted. {n} outside companies can see what you do.', undo: 'Change my choice',
    companies: 'Companies found on this page', ads: 'advertising', analytics: 'measurement', other: 'other',
    check: 'Check the {doc}', checking: 'Reading the {doc}…', summary: 'In short', flags: 'Things that may work against you', example: 'Explain with an example', read_original: 'See it in the {doc}',
    disclaimer: 'Plain-language summary, not legal advice. Read the original before you agree.', saved: 'Demo with made-up data.', parent: 'Ask a parent or guardian before you agree.', agree_note: 'This page asks you to agree to the Terms and the Privacy Policy.' },
  bg: { helper: 'Помощник', listen: 'Прочети на глас', english: 'Покажи на английски', original: 'Оригинален език', close: 'Затвори', open: 'Отвори помощника',
    tab_cookies: 'Бисквитки', tab_privacy: 'Поверителност', tab_terms: 'Условия', not_checked: 'Непроверено', n_flags: '{n} важни', protected: 'Защитени',
    m1_heading: 'Този сайт иска да ви следи', m1_body: '{n} външни компании могат да виждат какво правите тук.', claim_num: 'Банерът казва {c} партньори. Открихме {n}.', claim_vague: 'Банерът не казва колко компании. Открихме {n}.',
    recommend: 'Нашият съвет: разрешете само нужното за работата на сайта.', protect: 'Защити ме', more: 'Научете повече', less: 'По-малко', working: 'Изключваме проследяването…', step_manage: 'Отваряме „{m}“…', step_untick: 'Изключваме всичко освен нужното…', step_object: 'Възразяваме срещу „законен интерес“…', step_save: 'Запазваме избора ви…',
    done_h: 'Защитени сте', done: 'Разрешено е само нужното за работата на сайта.', now: 'Външни проследяващи сега: {n} (бяха {b}).', no_banner: 'На този сайт вече е направен избор за бисквитките.', accepted_all: 'Всичко беше прието. {n} външни компании виждат какво правите.', undo: 'Промени избора',
    companies: 'Компании, открити на страницата', ads: 'реклама', analytics: 'измерване', other: 'друго',
    check: 'Провери: {doc}', checking: 'Четем: {doc}…', summary: 'Накратко', flags: 'Неща, които може да са против вас', example: 'Обясни с пример', read_original: 'Виж го в документа',
    disclaimer: 'Обобщение с прости думи, не правен съвет. Прочетете оригинала, преди да се съгласите.', saved: 'Демонстрация с измислени данни.', parent: 'Попитай родител, преди да се съгласиш.', agree_note: 'Тази страница ви моли да приемете Условията и Политиката за поверителност.' }
};
const DOC_NAMES = { en: { cookies: 'cookie policy', privacy: 'privacy policy', terms: 'terms' }, bg: { cookies: 'политиката за бисквитки', privacy: 'политиката за поверителност', terms: 'условията' } };
