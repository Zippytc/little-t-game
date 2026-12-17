// =============================================================
// levels.js - The rounds of a game.
//
// A game is 5 rounds in a row. The garden and your coins carry
// over from round to round. Each round says which math problems
// to use (see problems.js) and which creatures come, in order.
// A boss (Count Countula) waits until the lawn is clear.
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
    name: 'Round 5\nBoss Battle!',
    problem: { type: 'mixed', add: { max: 9, minTop: 5 }, sub: { min: 10, max: 18, maxTake: 9 } },
    spawnGapMs: 10000,
    maxOnScreen: 3,
    creatures: ['booBuddy', 'mummy', 'bonejangles', 'pumpkin', 'countula'], // the boss is always last
  },
];
