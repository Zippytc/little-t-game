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

  // A wobbly zig-zag mouth for the creatures: goofy, but no smile.
  wobblyMouth(g, x, y, w, color = INK, thickness = 3) {
    g.lineStyle(thickness, color);
    g.beginPath();
    g.moveTo(x - w / 2, y);
    const steps = 4;
    for (let i = 1; i <= steps; i++) g.lineTo(x - w / 2 + (w * i) / steps, y + (i % 2 ? -3 : 3));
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
    // wobbly mouth (no smile)
    Art.wobblyMouth(g, 0, -18, 16, INK, 2.5);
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
    Art.wobblyMouth(g, 0, -14, 14);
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
    // goofy face (round eyes, wobbly mouth, never spooky)
    Art.eye(g, -14, -16, 9); Art.eye(g, 14, -16, 9);
    Art.wobblyMouth(g, 0, 8, 26, INK, 4);
    return c;
  },

  // damage = how many times he's been hit (0 to 4). Each hit adds to the last:
  //   1: bandages on his head, crooked bow tie    2: messy hair, floppy collar
  //   3: one dizzy eye, a lost fang               4: both eyes dizzy, stars
  // ...and his cape gets more ragged every time. All cartoon, never scary.
  countula(scene, damage = 0) {
    const c = scene.add.container(0, 0);
    const g = scene.add.graphics(); c.add(g);

    // big swishy cape: its bottom edge gets more ragged with each hit
    const rag = [0, 6, 11, 16, 22][Math.min(damage, 4)];
    const hem = (w, y) => {
      const pts = [];
      for (let i = 0; i <= 6; i++) pts.push({ x: w - (2 * w * i) / 6, y: y - (i % 2 ? rag : 0) });
      return pts;
    };
    g.fillStyle(0x3b1f5e); g.fillPoints([{ x: -20, y: -30 }, { x: 20, y: -30 }, ...hem(54, 48)], true);
    g.fillStyle(0xc1121f); g.fillPoints([{ x: -14, y: -24 }, { x: 14, y: -24 }, ...hem(42, 44)], true);
    g.fillStyle(0x3b1f5e); g.fillTriangle(-22, -30, -6, -30, -32, -56);
    if (damage >= 2) g.fillTriangle(22, -30, 6, -30, 30, -40); // one collar flopped down
    else g.fillTriangle(22, -30, 6, -30, 32, -56);

    // suit and shirt
    g.fillStyle(0x222233); g.fillRoundedRect(-20, -30, 40, 72, 10);
    g.fillStyle(0xffffff); g.fillTriangle(-10, -30, 10, -30, 0, -2);
    // bow tie, crooked after a hit
    const tilt = damage * 0.25, cos = Math.cos(tilt), sin = Math.sin(tilt);
    const r = (x, y) => [x * cos - y * sin, -24 + x * sin + y * cos]; // rotate around the knot
    g.fillStyle(0xff4d6d);
    g.fillTriangle(...r(0, 0), ...r(-12, -7), ...r(-12, 7));
    g.fillTriangle(...r(0, 0), ...r(12, -7), ...r(12, 7));
    g.fillCircle(0, -24, 3);
    g.fillStyle(0x222233); g.fillRect(-14, 40, 10, 10); g.fillRect(4, 40, 10, 10);
    g.fillStyle(INK); g.fillEllipse(-11, 50, 16, 6); g.fillEllipse(11, 50, 16, 6);

    // head
    g.fillStyle(0xd6f0cf); g.fillCircle(0, -56, 24);
    g.fillStyle(0x1b1b2f); g.beginPath(); g.slice(0, -58, 25, Math.PI, Math.PI * 2, false); g.fillPath();
    g.fillTriangle(-7, -59, 7, -59, 0, -48); // pointy hairline
    if (damage >= 2) { // messy hair sticking up
      g.fillTriangle(-18, -74, -8, -79, -20, -90);
      g.fillTriangle(-4, -81, 6, -81, 2, -96);
      g.fillTriangle(10, -78, 19, -73, 22, -89);
    }
    const dizzyEye = (x) => { // a swirly one
      g.fillStyle(0xffffff); g.fillCircle(x, -51, 7);
      g.lineStyle(2, INK); g.strokeCircle(x, -51, 7);
      g.beginPath();
      for (let i = 0; i <= 20; i++) {
        const a = i * 0.6, rr = i * 0.3;
        if (i === 0) g.moveTo(x, -51); else g.lineTo(x + Math.cos(a) * rr, -51 + Math.sin(a) * rr);
      }
      g.strokePath();
    };
    if (damage >= 4) dizzyEye(-9); else Art.eye(g, -9, -51, 7);
    if (damage >= 3) dizzyEye(9); else Art.eye(g, 9, -51, 7);
    g.fillStyle(0xffb3c6); g.fillCircle(-16, -42, 4); g.fillCircle(16, -42, 4);
    Art.wobblyMouth(g, 0, -41, 16, INK, 2.5);
    g.fillStyle(0xffffff);
    g.fillTriangle(-7, -39, -3, -39, -5, -33);                      // fang
    if (damage < 3) g.fillTriangle(3, -39, 7, -39, 5, -33);         // the other fang (lost after 3 hits)

    // smudges
    if (damage >= 1) {
      g.fillStyle(0x555566, 0.45);
      g.fillEllipse(-14, -60, 10, 6); g.fillEllipse(10, 14, 14, 8);
    }
    if (damage >= 3) {
      g.fillStyle(0x555566, 0.45);
      g.fillEllipse(14, -44, 9, 5); g.fillEllipse(-30, 30, 16, 8); g.fillEllipse(32, 10, 12, 7);
    }

    // cartoon bandages (an X on his head, then more)
    const plaster = (x, y, angle) => {
      const p = scene.add.graphics().setPosition(x, y).setAngle(angle);
      p.fillStyle(0xf2c094); p.fillRoundedRect(-13, -4.5, 26, 9, 4);
      p.fillStyle(0xe0a878); p.fillRect(-4, -4.5, 8, 9);
      p.lineStyle(1, 0xc98b5e); p.strokeRoundedRect(-13, -4.5, 26, 9, 4);
      c.add(p);
    };
    if (damage >= 1) { plaster(9, -68, 40); plaster(9, -68, -40); }
    if (damage >= 2) plaster(-6, 12, -25);
    if (damage >= 3) plaster(-13, -40, 15);
    if (damage >= 4) { plaster(8, 28, 35); plaster(-12, -70, -20); }

    if (damage >= 4) Art.dizzyStars(scene, c);
    return c;
  },

  // Stars circling a dizzy boss's head.
  dizzyStars(scene, c) {
    const stars = scene.add.graphics().setPosition(0, -82);
    for (let i = 0; i < 3; i++) {
      const a = (i * Math.PI * 2) / 3;
      stars.fillStyle(0xffd23f);
      stars.fillPoints(Art.starPoints(Math.cos(a) * 24, Math.sin(a) * 8, 7, 3), true);
    }
    c.add(stars);
    c.stars = stars;
    scene.tweens.add({ targets: stars, angle: 360, duration: 1600, repeat: -1 });
  },

  // The final boss: a big patchwork rag doll with button eyes and a top hat.
  // damage = how many times he's been hit (0 to 5). Each hit adds to the last:
  //   1: stuffing at his shoulder    2: hat squashed sideways
  //   3: one button eye hangs loose  4: tummy patch comes open
  //   5: hat gone, dizzy stars
  baronButton(scene, damage = 0) {
    const c = scene.add.container(0, 0);
    const g = scene.add.graphics(); c.add(g);
    const CLOTH = 0xe0b87a, SEAM = 0x8d6238;
    const fluff = (x, y, r) => { // a puff of stuffing
      g.fillStyle(0xd5dde3); g.fillCircle(x, y + 2, r); g.fillCircle(x - r, y + 4, r * 0.75); g.fillCircle(x + r, y + 3, r * 0.75);
      g.fillStyle(0xffffff); g.fillCircle(x, y, r); g.fillCircle(x - r, y + 2, r * 0.7); g.fillCircle(x + r, y + 1, r * 0.7);
    };
    const stitches = (x1, y1, x2, y2, n) => { // little dashes across a line
      g.lineStyle(2, SEAM); g.lineBetween(x1, y1, x2, y2);
      const len = Math.hypot(x2 - x1, y2 - y1), nx = -(y2 - y1) / len * 4, ny = (x2 - x1) / len * 4;
      for (let i = 1; i <= n; i++) {
        const x = x1 + (x2 - x1) * i / (n + 1), y = y1 + (y2 - y1) * i / (n + 1);
        g.lineBetween(x - nx, y - ny, x + nx, y + ny);
      }
    };
    const button = (x, y, r, color) => {
      g.fillStyle(color); g.fillCircle(x, y, r);
      g.lineStyle(2, INK); g.strokeCircle(x, y, r);
      g.fillStyle(INK);
      [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([i, j]) => g.fillCircle(x + i * r * 0.32, y + j * r * 0.32, r * 0.16));
    };

    // stripy legs and big shoes
    [-14, 14].forEach(x => {
      g.fillStyle(0xffffff); g.fillRect(x - 7, 28, 14, 20);
      g.fillStyle(0xe53935); g.fillRect(x - 7, 31, 14, 5); g.fillRect(x - 7, 41, 14, 5);
      g.fillStyle(0x4e342e); g.fillEllipse(x - 4, 50, 26, 10);
    });
    // floppy arms
    g.lineStyle(15, SEAM); g.lineBetween(-28, -16, -48, 8); g.lineBetween(28, -16, 46, 12);
    g.lineStyle(12, CLOTH); g.lineBetween(-28, -16, -48, 8); g.lineBetween(28, -16, 46, 12);
    g.fillStyle(CLOTH); g.fillCircle(-49, 9, 8); g.fillCircle(47, 14, 8);
    // body, with patches
    g.fillStyle(SEAM); g.fillRoundedRect(-34, -32, 68, 68, 18);
    g.fillStyle(CLOTH); g.fillRoundedRect(-32, -30, 64, 64, 16);
    g.fillStyle(0x5c9ded); g.fillRect(-29, -8, 24, 24);
    g.fillStyle(0xf06292); g.fillRect(6, 8, 22, 22);
    if (damage >= 4) {
      fluff(-17, 4, 10);
      g.fillStyle(0x5c9ded); g.fillTriangle(-29, 16, -5, 16, -32, 30); // the flap hangs down
    } else {
      stitches(-29, -8, -5, -8, 3); stitches(-29, 16, -5, 16, 3); stitches(-5, -8, -5, 16, 3);
    }
    stitches(6, 8, 28, 8, 3); stitches(6, 8, 6, 30, 3);
    button(10, -14, 6, 0xffca28);
    if (damage >= 1) fluff(30, -22, 9);

    // head
    g.fillStyle(SEAM); g.fillCircle(0, -52, 28);
    g.fillStyle(CLOTH); g.fillCircle(0, -52, 26);
    g.fillStyle(0xffab91); g.fillCircle(-17, -42, 5); g.fillCircle(17, -42, 5);
    button(-10, -55, 8, 0x29b6f6);
    if (damage >= 3) { // dangling on its thread
      g.lineStyle(2, INK); g.lineBetween(10, -57, 15, -34);
      g.lineBetween(6, -59, 14, -53); g.lineBetween(14, -59, 6, -53);
      button(15, -32, 8, 0x66bb6a);
    } else {
      button(10, -55, 8, 0x66bb6a);
    }
    stitches(-12, -38, 8, -38, 4); // a stitched-up mouth

    // top hat (its own graphics so it can tip over)
    if (damage < 5) {
      const hat = scene.add.graphics().setPosition(0, -74);
      hat.fillStyle(0x4a2c6b); hat.fillRect(-17, -24, 34, 26); hat.fillEllipse(0, 2, 56, 11);
      hat.fillStyle(0xffca28); hat.fillRect(-17, -7, 34, 6);
      if (damage >= 2) hat.setPosition(9, -73).setAngle(24).setScale(1, 0.7);
      c.add(hat);
    } else {
      fluff(0, -78, 9);
      Art.dizzyStars(scene, c);
    }
    return c;
  },

  // =============================================================
  // PLANTS (all face right, toward the creatures)
  // =============================================================

  // The starter plant in every lane. It launches veggies on correct answers.
  // At night it wears a nightcap.
  sproutSlinger(scene, night = false) {
    const c = scene.add.container(0, 0);
    const g = scene.add.graphics(); c.add(g);
    Art.pot(g);
    g.lineStyle(7, 0x3c8d2f); g.lineBetween(0, 24, 0, -8);
    g.fillStyle(0x58b947); g.fillEllipse(-16, 12, 26, 12); g.fillEllipse(16, 6, 26, 12);
    // head
    g.fillStyle(0x6fd35a); g.fillCircle(0, -26, 24);
    g.fillStyle(0x58b947); g.fillEllipse(-6, -52, 10, 18); g.fillEllipse(4, -53, 10, 18);
    // the launcher snout IS its mouth (veggies come out of here)
    g.fillStyle(0x58b947); g.fillRoundedRect(6, -30, 34, 20, 9);
    g.fillStyle(0x3c8d2f); g.fillEllipse(40, -20, 12, 22);
    g.fillStyle(0x1b3d14); g.fillEllipse(41, -20, 7, 15);
    Art.eye(g, -10, -36, 7, 1); Art.eye(g, 5, -38, 7, 1);
    if (night) {
      g.fillStyle(0x5c6bc0); g.fillTriangle(-20, -42, 14, -48, -26, -72);
      g.fillStyle(0xffffff); g.fillCircle(-27, -72, 6);
      for (let i = 0; i < 5; i++) g.fillCircle(-19 + i * 8.5, -42 - i * 1.6, 5); // fluffy brim
    }
    return c;
  },

  // ---------- night mushrooms ----------

  // Stem and feet shared by the mushrooms (they stand in a mossy log, not a pot).
  mushroomStem(g, w, top) {
    g.fillStyle(0x6d4c41); g.fillRoundedRect(-28, 34, 56, 18, 8);
    g.fillStyle(0x8bc34a); g.fillEllipse(0, 35, 54, 9);
    g.fillStyle(0xd7c4a3); g.fillRoundedRect(-w / 2 - 2, top, w + 4, 38 - top, 12);
    g.fillStyle(0xf5e6c8); g.fillRoundedRect(-w / 2, top, w, 36 - top, 11);
  },

  // Small and sniffly: a round speckled cap and a big pink nose.
  sneezyPuff(scene) {
    const c = scene.add.container(0, 0);
    const g = scene.add.graphics(); c.add(g);
    Art.mushroomStem(g, 36, -8);
    g.fillStyle(0x6a1b9a); g.fillEllipse(0, -14, 62, 40);
    g.fillStyle(0xab47bc); g.fillEllipse(0, -16, 57, 35);
    g.fillStyle(0xe1bee7); g.fillCircle(-15, -19, 5); g.fillCircle(3, -27, 4); g.fillCircle(18, -18, 5);
    Art.eye(g, -8, 4, 7, 1); Art.eye(g, 9, 4, 7, 1);
    g.fillStyle(0xff8a80); g.fillCircle(3, 13, 6);              // sniffly nose
    Art.wobblyMouth(g, 1, 24, 14, INK, 2.5);                    // about to sneeze
    return c;
  },

  // A disco-ball cap and red swirly eyes.
  boogieCap(scene) {
    const c = scene.add.container(0, 0);
    const g = scene.add.graphics(); c.add(g);
    Art.mushroomStem(g, 38, -14);
    // half a disco ball, in coloured tiles
    g.fillStyle(0x37474f); g.beginPath(); g.slice(0, -12, 36, Math.PI, Math.PI * 2, false); g.fillPath();
    const tiles = [0xf48fb1, 0x81d4fa, 0xfff176, 0xcfd8dc, 0xb39ddb];
    for (let row = 0; row < 4; row++) {
      const y = -20 - row * 8, half = Math.sqrt(34 * 34 - (y + 10) * (y + 10)) - 3;
      for (let i = 0; i < 6; i++) {
        g.fillStyle(tiles[(i + row * 2) % tiles.length]);
        g.fillRect(-half + (i * 2 * half) / 6, y, (2 * half) / 6 - 1.5, 6.5);
      }
    }
    g.fillStyle(0xffffff); g.fillPoints(Art.starPoints(-14, -36, 8, 2.5, 4), true);
    // swirly eyes in their own graphics, so they can pulse
    const eyes = scene.add.graphics().setPosition(0, 4);
    [-10, 10].forEach(x => {
      eyes.fillStyle(0xffffff); eyes.fillCircle(x, 0, 9);
      eyes.lineStyle(2, INK); eyes.strokeCircle(x, 0, 9);
      eyes.lineStyle(2.5, 0xe53935); eyes.beginPath();
      for (let i = 0; i <= 22; i++) {
        const a = i * 0.6, r = i * 0.34;
        if (i === 0) eyes.moveTo(x, 0); else eyes.lineTo(x + Math.cos(a) * r, Math.sin(a) * r);
      }
      eyes.strokePath();
    });
    c.add(eyes);
    c.eyes = eyes;
    Art.smile(g, 0, 15, 8);
    return c;
  },

  // A lumpy truffle that blows bubbles. Three dots show how full it is.
  bubbleTruffle(scene) {
    const c = scene.add.container(0, 0);
    const g = scene.add.graphics(); c.add(g);
    Art.mushroomStem(g, 30, 10);
    g.fillStyle(0x3e2723);
    [[0, -14, 33], [-20, -22, 17], [19, -26, 17], [-2, -38, 16], [-22, 2, 14], [23, 0, 14]].forEach(([x, y, r]) => g.fillCircle(x, y, r));
    g.fillStyle(0x795548);
    [[0, -14, 30], [-20, -22, 14], [19, -26, 14], [-2, -38, 13], [-22, 2, 11], [23, 0, 11]].forEach(([x, y, r]) => g.fillCircle(x, y, r));
    Art.eye(g, -7, -24, 8, 1); Art.eye(g, 12, -24, 8, 1);
    g.lineStyle(3, 0x4fc3f7); g.strokeCircle(18, -6, 8);  // blowing a bubble
    g.fillStyle(0xb3e5fc, 0.6); g.fillCircle(18, -6, 7);
    const dots = scene.add.graphics();
    c.add(dots);
    c.showCharge = n => {
      dots.clear();
      for (let i = 0; i < PLANT_TYPES.bubbleTruffle.chargesNeeded; i++) {
        dots.fillStyle(i < n ? 0x4fc3f7 : 0x4e342e); dots.fillCircle(-16 + i * 16, 43, 6);
        dots.lineStyle(2, 0xffffff); dots.strokeCircle(-16 + i * 16, 43, 6);
      }
    };
    c.showCharge(0);
    return c;
  },

  // A sleepy crescent moon.
  moon(scene, r, color = 0xfff3b0) {
    const c = scene.add.container(0, 0);
    const g = scene.add.graphics(); c.add(g);
    const pts = [];
    for (let i = 0; i <= 24; i++) { const a = Math.PI * (0.35 + (1.3 * i) / 24); pts.push({ x: Math.cos(a) * r, y: Math.sin(a) * r }); }
    for (let i = 23; i > 0; i--) { const a = (Math.PI * i) / 24; pts.push({ x: r * (0.454 - 0.8 * Math.sin(a)), y: r * 0.891 * Math.cos(a) }); } // back along the inside
    g.fillStyle(color); g.fillPoints(pts, true);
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

  // A cool flower in sunglasses. It makes lots of coins.
  sunnySunflower(scene) {
    const c = scene.add.container(0, 0);
    const g = scene.add.graphics(); c.add(g);
    Art.pot(g);
    g.lineStyle(7, 0x3c8d2f); g.lineBetween(0, 26, 0, 0);
    g.fillStyle(0x58b947); g.fillEllipse(-15, 14, 24, 11); g.fillEllipse(15, 10, 24, 11);
    // two rings of petals
    [[0xf57c00, 29, 9, 0], [0xffc928, 25, 9, Math.PI / 10]].forEach(([color, dist, r, turn]) => {
      g.fillStyle(color);
      for (let i = 0; i < 10; i++) {
        const a = turn + (i * Math.PI) / 5;
        g.fillCircle(Math.cos(a) * dist, -22 + Math.sin(a) * dist, r);
      }
    });
    // face
    g.fillStyle(0x8d5524); g.fillCircle(0, -22, 22);
    g.fillStyle(0xb9783f); g.fillCircle(0, -22, 19);
    // sunglasses
    g.fillStyle(INK); g.fillRoundedRect(-17, -32, 16, 12, 5); g.fillRoundedRect(2, -32, 16, 12, 5); g.fillRect(-4, -30, 8, 3);
    g.fillStyle(0x81d4fa); g.fillRect(-13, -29, 5, 3); g.fillRect(6, -29, 5, 3);
    Art.smile(g, 1, -17, 8);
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

  // Shoots a vine that ties up a creature.
  tangleVine(scene) {
    const c = scene.add.container(0, 0);
    const g = scene.add.graphics(); c.add(g);
    Art.pot(g);
    // twisty stem
    g.lineStyle(7, 0x2e7d32);
    g.beginPath(); g.moveTo(0, 26);
    for (let i = 1; i <= 10; i++) { const t = i / 10; g.lineTo(Math.sin(t * Math.PI * 3) * 9, 26 - t * 46); }
    g.strokePath();
    g.fillStyle(0x66bb6a); g.fillEllipse(-17, 12, 22, 10); g.fillEllipse(17, -2, 22, 10);
    // leafy bud head
    g.fillStyle(0x2e7d32); g.fillCircle(0, -34, 22);
    g.fillStyle(0x66bb6a); g.fillCircle(0, -34, 19);
    g.fillStyle(0x43a047); g.fillEllipse(-14, -54, 12, 20); g.fillEllipse(12, -55, 12, 20);
    // curly tendril reaching toward the creatures
    g.lineStyle(4, 0x2e7d32);
    g.beginPath(); g.arc(32, -26, 9, Math.PI, Math.PI * 2.7, false); g.strokePath();
    g.lineBetween(17, -28, 23, -26);
    Art.eye(g, -7, -38, 6, 1); Art.eye(g, 8, -38, 6, 1);
    Art.smile(g, 1, -30, 7);
    return c;
  },

  // A squat blue-green pumpkin with a loose lid. (Blue-green so nobody mixes
  // it up with the Pumpkin Ghoul.) It flips its lid at creatures.
  flipTop(scene) {
    const c = scene.add.container(0, 0);
    const g = scene.add.graphics(); c.add(g);
    Art.pot(g);
    g.fillStyle(0x2f6f73); g.fillEllipse(0, -2, 76, 56);
    g.fillStyle(0x5fb0a8); g.fillEllipse(-21, -2, 30, 50); g.fillEllipse(21, -2, 30, 50);
    g.fillStyle(0x7cc7bd); g.fillEllipse(0, -2, 34, 53);
    // the open top, orange inside
    g.fillStyle(0xe67e22); g.fillEllipse(0, -24, 46, 13);
    g.fillStyle(0xffb74d); g.fillEllipse(0, -23, 37, 8);
    Art.eye(g, -8, -6, 8, 1); Art.eye(g, 11, -6, 8, 1);
    Art.smile(g, 2, 5, 8);
    const lid = Art.pumpkinLid(scene).setPosition(0, -29);
    c.add(lid);
    c.lid = lid;
    return c;
  },

  // The Flip-Top Pumpkin's lid: blue-green on top, orange underneath.
  pumpkinLid(scene) {
    const g = scene.add.graphics();
    g.fillStyle(0xff9800); g.fillEllipse(0, 5, 50, 14);
    g.fillStyle(0x2f6f73); g.fillEllipse(0, -1, 50, 18);
    g.fillStyle(0x5fb0a8); g.fillEllipse(0, -2, 45, 14);
    g.fillStyle(0x6d4c41); g.fillRoundedRect(-4, -20, 8, 15, 3); g.fillRoundedRect(-1, -21, 13, 6, 3);
    return g;
  },

  // A tough potato that takes ages to munch.
  sturdySpud(scene) {
    const c = scene.add.container(0, 0);
    const g = scene.add.graphics(); c.add(g);
    Art.pot(g);
    g.fillStyle(0x9c6b3f); g.fillEllipse(0, -10, 60, 72);
    g.fillStyle(0xc49a6c); g.fillEllipse(0, -10, 54, 66);
    g.fillStyle(0xa47a4c);
    g.fillCircle(-15, -32, 3); g.fillCircle(14, 0, 3); g.fillCircle(-9, 12, 2.5); g.fillCircle(17, -30, 2);
    Art.eye(g, -10, -18, 7, 1); Art.eye(g, 9, -18, 7, 1);
    // determined eyebrows
    g.lineStyle(3, INK); g.lineBetween(-18, -31, -4, -28); g.lineBetween(3, -28, 17, -31);
    Art.smile(g, 0, -6, 7);
    return c;
  },

  // A pepper so spicy that one bite sends a creature running.
  zingPepper(scene) {
    const c = scene.add.container(0, 0);
    const g = scene.add.graphics(); c.add(g);
    Art.pot(g);
    g.lineStyle(6, 0x3c8d2f); g.lineBetween(0, 26, 0, 8);
    g.fillStyle(0x58b947); g.fillEllipse(-13, 16, 20, 9);
    // pepper body
    g.fillStyle(0xb71c1c); g.fillEllipse(0, -18, 40, 62);
    g.fillStyle(0xe53935); g.fillEllipse(0, -18, 35, 57);
    g.fillStyle(0xffffff, 0.45); g.fillEllipse(-9, -30, 8, 20);
    // green cap and stem
    g.fillStyle(0x388e3c); g.fillEllipse(0, -46, 30, 11); g.fillRoundedRect(-3, -60, 6, 15, 3);
    // little spicy sparkles
    g.fillStyle(0xffb300);
    g.fillTriangle(24, -40, 30, -52, 33, -38); g.fillTriangle(-24, -36, -31, -47, -33, -33);
    Art.eye(g, -7, -24, 6, 1); Art.eye(g, 8, -24, 6, 1);
    Art.smile(g, 1, -14, 7);
    return c;
  },

  // The shovel, for digging up plants.
  shovel(scene) {
    const c = scene.add.container(0, 0);
    const g = scene.add.graphics(); c.add(g);
    g.fillStyle(0x5d4037); g.fillRoundedRect(-16, -58, 32, 11, 5);    // grip
    g.fillStyle(0x8b5a2b); g.fillRoundedRect(-4, -50, 8, 50, 3);      // handle
    const blade = [{ x: -18, y: -4 }, { x: 18, y: -4 }, { x: 18, y: 22 }, { x: 0, y: 46 }, { x: -18, y: 22 }];
    g.fillStyle(0xb0bec5); g.fillPoints(blade, true);
    g.lineStyle(3, 0x78909c); g.strokePoints(blade, true);
    g.fillStyle(0xffffff, 0.5); g.fillRect(-12, 0, 5, 20);
    g.setAngle(20);
    return c;
  },

  // A tiny sprout: a new Sprout Slinger growing back.
  seedling(scene) {
    const g = scene.add.graphics();
    g.fillStyle(0x8a5c34); g.fillEllipse(0, 14, 44, 12);
    g.lineStyle(4, 0x3c8d2f); g.lineBetween(0, 12, 0, -6);
    g.fillStyle(0x6fd35a); g.fillEllipse(-8, -9, 16, 9); g.fillEllipse(8, -11, 16, 9);
    return g;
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
