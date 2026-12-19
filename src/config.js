// =============================================================
// config.js - Game-wide settings.
// Want the game faster, slower, richer or harder? Tweak numbers here.
// =============================================================

const GAME_WIDTH = 1280;
const GAME_HEIGHT = 960;   // 4:3, a good fit for tablets
const LANES = 5;

// A clear, friendly font that every computer and tablet has.
const FONT = '"Trebuchet MS", "Arial Rounded MT Bold", Arial, sans-serif';

// Where things sit on the screen (in pixels).
const LAYOUT = {
  laneTop: 100,          // lanes start below the top bar
  laneHeight: 122,       // 5 lanes x 122 = 610 tall
  shopTop: 710,          // the plant shop row lives below the lanes...
  padTop: 800,           // ...and the two rows of number buttons below that
  fenceX: 425,           // the garden fence
  gardenCols: [70, 170, 265, 360], // column 0 = Sprout Slinger, columns 1-3 = plants you buy
  spawnX: GAME_WIDTH + 130,   // creatures start just off the right edge...
  entryX: GAME_WIDTH - 60,    // ...and quickly slide in to here, ready to answer
  signFlipX: 635,        // closer than this, a creature climbs into the garden and holds its sign behind it
  queueGap: 300,         // creatures in one lane stay this far apart (a sign + body)
  signBehindGap: 110,    // extra room needed behind a creature whose sign is on its back
  loseX: 10,             // a creature that gets all the way here (every plant in its lane eaten) wins the game
};

// The y position of the middle of a lane (0 = top lane).
function laneY(lane) {
  return LAYOUT.laneTop + LAYOUT.laneHeight * (lane + 0.5);
}

// The sign each creature holds up with its math problem.
// offsetX is negative = in front of the creature (it flips to behind in the garden).
const SIGN = { width: 210, height: 130, scale: 0.85, offsetX: -120, offsetY: -4 };

// The number buttons go from 0 up to this (two rows: 0-10 and 11-20).
const PAD_MAX = 20;

// How big things are drawn.
const PLANT_SCALE = 1;
const CREATURE_SCALE = 0.9;
const BOSS_SCALE = 1.05;

// Sunshine coins.
const ECONOMY = {
  startCoins: 20,        // enough to buy a Tickle Tulip right away
  coinsPerCorrect: 10,
};

// Points for the high score list. Unlike coins, points are never spent.
// Trying a lost round again puts the score back to what it was when the round began.
const SCORING = {
  correct: 10,           // every right answer
  firstTry: 5,           // extra if it was right the first time
  plantBonus: 5,         // end of a round: for every plant you bought that is still standing
  keepTop: 5,            // how many games stay on the high score list
};

// What happens after a wrong answer.
const WRONG = {
  jumpForward: 90,       // the creature hops this many pixels toward the garden
                         // (2 wrong in a row: 2x as far, 3 in a row: 3x... a right answer resets it)
  showHints: false,      // true = dots appear on the sign to count together (the old way)
};

// Creatures that reach the garden munch the plants in their lane.
const MUNCH = {
  reach: 55,           // a creature starts munching when it is this close to a plant
  defaultMs: 5000,     // how long it takes to eat a plant (unless the plant says otherwise)
};

// The starter plant in every lane. It launches veggies on correct answers.
// If it gets eaten, a new one grows back.
const SLINGER = { name: 'Sprout Slinger', munchMs: 6000, regrowMs: 12000 };

// The shovel digs up a plant and gives back part of its price.
const SHOVEL = { refund: 0.5 };   // 0.5 = half the coins back

// The silly visitors. speed = pixels per second, hp = correct answers needed.
const CREATURE_TYPES = {
  bonejangles: { name: 'Bonejangles',    speed: 26, hp: 1 },
  mummy:       { name: 'Mummy Wobbler',  speed: 16, hp: 2 },
  booBuddy:    { name: 'Boo Buddy',      speed: 42, hp: 1 },
  pumpkin:     { name: 'Pumpkin Ghoul',  speed: 24, hp: 1, hopEveryMs: 5000 },
  countula:    { name: 'Count Countula', speed: 14, hp: 5, boss: true },
  baronButton: { name: 'Baron Button',   speed: 14, hp: 6, boss: true },
};

// Defender plants you can buy with sunshine coins.
// power = the word on its shop card, tip = what it says when you pick it.
// night: true = sold at night (mushrooms) instead of in the day.
const PLANT_TYPES = {
  tickleTulip: {
    name: 'Tickle Tulip', cost: 20, power: 'Slows',
    tip: 'Tickles creatures in its lane so they walk slowly',
    slowFactor: 0.5,               // creatures in this lane giggle and walk (and munch) at half speed
  },
  coinCabbage: {
    name: 'Coin Cabbage', cost: 30, power: '+Coins',
    tip: 'Burps up sunshine coins',
    coinEveryMs: 12000, coins: 5,  // burps up 5 coins every 12 seconds
    coinWord: 'Burp!',
  },
  sunnySunflower: {
    name: 'Sunny Sunflower', cost: 50, power: 'Sunny',
    tip: 'Soaks up the sun and makes lots of coins',
    coinEveryMs: 20000, coins: 15, // shines out 15 coins every 20 seconds
    coinWord: 'Shine!',
  },
  bubbleBean: {
    name: 'Bubble Bean', cost: 40, power: 'Push back',
    tip: 'Floats close creatures back down the lane',
    triggerX: 815,                 // when a creature gets this close...
    pushBack: 350,                 // ...float it this far back
    cooldownMs: 15000,             // then rest for 15 seconds
  },
  tangleVine: {
    name: 'Tangle Vine', cost: 35, power: 'Traps',
    tip: 'Shoots a vine that ties up a creature',
    rangeX: GAME_WIDTH - 120,      // reaches any creature that is on the screen in its lane
    trapMs: 5000,                  // tied up for 5 seconds
    cooldownMs: 12000,             // then rest for 12 seconds
  },
  flipTop: {
    name: 'Flip-Top Pumpkin', cost: 40, power: 'Blinds',
    tip: 'Bounces its lid onto creatures so they can\'t see',
    rangeX: GAME_WIDTH - 120,      // flips when a creature in its lane is on the screen
    blindMs: 3500,                 // can't see (or walk, or munch) for 3.5 seconds
    maxHits: 2,                    // the lid bounces on to a second creature
    lidSpeed: 520,                 // how fast the lid bounces along (pixels per second)
    cooldownMs: 12000,             // then rest for 12 seconds while a new lid grows
  },
  sturdySpud: {
    name: 'Sturdy Spud', cost: 25, power: 'Tough',
    tip: 'Takes a very long time to munch',
    munchMs: 25000,                // 25 seconds of munching (other plants: 5)
  },
  zingPepper: {
    name: 'Zing Pepper', cost: 25, power: 'Spicy!',
    tip: 'One bite and the creature runs all the way back',
    munchMs: 600,                  // pops on the first bite
    sendBackTo: GAME_WIDTH - 150,  // the creature runs back to here
  },

  // ----- night mushrooms -----
  sneezyPuff: {
    name: 'Sneezy Puff', cost: 15, power: 'Achoo!', night: true,
    tip: 'Puffs spores that make close creatures sneeze backwards',
    reach: 380,                    // puffs when a creature is this close in front of it
    pushBack: 90,                  // how far one sneeze blows a creature back
    cooldownMs: 9000,
  },
  boogieCap: {
    name: 'Boogie Mushroom', cost: 45, power: 'Dance', night: true,
    tip: 'Its swirly eyes make everyone in its lane dance',
    rangeX: GAME_WIDTH - 120,      // works on any creature on the screen in its lane
    danceMs: 5000,                 // they dance on the spot for 5 seconds
    cooldownMs: 14000,
  },
  bubbleTruffle: {
    name: 'Bubble Truffle', cost: 60, power: 'Float', night: true,
    tip: '3 right answers fill it up, then it floats a creature away',
    rangeX: GAME_WIDTH - 120,
    chargesNeeded: 3,              // right answers to fill it (each answer fills one dot on one truffle)
    points: 15,                    // same as a right answer, so a bubble never costs him points
  },
};

// Cheers shown after a correct answer.
const PRAISE = ['Great job!', 'You got it!', 'Super!', 'Awesome!', 'Yay!', 'Math star!', 'Wow!'];
