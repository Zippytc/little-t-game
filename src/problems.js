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
//   'missing'  - a + ? = total (find b)            { max, minTop }
//   'teens'    - 13 + 5 or 19 - 7, nothing over 20
//   'triple'   - a + b + c, 20 at most              { min, max }
//   'missingSub' - a - ? = what is left (find b)    { min, max } for a
//   'twoStep'  - a + b - c                          { min, max } for a and b
//   'any'      - picks one of a list of specs       { of: [spec, spec...] }
//   'mixed'    - half 'add', half 'sub'             { add: {...}, sub: {...} }
//
// Every problem is a plain object:
//   answer    - the number to tap
//   prompt    - big text shown at the top of the screen
//   speech    - what the speaker button reads aloud
//   signText  - text on the creature's sign
//   a, op, b  - (add/sub) the numbers, used to draw the dot hint
//   key       - its name in the missed-problems log (see storage.js)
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
      case 'missing':  return Problems.missing(spec);
      case 'teens':    return Problems.teens();
      case 'triple':   return Problems.triple(spec);
      case 'missingSub': return Problems.missingSub(spec);
      case 'twoStep':  return Problems.twoStep(spec);
      case 'any':      return Problems.one(Phaser.Utils.Array.GetRandom(spec.of), opts);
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

  // 6 + ? = 13
  missing(spec) {
    const { a, b } = Problems.add(spec);
    const text = `${a} + ? = ${a + b}`;
    return Object.assign(Problems.equation(a, '+', b, b), {
      key: text,
      missing: true,
      signText: text,
      prompt: text,
      speech: `${a} plus what number makes ${a + b}?`,
      hintText: "Let's count the orange dots!",
    });
  },

  // 13 + 5 or 19 - 7
  teens() {
    if (Math.random() < 0.5) {
      const a = Phaser.Math.Between(11, 18);
      const b = Phaser.Math.Between(2, 20 - a);
      return Problems.equation(a, '+', b, a + b);
    }
    const a = Phaser.Math.Between(13, 20);
    const b = Phaser.Math.Between(3, 12);
    return Problems.equation(a, '-', b, a - b);
  },

  // 3 + 5 + 4 (the dot hint shows it as 3 and 9)
  triple({ min, max }) {
    let a, b, c;
    do {
      [a, b, c] = [0, 0, 0].map(() => Phaser.Math.Between(min, max));
    } while (a + b + c > 20);
    return Problems.chain(Problems.equation(a, '+', b + c, a + b + c), `${a} + ${b} + ${c}`);
  },

  // 8 + 5 - 3 (the dot hint shows it as 13 take away 3)
  twoStep({ min, max }) {
    const a = Phaser.Math.Between(min, max);
    const b = Phaser.Math.Between(min, max);
    const c = Phaser.Math.Between(2, Math.min(9, a + b - 1));
    return Problems.chain(Problems.equation(a + b, '-', c, a + b - c), `${a} + ${b} - ${c}`);
  },

  // Dress up an equation as a sum with three numbers.
  chain(p, key) {
    const text = key.replace('-', '−');
    return Object.assign(p, {
      key,
      signText: text, // no "= ?", so the numbers stay big on the sign
      prompt: `What is ${text}?`,
      speech: `What is ${key.replace(/\+/g, 'plus').replace('-', 'minus')}?`,
    });
  },

  // 14 - ? = 8
  missingSub({ min, max }) {
    const a = Phaser.Math.Between(min, max);
    const b = Phaser.Math.Between(3, 9);
    const text = `${a} − ? = ${a - b}`;
    return Object.assign(Problems.equation(a, '-', b, b), {
      key: `${a} - ? = ${a - b}`,
      missing: true,
      signText: text,
      prompt: text,
      speech: `${a} minus what number makes ${a - b}?`,
      hintText: "Let's count the ones that went away!",
    });
  },

  equation(a, op, b, answer) {
    const word = op === '+' ? 'plus' : 'minus';
    const sym = op === '+' ? '+' : '−'; // a proper minus sign
    return {
      type: 'equation',
      a, op, b, answer,
      key: `${a} ${op} ${b}`,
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
      key: `count ${n}`,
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
