// Read-aloud with the browser's own speech (Web Speech API). Prefers a voice that runs on the device, so the
// sentence is not sent to an online voice service. Only bundled sentences or the teacher's own text are spoken.

const synth = typeof window !== 'undefined' ? window.speechSynthesis : undefined;
let chosen = null;

function pickVoice() {
  if (!synth) return null;
  const english = synth.getVoices().filter((v) => /^en([-_]|$)/i.test(v.lang));
  if (!english.length) return null;
  const score = (v) => (v.localService ? 4 : 0) + (/^en[-_]US/i.test(v.lang) ? 2 : 0) + (v.default ? 1 : 0);
  return english.sort((a, b) => score(b) - score(a))[0];
}

export function speechAvailable() {
  return !!synth && typeof window.SpeechSynthesisUtterance === 'function';
}

/** 'none' (no English voice), 'local' (runs on this device) or 'online' (the browser's voice is a web service). */
export function voiceStatus() {
  if (!speechAvailable()) return 'none';
  chosen = chosen || pickVoice();
  if (!chosen) return 'none';
  return chosen.localService ? 'local' : 'online';
}

export function onVoicesReady(callback) {
  if (!synth) return;
  if (synth.addEventListener) synth.addEventListener('voiceschanged', () => {
    chosen = pickVoice();
    callback();
  });
}

export function speak(text, { rate = 0.9 } = {}) {
  if (!speechAvailable() || !text) return;
  chosen = chosen || pickVoice();
  synth.cancel();
  const u = new SpeechSynthesisUtterance(text);
  if (chosen) u.voice = chosen;
  u.lang = (chosen && chosen.lang) || 'en-US';
  u.rate = rate;
  synth.speak(u);
}

export function stopSpeaking() {
  if (synth) synth.cancel();
}
