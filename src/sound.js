// =============================================================
// sound.js - Cheerful sound effects, made with the Web Audio API.
// No sound files: every sound is a few quick musical beeps.
// Browsers only allow sound after the first tap, so Sound.init()
// is called on every tap (see main.js).
// =============================================================

const Sound = {
  ctx: null,
  muted: false,

  init() {
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) this.ctx = new AC();
    }
    if (this.ctx && this.ctx.state === 'suspended') this.ctx.resume();
  },

  // Play one note. freq in Hz, dur in seconds.
  tone(freq, dur = 0.15, { type = 'sine', vol = 0.2, delay = 0, slideTo = null } = {}) {
    if (!this.ctx || this.muted) return;
    const t0 = this.ctx.currentTime + delay;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
    // soft start and end so nothing clicks
    gain.gain.setValueAtTime(0.0001, t0);
    gain.gain.exponentialRampToValueAtTime(vol, t0 + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(gain).connect(this.ctx.destination);
    osc.start(t0);
    osc.stop(t0 + dur + 0.05);
  },

  tap()    { this.tone(660, 0.08, { type: 'triangle', vol: 0.12 }); },
  correct(){ [523, 659, 784, 1047].forEach((f, i) => this.tone(f, 0.18, { type: 'triangle', vol: 0.2, delay: i * 0.08 })); },
  // Wrong answer: a soft, friendly "hmm?" - never a buzzer.
  gentle() { this.tone(523, 0.18, { vol: 0.1 }); this.tone(587, 0.25, { vol: 0.1, delay: 0.15 }); },
  launch() { this.tone(250, 0.25, { type: 'triangle', vol: 0.15, slideTo: 900 }); },
  bonk()   { this.tone(220, 0.15, { type: 'triangle', vol: 0.25, slideTo: 90 }); },
  poof()   { this.tone(1200, 0.35, { vol: 0.15, slideTo: 200 }); },
  boing()  { this.tone(180, 0.3, { type: 'triangle', vol: 0.2, slideTo: 600 }); },
  coin()   { this.tone(988, 0.08, { type: 'square', vol: 0.06 }); this.tone(1319, 0.2, { type: 'square', vol: 0.06, delay: 0.08 }); },
  plant()  { this.tone(330, 0.12, { vol: 0.2, slideTo: 880 }); this.tone(880, 0.15, { type: 'triangle', vol: 0.12, delay: 0.12 }); },
  bubble() { this.tone(400, 0.3, { vol: 0.15, slideTo: 1200 }); },
  pop()    { this.tone(900, 0.06, { type: 'square', vol: 0.08 }); },
  rattle() { for (let i = 0; i < 6; i++) this.tone(700 + Math.random() * 500, 0.04, { type: 'square', vol: 0.05, delay: i * 0.06 }); },
  munch()  { this.tone(160, 0.07, { type: 'square', vol: 0.06 }); this.tone(130, 0.07, { type: 'square', vol: 0.06, delay: 0.12 }); },
  gulp()   { this.tone(500, 0.25, { type: 'triangle', vol: 0.18, slideTo: 120 }); },
  vine()   { this.tone(300, 0.2, { type: 'sawtooth', vol: 0.07, slideTo: 1100 }); },
  spicy()  { [700, 900, 1100, 1300].forEach((f, i) => this.tone(f, 0.1, { type: 'square', vol: 0.06, delay: i * 0.07 })); },
  boogie() { [392, 392, 523, 392, 587, 523].forEach((f, i) => this.tone(f, 0.12, { type: 'square', vol: 0.05, delay: i * 0.13 })); },
  achoo()  { this.tone(500, 0.18, { type: 'triangle', vol: 0.12, slideTo: 900 }); this.tone(900, 0.2, { type: 'sawtooth', vol: 0.07, delay: 0.2, slideTo: 150 }); },
  dig()    { this.tone(140, 0.12, { type: 'triangle', vol: 0.25 }); this.tone(260, 0.15, { type: 'triangle', vol: 0.15, delay: 0.12, slideTo: 520 }); },
  spawn()  { this.tone(392, 0.1, { type: 'triangle', vol: 0.1 }); this.tone(523, 0.12, { type: 'triangle', vol: 0.1, delay: 0.1 }); },

  // Counting along: each number plays the next note of a major scale.
  count(i) {
    const steps = [0, 2, 4, 5, 7, 9, 11, 12, 14, 16];
    this.tone(523 * Math.pow(2, steps[i % steps.length] / 12), 0.2, { type: 'triangle', vol: 0.15 });
  },

  // Lost a round: a soft "uh-oh", going down. Not a buzzer.
  uhOh() {
    [523, 440, 392, 330].forEach((f, i) => this.tone(f, i === 3 ? 0.5 : 0.22, { type: 'triangle', vol: 0.16, delay: i * 0.22 }));
  },

  fanfare() {
    const notes = [523, 659, 784, 1047, 784, 1047, 1319];
    notes.forEach((f, i) => this.tone(f, i === notes.length - 1 ? 0.6 : 0.16, { type: 'triangle', vol: 0.2, delay: i * 0.14 }));
  },
};
