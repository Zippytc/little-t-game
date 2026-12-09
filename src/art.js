// =============================================================
// art.js - Every picture in the game, drawn with simple shapes.
//
// Each function returns a Phaser Container centred on (0, 0),
// with the feet/pot near y = +50. Place it with .setPosition().
// Want to change how something looks? This is the file to play with.
// =============================================================

const INK = 0x2b2b2b; // outline / pupil colour

const Art = {
  // ---------- small helpers ----------

  // Points of a star shape (for fillPoints / strokePoints).
  starPoints(cx, cy, outer, inner, points = 5) {
    const pts = [];
    for (let i = 0; i < points * 2; i++) {
      const r = i % 2 === 0 ? outer : inner;
      const a = -Math.PI / 2 + (i * Math.PI) / points;
      pts.push({ x: cx + Math.cos(a) * r, y: cy + Math.sin(a) * r });
    }
    return pts;
  },

  // A big googly cartoon eye. look: -1 = looks left, 1 = looks right.
  eye(g, x, y, r, look = -1) {
    g.fillStyle(0xffffff); g.fillCircle(x, y, r);
    g.lineStyle(2, INK); g.strokeCircle(x, y, r);
    g.fillStyle(INK); g.fillCircle(x + look * r * 0.35, y + r * 0.1, r * 0.5);
    g.fillStyle(0xffffff); g.fillCircle(x + look * r * 0.35 - r * 0.15, y - r * 0.12, r * 0.16);
  },

  // A curved smile.
  smile(g, x, y, r, color = INK, thickness = 3) {
    g.lineStyle(thickness, color);
    g.beginPath();
    g.arc(x, y, r, Phaser.Math.DegToRad(20), Phaser.Math.DegToRad(160), false);
    g.strokePath();
  },

  // Flower pot used by every plant.
  pot(g) {
    g.fillStyle(0xc0603a);
    g.fillPoints([{ x: -20, y: 30 }, { x: 20, y: 30 }, { x: 16, y: 52 }, { x: -16, y: 52 }], true);
    g.fillStyle(0xd9774f); g.fillRoundedRect(-24, 24, 48, 10, 3);
  },

  // ---------- things to count (drawn on the creatures' signs) ----------
  // Returns a Graphics object you can position and scale on its own.
  item(scene, kind, s = 14) {
    const g = scene.add.graphics();
    switch (kind) {
      case 'star':
        g.fillStyle(0xffd23f); g.fillPoints(Art.starPoints(0, 0, s, s * 0.48), true);
        g.lineStyle(2, 0xe09b00); g.strokePoints(Art.starPoints(0, 0, s, s * 0.48), true);
        break;
      case 'apple':
        g.fillStyle(0xe63946); g.fillCircle(-s * 0.3, 2, s * 0.7); g.fillCircle(s * 0.3, 2, s * 0.7);
        g.fillStyle(0x6b3e1f); g.fillRect(-1.5, -s * 0.85, 3, s * 0.5);
        g.fillStyle(0x4caf50); g.fillEllipse(s * 0.35, -s * 0.7, s * 0.6, s * 0.3);
        g.fillStyle(0xffffff, 0.5); g.fillCircle(-s * 0.4, -s * 0.15, s * 0.15);
        break;
      case 'flower':
        g.fillStyle(0xff7eb6);
        for (let i = 0; i < 5; i++) {
          const a = (i * Math.PI * 2) / 5;
          g.fillCircle(Math.cos(a) * s * 0.55, Math.sin(a) * s * 0.55, s * 0.45);
        }
        g.fillStyle(0xffd23f); g.fillCircle(0, 0, s * 0.4);
        break;
      case 'bat': // a cute little bat for Count Countula
        g.fillStyle(0x5b4a8b);
        g.fillTriangle(-s * 0.3, -2, -s * 1.15, -s * 0.5, -s * 0.85, s * 0.45);
        g.fillTriangle(s * 0.3, -2, s * 1.15, -s * 0.5, s * 0.85, s * 0.45);
        g.fillEllipse(0, 0, s * 0.95, s * 1.1);
        g.fillTriangle(-s * 0.4, -s * 0.3, -s * 0.1, -s * 0.4, -s * 0.35, -s * 0.8);
        g.fillTriangle(s * 0.4, -s * 0.3, s * 0.1, -s * 0.4, s * 0.35, -s * 0.8);
        g.fillStyle(0xffffff); g.fillCircle(-s * 0.18, -s * 0.08, s * 0.17); g.fillCircle(s * 0.18, -s * 0.08, s * 0.17);
        g.fillStyle(INK); g.fillCircle(-s * 0.18, -s * 0.04, s * 0.08); g.fillCircle(s * 0.18, -s * 0.04, s * 0.08);
        break;
    }
    return g;
  },

  // ---------- sunshine coin ----------
  sunCoin(scene, r = 18) {
    const c = scene.add.container(0, 0);
    const g = scene.add.graphics(); c.add(g);
    g.fillStyle(0xffa62b);
    for (let i = 0; i < 8; i++) {
      const a = (i * Math.PI) / 4;
      g.fillTriangle(
        Math.cos(a - 0.3) * r * 0.9, Math.sin(a - 0.3) * r * 0.9,
        Math.cos(a + 0.3) * r * 0.9, Math.sin(a + 0.3) * r * 0.9,
        Math.cos(a) * r * 1.4, Math.sin(a) * r * 1.4);
    }
    g.fillStyle(0xffd23f); g.fillCircle(0, 0, r);
    g.lineStyle(2, 0xe09b00); g.strokeCircle(0, 0, r);
    g.fillStyle(INK); g.fillCircle(-r * 0.3, -r * 0.15, r * 0.11); g.fillCircle(r * 0.3, -r * 0.15, r * 0.11);
    Art.smile(g, 0, r * 0.02, r * 0.4, INK, 2);
    return c;
  },

  // =============================================================
  // CREATURES (all face left, toward the garden)
  // =============================================================

  bonejangles(scene) {
    const c = scene.add.container(0, 0);
    const g = scene.add.graphics(); c.add(g);
    const B = 0xfaf8ef, S = 0xb9b4a2; // bone and bone-shadow colours
    // legs and feet
    g.lineStyle(8, S); g.lineBetween(-9, 22, -15, 46); g.lineBetween(9, 22, 15, 46);
    g.lineStyle(5, B); g.lineBetween(-9, 22, -15, 46); g.lineBetween(9, 22, 15, 46);
    g.fillStyle(B); g.fillEllipse(-20, 48, 18, 8); g.fillEllipse(12, 48, 18, 8);
    // hips, spine and ribs
    g.fillStyle(S); g.fillEllipse(0, 20, 34, 15);
    g.fillStyle(B); g.fillEllipse(0, 20, 30, 12);
    g.lineStyle(5, B); g.lineBetween(0, -12, 0, 20);
    for (let i = 0; i < 3; i++) {
      const y = -6 + i * 8;
      g.lineStyle(7, S); g.lineBetween(-15 + i * 2, y, 15 - i * 2, y);
      g.lineStyle(4, B); g.lineBetween(-15 + i * 2, y, 15 - i * 2, y);
    }
    // one arm holds the sign, one waves hello
    g.lineStyle(5, B); g.lineBetween(-12, -8, -36, 2); g.lineBetween(12, -8, 26, -24);
    g.fillStyle(B); g.fillCircle(-38, 2, 5); g.fillCircle(27, -27, 5);
    // skull
    g.fillStyle(S); g.fillCircle(0, -36, 26);
    g.fillStyle(B); g.fillCircle(0, -36, 24); g.fillRoundedRect(-13, -24, 26, 14, 5);
    Art.eye(g, -9, -40, 8); Art.eye(g, 9, -40, 8);
    g.fillStyle(INK); g.fillTriangle(-3, -28, 3, -28, 0, -33);
    // goofy toothy grin
    g.fillStyle(0xffffff); g.fillRoundedRect(-10, -22, 20, 8, 2);
    g.lineStyle(1.5, INK); g.strokeRoundedRect(-10, -22, 20, 8, 2);
    for (let x = -5; x <= 5; x += 5) g.lineBetween(x, -22, x, -14);
    return c;
  },

  mummy(scene) {
    const c = scene.add.container(0, 0);
    const g = scene.add.graphics(); c.add(g);
    const W = 0xeee3c4, S = 0xc8b98f;
    // legs
    g.fillStyle(S); g.fillRoundedRect(-19, 24, 16, 26, 5); g.fillRoundedRect(3, 24, 16, 26, 5);
    g.fillStyle(W); g.fillRoundedRect(-18, 25, 14, 24, 4); g.fillRoundedRect(4, 25, 14, 24, 4);
    // body
    g.fillStyle(S); g.fillRoundedRect(-27, -55, 54, 86, 22);
    g.fillStyle(W); g.fillRoundedRect(-25, -53, 50, 82, 20);
    g.lineStyle(2, S);
    for (let y = -44; y < 24; y += 9) g.lineBetween(-23, y, 23, y + 5);
    // arms stretched out (classic mummy walk)
    g.fillStyle(S); g.fillRoundedRect(-54, -14, 38, 15, 7); g.fillRoundedRect(-52, 3, 34, 15, 7);
    g.fillStyle(W); g.fillRoundedRect(-53, -13, 36, 13, 6); g.fillRoundedRect(-51, 4, 32, 13, 6);
    // face gap with one big eye peeking out
    g.fillStyle(0x6b5844); g.fillRoundedRect(-20, -42, 40, 18, 8);
    Art.eye(g, -8, -33, 9);
    g.fillStyle(W); g.fillRoundedRect(2, -44, 21, 12, 4); // bandage over the other eye
    g.lineStyle(2, S); g.strokeRoundedRect(2, -44, 21, 12, 4);
    // dangling loose bandage end
    g.lineStyle(6, W); g.lineBetween(22, -8, 32, 16);
    Art.smile(g, 0, -14, 8);
    return c;
  },

  booBuddy(scene) {
    const c = scene.add.container(0, 0);
    const g = scene.add.graphics(); c.add(g);
    const O = 0xaad8ff; // soft blue outline
    // outline shape, then white shape on top
    g.fillStyle(O); g.fillCircle(0, -18, 39); g.fillRect(-39, -18, 78, 52);
    [-26, 0, 26].forEach(x => g.fillCircle(x, 34, 14));
    g.fillStyle(0xffffff); g.fillCircle(0, -18, 36); g.fillRect(-36, -18, 72, 50);
    [-26, 0, 26].forEach(x => g.fillCircle(x, 33, 12));
    // little waving arms
    g.fillEllipse(-40, 4, 22, 14); g.fillEllipse(40, -4, 22, 14);
    // face
    Art.eye(g, -13, -24, 10); Art.eye(g, 13, -24, 10);
    g.fillStyle(0xffb3c6); g.fillEllipse(-25, -6, 14, 8); g.fillEllipse(25, -6, 14, 8);
    g.fillStyle(INK); g.fillEllipse(0, -4, 18, 16);
    g.fillStyle(0xff7aa2); g.fillEllipse(0, 1, 10, 6); // tongue
    return c;
  },

  pumpkin(scene) {
    const c = scene.add.container(0, 0);
    const g = scene.add.graphics(); c.add(g);
    // little green legs
    g.lineStyle(5, 0x3c8d2f); g.lineBetween(-12, 22, -16, 46); g.lineBetween(12, 22, 16, 46);
    g.fillStyle(0x3c8d2f); g.fillEllipse(-20, 47, 14, 7); g.fillEllipse(20, 47, 14, 7);
    // pumpkin body with ridges
    g.fillStyle(0xd96a0b); g.fillEllipse(0, -6, 86, 72);
    g.fillStyle(0xff8c1a); g.fillEllipse(-20, -6, 40, 66); g.fillEllipse(20, -6, 40, 66); g.fillEllipse(0, -6, 42, 70);
    // stem and leaf
    g.fillStyle(0x3c8d2f); g.fillRoundedRect(-5, -52, 10, 14, 3); g.fillEllipse(12, -46, 18, 9);
    // happy face (round eyes, never spooky)
    Art.eye(g, -14, -16, 9); Art.eye(g, 14, -16, 9);
    g.fillStyle(INK); g.beginPath(); g.slice(0, 0, 16, 0, Math.PI, false); g.fillPath();
    g.fillStyle(0xffffff); g.fillRect(-9, 0, 7, 6); // one goofy tooth
    g.fillStyle(0xff5a5f); g.fillEllipse(4, 11, 12, 6); // tongue
    return c;
  },

  countula(scene) {
    const c = scene.add.container(0, 0);
    const g = scene.add.graphics(); c.add(g);
    // big swishy cape
    g.fillStyle(0x3b1f5e); g.fillPoints([{ x: -20, y: -30 }, { x: 20, y: -30 }, { x: 54, y: 48 }, { x: -54, y: 48 }], true);
    g.fillStyle(0xc1121f); g.fillPoints([{ x: -14, y: -24 }, { x: 14, y: -24 }, { x: 42, y: 44 }, { x: -42, y: 44 }], true);
    g.fillStyle(0x3b1f5e); g.fillTriangle(-22, -30, -6, -30, -32, -56); g.fillTriangle(22, -30, 6, -30, 32, -56);
    // suit, shirt and bow tie
    g.fillStyle(0x222233); g.fillRoundedRect(-20, -30, 40, 72, 10);
    g.fillStyle(0xffffff); g.fillTriangle(-10, -30, 10, -30, 0, -2);
    g.fillStyle(0xff4d6d); g.fillTriangle(0, -24, -12, -31, -12, -17); g.fillTriangle(0, -24, 12, -31, 12, -17);
    g.fillCircle(0, -24, 3);
    g.fillStyle(0x222233); g.fillRect(-14, 40, 10, 10); g.fillRect(4, 40, 10, 10);
    g.fillStyle(INK); g.fillEllipse(-11, 50, 16, 6); g.fillEllipse(11, 50, 16, 6);
    // head
    g.fillStyle(0xd6f0cf); g.fillCircle(0, -56, 24);
    g.fillStyle(0x1b1b2f); g.beginPath(); g.slice(0, -58, 25, Math.PI, Math.PI * 2, false); g.fillPath();
    g.fillTriangle(-7, -59, 7, -59, 0, -48); // pointy hairline
    Art.eye(g, -9, -51, 7); Art.eye(g, 9, -51, 7);
    g.fillStyle(0xffb3c6); g.fillCircle(-16, -42, 4); g.fillCircle(16, -42, 4);
    Art.smile(g, 0, -45, 9);
    g.fillStyle(0xffffff); g.fillTriangle(-7, -37, -3, -37, -5, -32); g.fillTriangle(3, -37, 7, -37, 5, -32); // tiny fangs
    return c;
  },

  // =============================================================
  // PLANTS (all face right, toward the creatures)
  // =============================================================

  // The starter plant in every lane. It launches veggies on correct answers.
  sproutSlinger(scene) {
    const c = scene.add.container(0, 0);
    const g = scene.add.graphics(); c.add(g);
    Art.pot(g);
    g.lineStyle(7, 0x3c8d2f); g.lineBetween(0, 24, 0, -8);
    g.fillStyle(0x58b947); g.fillEllipse(-16, 12, 26, 12); g.fillEllipse(16, 6, 26, 12);
    // launcher snout
    g.fillStyle(0x3c8d2f); g.fillRoundedRect(12, -36, 28, 20, 8);
    g.fillStyle(0x24581b); g.fillEllipse(40, -26, 10, 18);
    // head
    g.fillStyle(0x6fd35a); g.fillCircle(0, -26, 24);
    g.fillStyle(0x58b947); g.fillEllipse(-6, -52, 10, 18); g.fillEllipse(4, -53, 10, 18);
    Art.eye(g, -6, -32, 7, 1); Art.eye(g, 9, -32, 7, 1);
    Art.smile(g, 2, -24, 8);
    return c;
  },

  tickleTulip(scene) {
    const c = scene.add.container(0, 0);
    const g = scene.add.graphics(); c.add(g);
    Art.pot(g);
    g.lineStyle(6, 0x3c8d2f); g.lineBetween(0, 24, 0, -14);
    g.fillStyle(0x58b947); g.fillEllipse(-14, 8, 24, 10);
    // tulip cup with three petal points
    g.fillStyle(0xff5d8f);
    g.fillEllipse(0, -26, 44, 38);
    g.fillTriangle(-22, -30, -10, -30, -17, -54);
    g.fillTriangle(-7, -34, 7, -34, 0, -58);
    g.fillTriangle(10, -30, 22, -30, 17, -54);
    Art.eye(g, -8, -28, 6, 1); Art.eye(g, 8, -28, 6, 1);
    Art.smile(g, 0, -22, 7);
    // the tickle feather (its own graphics so it can wiggle)
    const f = scene.add.graphics();
    f.fillStyle(0xffe066); f.fillEllipse(18, 0, 34, 12);
    f.lineStyle(2, 0xe0a800); f.lineBetween(0, 0, 34, 0);
    f.setPosition(14, 6);
    c.add(f);
    c.feather = f;
    return c;
  },

  coinCabbage(scene) {
    const c = scene.add.container(0, 0);
    const g = scene.add.graphics(); c.add(g);
    Art.pot(g);
    g.fillStyle(0x3c8d2f); g.fillCircle(0, -4, 32);
    g.fillStyle(0x7ccf5a); g.fillCircle(-15, -6, 19); g.fillCircle(15, -6, 19); g.fillCircle(0, -20, 21);
    g.fillStyle(0xa8e07f); g.fillCircle(0, -6, 17);
    g.lineStyle(2, 0x5aa83c); g.lineBetween(-26, -16, -14, -4); g.lineBetween(26, -16, 14, -4);
    Art.eye(g, -7, -12, 6, 1); Art.eye(g, 8, -12, 6, 1);
    Art.smile(g, 0, -4, 7);
    // a shiny coin on top
    g.fillStyle(0xffd23f); g.fillCircle(0, -44, 8);
    g.lineStyle(2, 0xe09b00); g.strokeCircle(0, -44, 8);
    return c;
  },

  bubbleBean(scene) {
    const c = scene.add.container(0, 0);
    const g = scene.add.graphics(); c.add(g);
    Art.pot(g);
    g.fillStyle(0x4e9e3c); g.fillEllipse(0, -12, 46, 60);
    g.fillStyle(0x7fd36b); g.fillEllipse(0, -12, 42, 56);
    Art.eye(g, -6, -22, 7, 1); Art.eye(g, 9, -22, 7, 1);
    g.fillStyle(INK); g.fillCircle(12, -6, 4); // "o" mouth, ready to blow
    // bubble wand and bubbles
    g.lineStyle(3, 0x8b5a2b); g.lineBetween(14, 6, 32, -22);
    g.lineStyle(3, 0x4fc3f7); g.strokeCircle(36, -29, 8);
    g.lineStyle(2, 0x81d4fa); g.strokeCircle(48, -46, 5); g.strokeCircle(56, -32, 3);
    return c;
  },

  // A veggie launched by a Sprout Slinger.
  veggie(scene) {
    const c = scene.add.container(0, 0);
    const g = scene.add.graphics(); c.add(g);
    if (Math.random() < 0.5) { // carrot
      g.fillStyle(0xff8c1a); g.fillTriangle(-16, -8, -16, 8, 20, 0);
      g.fillStyle(0x4caf50); g.fillEllipse(-21, -5, 12, 6); g.fillEllipse(-21, 5, 12, 6);
    } else { // tomato
      g.fillStyle(0xe63946); g.fillCircle(0, 0, 14);
      g.fillStyle(0x4caf50); g.fillPoints(Art.starPoints(0, -11, 7, 3), true);
      g.fillStyle(0xffffff, 0.6); g.fillCircle(-5, -4, 3);
    }
    return c;
  },
};
