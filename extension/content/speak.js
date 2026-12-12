// Read-aloud with the Web Speech API. Picks a voice whose language matches; otherwise reports none.
(function (root) {
  'use strict';
  const RFL = root.RFL;
  const synth = root.speechSynthesis;

  function voicesReady() {
    return new Promise(resolve => {
      if (!synth) return resolve([]);
      const v = synth.getVoices();
      if (v.length) return resolve(v);
      const done = () => resolve(synth.getVoices());
      synth.addEventListener('voiceschanged', done, { once: true });
      setTimeout(done, 1500);
    });
  }

  const matches = (voiceLang, prefix) => {
    const v = String(voiceLang || '').toLowerCase().replace('_', '-');
    const p = prefix.toLowerCase();
    return v === p || v.startsWith(p + '-');
  };

  RFL.pickVoice = async function (langEntry) {
    const voices = await voicesReady();
    for (const p of langEntry.voice) {
      const hit = voices.find(v => matches(v.lang, p));
      if (hit) return hit;
    }
    return null;
  };

  RFL.speak = async function (text, langEntry, onEnd) {
    if (!synth) return { ok: false, reason: 'no-speech' };
    synth.cancel();
    const voice = await RFL.pickVoice(langEntry);
    if (!voice) return { ok: false, reason: 'no-voice' };
    const u = new SpeechSynthesisUtterance(text);
    u.voice = voice;
    u.lang = voice.lang;
    u.rate = 0.9;
    u.onend = u.onerror = () => onEnd && onEnd();
    synth.speak(u);
    return { ok: true, voice: voice.name };
  };

  RFL.stopSpeaking = function () { if (synth) synth.cancel(); };
  RFL.isSpeaking = function () { return !!(synth && synth.speaking); };
})(typeof globalThis !== 'undefined' ? globalThis : window);
