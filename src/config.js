// =============================================================
// config.js - Game-wide settings.
// Want the game faster, slower, richer or harder? Tweak numbers here.
// =============================================================

const GAME_WIDTH = 1280;
const GAME_HEIGHT = 720;
const LANES = 3;

// A clear, friendly font that every computer and tablet has.
const FONT = '"Trebuchet MS", "Arial Rounded MT Bold", Arial, sans-serif';

// Where things sit on the screen (in pixels).
const LAYOUT = {
  laneTop: 100,          // lanes start below the top bar
  laneHeight: 170,       // 3 lanes x 170 = 510 tall
  padTop: 610,           // the number buttons live below this line
  fenceX: 300,           // the garden fence
  slingerX: 90,          // column of Sprout Slingers (they launch veggies)
  slotX: 210,            // column where bought plants go
  spawnX: GAME_WIDTH + 130, // creatures start just off the right edge
  stopX: 545,            // creatures stop here (their sign touches the fence)
  queueGap: 300,         // creatures in one lane stay this far apart (a sign + body)
};

// The y position of the middle of a lane (0 = top lane).
function laneY(lane) {
  return LAYOUT.laneTop + LAYOUT.laneHeight * (lane + 0.5);
}

// The sign each creature holds up with its math problem.
const SIGN = { width: 210, height: 130, offsetX: -135, offsetY: -8 };

// Sunshine coins.
const ECONOMY = {
  startCoins: 20,        // enough to buy a Tickle Tulip right away
  coinsPerCorrect: 10,
};

// How much creatures slow down.
const SLOW = {
  wrongAnswerFactor: 0.25, // after a wrong answer: 25% speed...
  wrongAnswerMs: 7000,     // ...for 7 seconds
};

// The silly visitors. speed = pixels per second, hp = correct answers needed.
const CREATURE_TYPES = {
  bonejangles: { name: 'Bonejangles',    speed: 26, hp: 1 },
  mummy:       { name: 'Mummy Wobbler',  speed: 16, hp: 2 },
  booBuddy:    { name: 'Boo Buddy',      speed: 42, hp: 1 },
  pumpkin:     { name: 'Pumpkin Ghoul',  speed: 24, hp: 1, hopEveryMs: 5000 },
  countula:    { name: 'Count Countula', speed: 14, hp: 3, boss: true },
};

// Defender plants you can buy with sunshine coins.
const PLANT_TYPES = {
  tickleTulip: {
    name: 'Tickle Tulip', cost: 20,
    slowFactor: 0.5,               // creatures in this lane giggle and walk at half speed
  },
  coinCabbage: {
    name: 'Coin Cabbage', cost: 30,
    coinEveryMs: 12000, coins: 5,  // burps up 5 coins every 12 seconds
  },
  bubbleBean: {
    name: 'Bubble Bean', cost: 40,
    triggerX: 720,                 // when a creature gets this close...
    pushBack: 350,                 // ...float it this far back
    cooldownMs: 15000,             // then rest for 15 seconds
  },
};

// Cheers shown after a correct answer.
const PRAISE = ['Great job!', 'You got it!', 'Super!', 'Awesome!', 'Yay!', 'Nice counting!', 'Wow!'];
