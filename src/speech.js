// =============================================================
// speech.js - Reads problems aloud with the browser's built-in voice
// (Web Speech API). OFF by default; the speaker button turns it on.
// =============================================================

const Speech = {
  enabled: false,
  supported: typeof window !== 'undefined' && 'speechSynthesis' in window,

  say(text) {
    if (!this.enabled || !this.supported || !text) return;
    window.speechSynthesis.cancel(); // stop anything still talking
    const u = new SpeechSynthesisUtterance(text);
    u.rate = 0.9;   // a little slower than normal
    u.pitch = 1.15; // a little sillier than normal
    window.speechSynthesis.speak(u);
  },

  stop() {
    if (this.supported) window.speechSynthesis.cancel();
  },
};
