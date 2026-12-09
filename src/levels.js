// =============================================================
// levels.js - The list of levels.
//
// Each level says which kind of math problem to use and which
// creatures come, in order. A boss (like Count Countula) waits
// until the garden is clear before he shows up.
//
// Roadmap from SPEC.md:
//   1. Counting to 10        <- built
//   2. +1 and +2             (add problemType 'plusOneTwo' in problems.js)
//   3. Sums to 10            (add problemType 'sumsTo10')
//   4. Simple subtraction    (add problemType 'subtraction')
// =============================================================

const LEVELS = [
  {
    name: 'Counting Meadow',
    problemType: 'counting',
    startMax: 5,          // early creatures ask about 1-5 things...
    endMax: 10,           // ...later ones go all the way to 10
    spawnGapMs: 10000,    // a new creature every 10 seconds
    maxOnScreen: 3,       // never more than 3 at once
    creatures: [
      'bonejangles', 'bonejangles', 'booBuddy', 'bonejangles',
      'mummy', 'booBuddy', 'pumpkin', 'bonejangles',
      'mummy', 'pumpkin', 'booBuddy', 'bonejangles',
      'countula', // the boss is always last
    ],
  },
];
