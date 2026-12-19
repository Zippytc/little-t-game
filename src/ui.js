// =============================================================
// ui.js - Small helpers shared by all scenes.
// =============================================================

// Text that floats up and fades away ("+10", "Great job!", "POOF!").
function floatText(scene, x, y, text, opts = {}) {
  const { size = 28, color = '#ffffff', rise = 50, hold = 600 } = opts;
  const t = scene.add.text(x, y, text, {
    fontFamily: FONT, fontSize: size + 'px', fontStyle: 'bold',
    color, stroke: '#3a2a1a', strokeThickness: 6, align: 'center',
  }).setOrigin(0.5).setDepth(3000);
  // keep it on screen
  t.x = Phaser.Math.Clamp(t.x, t.width / 2 + 10, GAME_WIDTH - t.width / 2 - 10);
  scene.tweens.add({
    targets: t, y: y - rise, alpha: 0, delay: hold, duration: 900,
    onComplete: () => t.destroy(),
  });
  return t;
}

// A big, rounded, tappable button. Returns its container.
function makeButton(scene, x, y, label, onTap, opts = {}) {
  const { w = 300, h = 100, color = 0x4caf50, size = 48, sub = '' } = opts; // sub = small second line
  const c = scene.add.container(x, y).setDepth(1000);
  const g = scene.add.graphics();
  g.fillStyle(0x000000, 0.2); g.fillRoundedRect(-w / 2, -h / 2 + 7, w, h, 28);  // shadow
  g.fillStyle(color); g.fillRoundedRect(-w / 2, -h / 2, w, h, 28);
  g.fillStyle(0xffffff, 0.25); g.fillRoundedRect(-w / 2 + 10, -h / 2 + 7, w - 20, h * 0.35, 18); // shine
  const t = scene.add.text(0, sub ? -18 : 0, label, {
    fontFamily: FONT, fontSize: size + 'px', fontStyle: 'bold',
    color: '#ffffff', stroke: 'rgba(0,0,0,0.3)', strokeThickness: 6,
  }).setOrigin(0.5);
  const zone = scene.add.zone(0, 0, w, h).setInteractive({ useHandCursor: true });
  c.add([g, t, zone]);
  if (sub) {
    c.add(scene.add.text(0, 32, sub, {
      fontFamily: FONT, fontSize: '30px', fontStyle: 'bold', color: '#ffffff', stroke: 'rgba(0,0,0,0.3)', strokeThickness: 5,
    }).setOrigin(0.5));
  }
  zone.on('pointerdown', () => {
    Sound.tap();
    scene.tweens.add({ targets: c, scale: 0.9, duration: 80, yoyo: true, onComplete: onTap });
  });
  return c;
}

// Turns a daytime picture into night: dark blue over everything from top to
// bottom, stars in the sky (the first skyH pixels), and a few fireflies.
function nightShade(scene, top, skyH, bottom) {
  const g = scene.add.graphics();
  g.fillStyle(0x0d1440, 0.82); g.fillRect(0, top, GAME_WIDTH, skyH);
  g.fillStyle(0x10205a, 0.55); g.fillRect(0, top + skyH, GAME_WIDTH, bottom - top - skyH);
  for (let i = 0; i < 40; i++) {
    g.fillStyle(0xffffff, Phaser.Math.FloatBetween(0.4, 1));
    g.fillCircle(Phaser.Math.Between(0, GAME_WIDTH), Phaser.Math.Between(top + 5, top + skyH - 10), Phaser.Math.FloatBetween(1, 2.5));
  }
  for (let i = 0; i < 8; i++) {
    const f = scene.add.circle(Phaser.Math.Between(450, GAME_WIDTH - 30), Phaser.Math.Between(top + skyH + 20, bottom - 20), 4, 0xfff59d);
    scene.tweens.add({ targets: f, x: f.x + Phaser.Math.Between(-80, 80), y: f.y + Phaser.Math.Between(-40, 40), duration: Phaser.Math.Between(2500, 4500), yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
    scene.tweens.add({ targets: f, alpha: 0.1, duration: Phaser.Math.Between(600, 1200), yoyo: true, repeat: -1 });
  }
}

// Sky and lawn used behind the title and win screens.
// Those screens are laid out 720 tall; this centres them on the taller game
// screen by moving the camera, and stretches the sky and lawn to fill it.
// night = true makes it a starry night.
function drawMeadow(scene, night = false) {
  const pad = (GAME_HEIGHT - 720) / 2;
  scene.cameras.main.setScroll(0, -pad);
  const g = scene.add.graphics();
  g.fillGradientStyle(0x7ccbff, 0x7ccbff, 0xd6f5ff, 0xd6f5ff, 1);
  g.fillRect(0, -pad, GAME_WIDTH, 480 + pad);
  g.fillStyle(0x8bd15f); g.fillRect(0, 480, GAME_WIDTH, 240 + pad);
  g.fillStyle(0x7cc653);
  for (let x = 0; x < GAME_WIDTH; x += 160) g.fillRect(x, 480, 80, 240 + pad);
  // fluffy clouds
  g.fillStyle(0xffffff, 0.9);
  [[180, 90], [620, 60], [980, 120]].forEach(([x, y]) => {
    g.fillCircle(x, y, 30); g.fillCircle(x + 35, y - 12, 36); g.fillCircle(x + 75, y, 28);
  });
  if (night) nightShade(scene, -pad, 480 + pad, GAME_HEIGHT - pad);
  return g;
}
