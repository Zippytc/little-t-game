// =============================================================
// problems.js - Makes the math problems the creatures carry.
//
// Each round in levels.js has a "problem" setting, for example
//   { type: 'add', max: 4 }   -> 3 + 1, 2 + 4 ...
// Types:
//   'counting' - how many things on the sign?      { min, max }
//   'add'      - a + b, both from 1 to max          { max, minTop }
//                (minTop: at least one number is this big or bigger)
//   'sub'      - a - b, a from min to max, b <= a  { min, max, maxTake }
//   'mixed'    - half 'add', half 'sub'             { add: {...}, sub: {...} }
//
// Every problem is a plain object:
//   answer    - the number to tap
//   prompt    - big text shown at the top of the screen
//   speech    - what the speaker button reads aloud
//   signText  - text on the creature's sign
//   a, op, b  - (add/sub) the numbers, used to draw the dot hint
//   kind/count- (counting) what picture to draw and how many
//   hintText  - friendly words after a wrong answer
// =============================================================

const KIND_NAMES = { star: 'stars', apple: 'apples', flower: 'flowers', bat: 'bats' };

const Problems = {
  // opts.avoid is the last answer, so we don't ask the same number twice in a row.
  make(spec, opts = {}) {
    let p, tries = 0;
    do { p = Problems.one(spec, opts); } while (p.answer === opts.avoid && ++tries < 10);
    return p;
  },

  one(spec, opts) {
    switch (spec.type) {
      case 'counting': return Problems.counting(spec, opts);
      case 'add':      return Problems.add(spec);
      case 'sub':      return Problems.sub(spec);
      case 'mixed':    return Math.random() < 0.5 ? Problems.add(spec.add) : Problems.sub(spec.sub);
      default: throw new Error('Unknown problem type: ' + spec.type);
    }
  },

  add({ max, minTop = 1 }) {
    let a, b;
    do {
      a = Phaser.Math.Between(1, max);
      b = Phaser.Math.Between(1, max);
    } while (Math.max(a, b) < minTop);
    return Problems.equation(a, '+', b, a + b);
  },

  sub({ min = 2, max, maxTake = max }) {
    const a = Phaser.Math.Between(min, max);
    const b = Phaser.Math.Between(1, Math.min(a - 1, maxTake)); // always at least 1 left
    return Problems.equation(a, '-', b, a - b);
  },

  equation(a, op, b, answer) {
    const word = op === '+' ? 'plus' : 'minus';
    const sym = op === '+' ? '+' : '−'; // a proper minus sign
    return {
      type: 'equation',
      a, op, b, answer,
      signText: `${a} ${sym} ${b} = ?`,
      prompt: `What is ${a} ${sym} ${b}?`,
      speech: `What is ${a} ${word} ${b}?`,
      hintText: op === '+' ? "Let's count all the dots!" : 'Take some away, then count what is left!',
    };
  },

  // (Not used by the rounds right now, but kept for a younger player.)
  counting({ min = 1, max = 10 }, opts) {
    const n = Phaser.Math.Between(opts.kind === 'bat' ? Math.max(min, 4) : min, max);
    const kind = opts.kind || Phaser.Utils.Array.GetRandom(['star', 'apple', 'flower']);
    const prompt = kind === 'bat' ? 'Count the bats!' : `How many ${KIND_NAMES[kind]}?`;
    return {
      type: 'counting',
      answer: n,
      count: n,
      kind,
      signText: 'How many?',
      prompt,
      speech: prompt,
      hintText: "Let's count together!",
    };
  },
};
