// =============================================================
// problems.js - Makes the math problems the creatures carry.
//
// Every problem is a plain object:
//   answer    - the number to tap
//   prompt    - big text shown at the top of the screen
//   speech    - what the speaker button reads aloud
//   signText  - short title on the creature's sign
//   kind/count- (counting) what picture to draw and how many
//   hintText  - friendly words after a wrong answer
// =============================================================

const KIND_NAMES = { star: 'stars', apple: 'apples', flower: 'flowers', bat: 'bats' };

const Problems = {
  // progress goes from 0 (start of level) to 1 (end), so problems get a bit harder.
  // opts.kind forces a picture (the boss always uses bats).
  // opts.avoid is the last answer, so we don't ask the same number twice in a row.
  make(level, progress, opts = {}) {
    switch (level.problemType) {
      case 'counting': return Problems.counting(level, progress, opts);
      // Next levels go here: 'plusOneTwo', 'sumsTo10', 'subtraction'
      default: throw new Error('Unknown problem type: ' + level.problemType);
    }
  },

  counting(level, progress, opts) {
    const p = Phaser.Math.Clamp(progress, 0, 1);
    const max = Math.round(Phaser.Math.Linear(level.startMax, level.endMax, p));
    const min = opts.kind === 'bat' ? 4 : 1;

    let n;
    do { n = Phaser.Math.Between(min, max); } while (n === opts.avoid && max > min);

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
