// =============================================================
// TitleScene.js - The start screen with the big Play button.
// =============================================================

class TitleScene extends Phaser.Scene {
  constructor() { super('Title'); }

  create() {
    // Testing shortcut: open index.html?start=game to skip this screen
    // (add &round=3 to start at round 3, &mode=night for night).
    const params = new URLSearchParams(window.location.search);
    if (params.get('start') === 'game') {
      this.scene.start('Game', { round: (parseInt(params.get('round'), 10) || 1) - 1, mode: params.get('mode') });
      return;
    }

    // Day or night? The whole screen changes to match.
    const mode = Mode.get(), night = mode === 'night';
    drawMeadow(this, night);
    [['day', 'Day', 530, 0xffa726], ['night', 'Night', 750, 0x5c6bc0]].forEach(([m, label, x, color]) => {
      const on = m === mode;
      const b = makeButton(this, x, -45, label, () => { Mode.set(m); this.scene.restart(); }, { w: 205, h: 84, color: on ? color : 0x90a4ae, size: 42 });
      if (!on) b.setAlpha(0.75);
      else { // gold ring around the picked one
        const ring = this.add.graphics();
        ring.lineStyle(6, 0xffeb3b); ring.strokeRoundedRect(-107, -47, 214, 94, 32);
        b.add(ring);
      }
    });

    // a smiling sun that slowly spins
    const sun = (night ? Art.moon(this, 55) : Art.sunCoin(this, 55)).setPosition(1150, night ? 0 : 100);
    if (!night) this.tweens.add({ targets: sun, angle: 360, duration: 20000, repeat: -1 });

    const title = this.add.text(GAME_WIDTH / 2, 170, 'Garden Guardians', {
      fontFamily: FONT, fontSize: '104px', fontStyle: 'bold', color: '#ffffff', stroke: '#2e7d32', strokeThickness: 16,
    }).setOrigin(0.5);
    this.tweens.add({ targets: title, y: 160, duration: 1200, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });

    this.add.text(GAME_WIDTH / 2, 275, 'Answer math problems to protect the garden!', {
      fontFamily: FONT, fontSize: '36px', fontStyle: 'bold', color: '#1b5e20', stroke: '#ffffff', strokeThickness: 6,
    }).setOrigin(0.5);

    // Our heroes on the left...
    const plants = night ? [
      Art.sproutSlinger(this, true).setPosition(170, 540).setScale(2),
      Art.sneezyPuff(this).setPosition(320, 560).setScale(1.6),
      Art.boogieCap(this).setPosition(450, 570).setScale(1.5),
    ] : [
      Art.sproutSlinger(this).setPosition(170, 540).setScale(2),
      Art.tickleTulip(this).setPosition(320, 560).setScale(1.6),
      Art.coinCabbage(this).setPosition(450, 570).setScale(1.5),
    ];
    plants.forEach((p, i) => this.tweens.add({ targets: p, scaleY: p.scaleY * 1.06, duration: 800 + i * 150, yoyo: true, repeat: -1 }));

    // ...and the silly visitors on the right.
    const bones = Art.bonejangles(this).setPosition(860, 560).setScale(1.6);
    this.tweens.add({ targets: bones, angle: { from: -5, to: 5 }, duration: 300, yoyo: true, repeat: -1 });
    const boo = Art.booBuddy(this).setPosition(1020, 500).setScale(1.4);
    this.tweens.add({ targets: boo, y: 480, duration: 800, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
    const pump = Art.pumpkin(this).setPosition(1170, 570).setScale(1.5);
    this.tweens.add({ targets: pump, y: 550, duration: 300, yoyo: true, repeat: -1, ease: 'Quad.easeOut' });

    // Stopped partway through a game? The big button carries on from there.
    const saved = Progress.load(mode);
    const start = data => { Sound.init(); this.scene.start('Game', data); };
    const play = saved
      ? makeButton(this, GAME_WIDTH / 2, 400, 'Keep going!', () => start(saved), { w: 340, h: 120, color: 0xff8c1a, size: 50, sub: `Round ${saved.round + 1}` })
      : makeButton(this, GAME_WIDTH / 2, 420, 'Play!', () => start({ round: 0, mode }), { w: 340, h: 120, color: 0xff8c1a, size: 68 });
    if (saved) makeButton(this, 655, 520, 'New game', () => start({ round: 0, mode }), { w: 280, h: 84, color: 0x43a047, size: 38 });
    this.tweens.add({ targets: play, scale: 1.06, duration: 600, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });

    makeButton(this, 655, saved ? 620 : 570, 'High Scores', () => this.scene.start('Scores'), { w: 280, h: 84, color: 0x7e57c2, size: 38 });
  }
}
