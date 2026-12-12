// Saved results for the FreshCart demo only, used when there is no AI key or no internet.
// The interface labels them "Saved demo result, not a live check".
// Every quote is copied word for word from the demo site, so the quote check still applies.
globalThis.CC_SAVED = {
  en: {
    summary: [
      'You are making a FreshCart account to buy groceries online.',
      'FreshCart collects your name, address, payment details, what you buy and what you do on the site.',
      'FreshCart Plus costs money every month until you cancel it.',
      'You can return unopened items within 14 days.',
      'FreshCart and other companies can use your information for ads.'
    ],
    flags: [
      { category: 'data_sharing', severity: 'high',
        quote: 'We may also share or sell your personal information, including your purchase history and inferred preferences, to our marketing partners and other third parties for their own advertising purposes.',
        explanation: 'FreshCart can sell what you buy and what it guesses about you to other companies for their ads.',
        example: 'Imagine you buy baby formula every week. FreshCart could sell that to other companies, and you start seeing baby product ads everywhere you go online.' },
      { category: 'ai_training', severity: 'high',
        quote: 'you agree that FreshCart may use your User Content, including reviews and photos, to train and improve its artificial intelligence and machine learning systems.',
        explanation: 'Your reviews and photos can be used to train FreshCart’s AI, forever.',
        example: 'Imagine you post a photo of your family dinner with a review. FreshCart could use that photo to train its AI, and you cannot take that permission back.' },
      { category: 'arbitration', severity: 'high',
        quote: 'Any dispute arising out of or relating to these Terms or the Services shall be resolved exclusively by final and binding arbitration, and you waive any right to participate in a class action lawsuit or class-wide arbitration against FreshCart.',
        explanation: 'If something goes wrong, you give up the right to join other customers in a group lawsuit.',
        example: 'Imagine FreshCart overcharges thousands of people $5 each. Together they could sue, but under this rule each person must complain alone, and most will not bother.' },
      { category: 'location_tracking', severity: 'high',
        quote: 'the FreshCart app collects your precise location, including in the background when the app is closed, to improve delivery estimates and to offer location-based promotions.',
        explanation: 'If you allow it, the app knows exactly where you are, even when it is closed.',
        example: 'Imagine you install the app and tap "Allow". Later, the app still records when you visit the doctor or a friend’s house, even though you are not using it.' },
      { category: 'minors', severity: 'high',
        quote: 'FreshCart does not verify the age of its users, and information collected from users under 13 may be used to personalise advertising.',
        explanation: 'FreshCart does not check ages, and it may use children’s information for ads.',
        example: 'Imagine a 12-year-old makes an account to order snacks. FreshCart could use what they buy to show them targeted ads.' },
      { category: 'auto_renewal', severity: 'medium',
        quote: 'Your FreshCart Plus membership will renew automatically at the end of each monthly billing period, and FreshCart may change the membership fee at any time without notifying you in advance.',
        explanation: 'FreshCart Plus keeps charging you every month, and the price can go up without warning.',
        example: 'Imagine you join FreshCart Plus at $9.99 a month. Three months later you are charged $14.99, and no one told you.' },
      { category: 'unilateral_changes', severity: 'medium',
        quote: 'FreshCart may modify these Terms at any time and at its sole discretion, without prior notice to you.',
        explanation: 'FreshCart can change these rules whenever it wants without telling you. Using the site means you accept the new rules.',
        example: 'Imagine FreshCart adds a new fee next month. It does not email you, and because you keep shopping, you have agreed to it.' }
    ]
  },

  en_kid: {
    summary: [
      'This is a sign-up for a grocery website.',
      'They keep track of what you buy and what you click.',
      'They can use that to show you ads.',
      'Some of these rules are about kids like you.'
    ],
    flags: [
      { category: 'minors', severity: 'high',
        quote: 'FreshCart does not verify the age of its users, and information collected from users under 13 may be used to personalise advertising.',
        explanation: 'They do not check how old you are. They can use what kids do to show them ads.',
        example: 'Imagine you order chips and candy. Then you see candy ads on every game and video you watch.' },
      { category: 'data_sharing', severity: 'high',
        quote: 'We may also share or sell your personal information, including your purchase history and inferred preferences, to our marketing partners and other third parties for their own advertising purposes.',
        explanation: 'They can sell what you buy to other companies.',
        example: 'Imagine you buy a birthday cake. Other companies find out, and they send you party ads.' },
      { category: 'ai_training', severity: 'high',
        quote: 'you agree that FreshCart may use your User Content, including reviews and photos, to train and improve its artificial intelligence and machine learning systems.',
        explanation: 'Your photos and reviews can teach their AI. You cannot take them back.',
        example: 'Imagine you post a photo of your lunch. Their AI learns from it forever.' },
      { category: 'location_tracking', severity: 'high',
        quote: 'the FreshCart app collects your precise location, including in the background when the app is closed, to improve delivery estimates and to offer location-based promotions.',
        explanation: 'The app can know where you are, even when it is closed.',
        example: 'Imagine the app knows when you are at school or at the park.' },
      { category: 'arbitration', severity: 'high',
        quote: 'Any dispute arising out of or relating to these Terms or the Services shall be resolved exclusively by final and binding arbitration, and you waive any right to participate in a class action lawsuit or class-wide arbitration against FreshCart.',
        explanation: 'If something goes wrong, it is harder to get help from a court.',
        example: 'Imagine they take money by mistake from lots of families. The families cannot team up to fix it in court.' },
      { category: 'auto_renewal', severity: 'medium',
        quote: 'Your FreshCart Plus membership will renew automatically at the end of each monthly billing period, and FreshCart may change the membership fee at any time without notifying you in advance.',
        explanation: 'FreshCart Plus costs money every month until someone stops it.',
        example: 'Imagine your parent’s card gets charged every month, and the price goes up.' },
      { category: 'unilateral_changes', severity: 'medium',
        quote: 'FreshCart may modify these Terms at any time and at its sole discretion, without prior notice to you.',
        explanation: 'They can change the rules any time without telling you.',
        example: 'Imagine a game that changes its rules in the middle and does not tell you.' }
    ]
  },

  bg: {
    summary: [
      'Създавате профил във FreshCart, за да купувате храна онлайн.',
      'FreshCart събира името, адреса, данните за плащане, покупките ви и какво правите в сайта.',
      'FreshCart Plus се плаща всеки месец, докато не го откажете.',
      'Можете да върнете неотворени продукти до 14 дни.',
      'FreshCart и други компании могат да използват информацията ви за реклами.'
    ],
    flags: [
      { category: 'data_sharing', severity: 'high',
        quote: 'We may also share or sell your personal information, including your purchase history and inferred preferences, to our marketing partners and other third parties for their own advertising purposes.',
        explanation: 'FreshCart може да продава на други компании какво купувате и какво предполага за вас, за техните реклами.',
        example: 'Представете си, че всяка седмица купувате бебешко мляко. FreshCart може да продаде тази информация и навсякъде онлайн да започнете да виждате реклами за бебешки продукти.' },
      { category: 'ai_training', severity: 'high',
        quote: 'you agree that FreshCart may use your User Content, including reviews and photos, to train and improve its artificial intelligence and machine learning systems.',
        explanation: 'Отзивите и снимките ви могат да се използват завинаги за обучение на изкуствения интелект на FreshCart.',
        example: 'Представете си, че публикувате снимка на семейната вечеря с отзив. FreshCart може да използва снимката за обучение на своя ИИ и не можете да оттеглите разрешението.' },
      { category: 'arbitration', severity: 'high',
        quote: 'Any dispute arising out of or relating to these Terms or the Services shall be resolved exclusively by final and binding arbitration, and you waive any right to participate in a class action lawsuit or class-wide arbitration against FreshCart.',
        explanation: 'Ако нещо се обърка, се отказвате от правото да заведете общо дело заедно с други клиенти.',
        example: 'Представете си, че FreshCart взима с 5 долара повече от хиляди хора. Заедно биха могли да съдят, но по това правило всеки трябва да се оплаква сам.' },
      { category: 'location_tracking', severity: 'high',
        quote: 'the FreshCart app collects your precise location, including in the background when the app is closed, to improve delivery estimates and to offer location-based promotions.',
        explanation: 'Ако разрешите, приложението знае точно къде сте, дори когато е затворено.',
        example: 'Представете си, че инсталирате приложението и натискате „Разреши“. После то записва кога ходите на лекар или при приятел, дори когато не го използвате.' },
      { category: 'minors', severity: 'high',
        quote: 'FreshCart does not verify the age of its users, and information collected from users under 13 may be used to personalise advertising.',
        explanation: 'FreshCart не проверява възрастта и може да използва информация за деца за реклами.',
        example: 'Представете си, че 12-годишно дете си прави профил, за да поръча закуски. FreshCart може да използва покупките му, за да му показва реклами.' },
      { category: 'auto_renewal', severity: 'medium',
        quote: 'Your FreshCart Plus membership will renew automatically at the end of each monthly billing period, and FreshCart may change the membership fee at any time without notifying you in advance.',
        explanation: 'FreshCart Plus ви таксува всеки месец и цената може да се вдигне без предупреждение.',
        example: 'Представете си, че се записвате за 9,99 долара на месец. След три месеца ви таксуват 14,99 долара и никой не ви е казал.' },
      { category: 'unilateral_changes', severity: 'medium',
        quote: 'FreshCart may modify these Terms at any time and at its sole discretion, without prior notice to you.',
        explanation: 'FreshCart може да променя правилата по всяко време, без да ви казва. Ако продължите да ползвате сайта, приемате новите правила.',
        example: 'Представете си, че FreshCart добавя нова такса следващия месец. Не ви пише и понеже продължавате да пазарувате, сте се съгласили.' }
    ]
  }
};

// The original saved result covers all three documents. Keep summaries separate
// so a tab never presents a statement about a different document.
const CC_SAVED_DOCUMENTS = {
  en: {
    cookies: ['Necessary cookies keep the site working.', 'Other cookies remember choices, measure visits and show ads.'],
    privacy: [globalThis.CC_SAVED.en.summary[1], globalThis.CC_SAVED.en.summary[4]],
    terms: [globalThis.CC_SAVED.en.summary[0], globalThis.CC_SAVED.en.summary[2], globalThis.CC_SAVED.en.summary[3]],
    cookieExplanation: 'Advertising partners can build a profile of your interests and show you ads on other sites.',
    cookieExample: 'Imagine you browse groceries. Other websites could show you ads based on those interests.'
  },
  en_kid: {
    cookies: ['Some cookies help the site work.', 'Other cookies remember choices and help show ads.'],
    privacy: [globalThis.CC_SAVED.en_kid.summary[1], globalThis.CC_SAVED.en_kid.summary[2], globalThis.CC_SAVED.en_kid.summary[3]],
    terms: ['These rules cover using the grocery website.', 'FreshCart Plus costs money each month until someone cancels it.'],
    cookieExplanation: 'Ad companies can learn what you like and show you ads on other sites.',
    cookieExample: 'Imagine you look at snacks. You might see snack ads on another site.'
  },
  bg: {
    cookies: ['Необходимите бисквитки поддържат сайта работещ.', 'Други бисквитки помнят избори, измерват посещения и показват реклами.'],
    privacy: [globalThis.CC_SAVED.bg.summary[1], globalThis.CC_SAVED.bg.summary[4]],
    terms: [globalThis.CC_SAVED.bg.summary[0], globalThis.CC_SAVED.bg.summary[2], globalThis.CC_SAVED.bg.summary[3]],
    cookieExplanation: 'Рекламните партньори могат да създадат профил на интересите ви и да ви показват реклами в други сайтове.',
    cookieExample: 'Представете си, че разглеждате храни. В други сайтове може да видите реклами според интересите ви.'
  }
};

globalThis.ccSavedFor = function (language, level, site) {
  const story = globalThis.CC_STORY_SAVED && globalThis.CC_STORY_SAVED[site];
  if (story) {
    const docs = story[language] || story.en;
    const flags = [];
    const summaryByDoc = {};
    Object.keys(docs).forEach(type => {
      summaryByDoc[type] = docs[type].summary;
      docs[type].flags.forEach(f => flags.push({ documentType: type, category: 'other', severity: f.sev,
        title: f.title, quote: f.quote, explanation: f.expl, example: f.ex }));
    });
    return { summaryByDoc, flags };
  }
  const key = language === 'en' && level === 'kid' ? 'en_kid' : (globalThis.CC_SAVED[language] ? language : 'en');
  const saved = globalThis.CC_SAVED[key];
  const docs = CC_SAVED_DOCUMENTS[key];
  const cookieFlag = {
    documentType: 'cookies', category: 'other', severity: 'medium',
    quote: 'Marketing cookies are set by our advertising partners, including FakeAdNet, SocialTrack and Retargetly, to build a profile of your interests and show you relevant ads on other websites.',
    explanation: docs.cookieExplanation, example: docs.cookieExample
  };
  const flags = saved.flags.map(f => Object.assign({}, f, {
    documentType: ['data_sharing', 'location_tracking', 'minors'].includes(f.category) ? 'privacy' : 'terms'
  }));
  return { summaryByDoc: docs, flags: flags.concat(cookieFlag) };
};
