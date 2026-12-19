// =============================================================
// TitleScene.js - The start screen with the big Play button.
// =============================================================

class TitleScene extends Phaser.Scene {
  constructor() { super('Title'); }

  create() {
    // Testing shortcut: open index.html?start=game to skip this screen
    // (add &round=3 to start at round 3).
    const params = new URLSearchParams(window.location.search);
    if (params.get('start') === 'game') {
      this.scene.start('Game', { round: (parseInt(params.get('round'), 10) || 1) - 1 });
      return;
    }

    drawMeadow(this);

    // a smiling sun that slowly spins
    const sun = Art.sunCoin(this, 55).setPosition(1150, 100);
    this.tweens.add({ targets: sun, angle: 360, duration: 20000, repeat: -1 });

    const title = this.add.text(GAME_WIDTH / 2, 170, 'Garden Guardians', {
      fontFamily: FONT, fontSize: '104px', fontStyle: 'bold', color: '#ffffff', stroke: '#2e7d32', strokeThickness: 16,
    }).setOrigin(0.5);
    this.tweens.add({ targets: title, y: 160, duration: 1200, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });

    this.add.text(GAME_WIDTH / 2, 275, 'Answer math problems to protect the garden!', {
      fontFamily: FONT, fontSize: '36px', fontStyle: 'bold', color: '#1b5e20', stroke: '#ffffff', strokeThickness: 6,
    }).setOrigin(0.5);

    // Our heroes on the left...
    const plants = [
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
    const saved = Progress.load();
    const start = data => { Sound.init(); this.scene.start('Game', data); };
    const play = saved
      ? makeButton(this, GAME_WIDTH / 2, 400, 'Keep going!', () => start(saved), { w: 340, h: 120, color: 0xff8c1a, size: 50, sub: `Round ${saved.round + 1}` })
      : makeButton(this, GAME_WIDTH / 2, 420, 'Play!', () => start({ round: 0 }), { w: 340, h: 120, color: 0xff8c1a, size: 68 });
    if (saved) makeButton(this, 655, 520, 'New game', () => start({ round: 0 }), { w: 280, h: 84, color: 0x43a047, size: 38 });
    this.tweens.add({ targets: play, scale: 1.06, duration: 600, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });

    makeButton(this, 655, saved ? 620 : 570, 'High Scores', () => this.scene.start('Scores'), { w: 280, h: 84, color: 0x7e57c2, size: 38 });
  }
}
