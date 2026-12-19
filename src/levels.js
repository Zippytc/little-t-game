// =============================================================
// levels.js - The rounds of a game.
//
// A game is 11 rounds in a row. The garden and your coins carry
// over from round to round. Each round says which math problems
// to use (see problems.js) and which creatures come, in order.
// A boss (Count Countula in round 6, Baron Button in round 11)
// waits until the lawn is clear.
// Every answer must be 0 to 20, because those are the number buttons.
//
// Testing shortcut: index.html?start=game&round=3 starts at round 3.
// =============================================================

const ROUNDS = [
  {
    name: 'Round 1\nLittle Sums',
    problem: { type: 'add', max: 4 },                 // 1+1 up to 4+4
    spawnGapMs: 9000,     // a new creature every 9 seconds
    maxOnScreen: 3,       // never more than 3 at once
    creatures: ['bonejangles', 'bonejangles', 'booBuddy', 'bonejangles', 'pumpkin'],
  },
  {
    name: 'Round 2\nBig Sums',
    problem: { type: 'add', max: 9, minTop: 5 },      // like 7+3, 8+9
    spawnGapMs: 9000,
    maxOnScreen: 3,
    creatures: ['bonejangles', 'mummy', 'booBuddy', 'pumpkin', 'bonejangles', 'booBuddy'],
  },
  {
    name: 'Round 3\nTake Away',
    problem: { type: 'sub', min: 2, max: 10 },        // like 9-4, 10-7
    spawnGapMs: 9000,
    maxOnScreen: 3,
    creatures: ['mummy', 'bonejangles', 'booBuddy', 'pumpkin', 'bonejangles', 'booBuddy'],
  },
  {
    name: 'Round 4\nMix It Up',
    problem: { type: 'mixed', add: { max: 9, minTop: 5 }, sub: { min: 10, max: 18, maxTake: 9 } }, // like 8+6, 15-7
    spawnGapMs: 10000,
    maxOnScreen: 3,
    creatures: ['bonejangles', 'pumpkin', 'mummy', 'booBuddy', 'bonejangles', 'pumpkin'],
  },
  {
    name: 'Round 5\nMystery Numbers',
    problem: { type: 'missing', max: 9, minTop: 5 },  // like 6 + ? = 13
    spawnGapMs: 10000,
    maxOnScreen: 3,
    creatures: ['bonejangles', 'booBuddy', 'mummy', 'pumpkin', 'bonejangles', 'booBuddy'],
  },
  {
    name: 'Round 6\nBoss Battle!',
    problem: { type: 'mixed', add: { max: 9, minTop: 5 }, sub: { min: 10, max: 18, maxTake: 9 } },
    spawnGapMs: 10000,
    maxOnScreen: 3,
    creatures: ['booBuddy', 'mummy', 'bonejangles', 'pumpkin', 'countula'], // the boss is always last
  },
  {
    name: 'Round 7\nTeen Time',
    problem: { type: 'teens' },                       // like 13 + 5, 19 - 7
    spawnGapMs: 10000,
    maxOnScreen: 3,
    creatures: ['bonejangles', 'mummy', 'booBuddy', 'pumpkin', 'bonejangles', 'mummy'],
  },
  {
    name: 'Round 8\nTriple Sums',
    problem: { type: 'triple', min: 2, max: 7 },      // like 3 + 5 + 4
    spawnGapMs: 10000,
    maxOnScreen: 3,
    creatures: ['booBuddy', 'pumpkin', 'mummy', 'bonejangles', 'booBuddy', 'mummy'],
  },
  {
    name: 'Round 9\nMystery Take Away',
    problem: { type: 'missingSub', min: 11, max: 18 }, // like 14 - ? = 8
    spawnGapMs: 9500,
    maxOnScreen: 3,
    creatures: ['mummy', 'booBuddy', 'pumpkin', 'bonejangles', 'mummy', 'booBuddy', 'pumpkin'],
  },
  {
    name: 'Round 10\nTwo Steps',
    problem: { type: 'twoStep', min: 3, max: 9 },     // like 8 + 5 - 3
    spawnGapMs: 9500,
    maxOnScreen: 4,
    creatures: ['pumpkin', 'mummy', 'booBuddy', 'mummy', 'bonejangles', 'pumpkin', 'booBuddy'],
  },
  {
    name: 'Round 11\nThe Final Boss!',
    problem: { type: 'any', of: [                     // a mix of rounds 7 to 10
      { type: 'teens' },
      { type: 'triple', min: 2, max: 7 },
      { type: 'missingSub', min: 11, max: 18 },
      { type: 'twoStep', min: 3, max: 9 },
    ] },
    spawnGapMs: 9500,
    maxOnScreen: 4,
    creatures: ['mummy', 'pumpkin', 'booBuddy', 'mummy', 'bonejangles', 'baronButton'],
  },
];
