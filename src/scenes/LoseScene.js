// =============================================================
// LoseScene.js - A creature got all the way through the garden.
// Kind words, no shaming: "Try again" replays the same round with
// the plants and coins you had when that round started.
// =============================================================

class LoseScene extends Phaser.Scene {
  constructor() { super('Lose'); }

  create(data) {
    data = data || {};
    drawMeadow(this);
    const round = (data.round || 0) + 1;

    this.add.text(GAME_WIDTH / 2, 110, 'Oh no!', {
      fontFamily: FONT, fontSize: '110px', fontStyle: 'bold', color: '#ffffff', stroke: '#6a1b9a', strokeThickness: 16,
    }).setOrigin(0.5);
    this.add.text(GAME_WIDTH / 2, 210, 'The creatures got into the garden!', {
      fontFamily: FONT, fontSize: '48px', fontStyle: 'bold', color: '#1b5e20', stroke: '#ffffff', strokeThickness: 8,
    }).setOrigin(0.5);
    this.add.text(GAME_WIDTH / 2, 290, `Let's try Round ${round} again. You can do it!`, {
      fontFamily: FONT, fontSize: '36px', fontStyle: 'bold', color: '#3e2723',
    }).setOrigin(0.5);

    // the creatures do a silly victory dance...
    const dancers = [
      Art.bonejangles(this).setPosition(900, 620).setScale(1.5),
      Art.pumpkin(this).setPosition(1050, 630).setScale(1.4),
      Art.booBuddy(this).setPosition(1180, 590).setScale(1.3),
    ];
    dancers.forEach((d, i) => this.tweens.add({
      targets: d, y: d.y - 25, angle: { from: -10, to: 10 }, duration: 300 + i * 60, yoyo: true, repeat: -1, ease: 'Sine.easeInOut',
    }));
    // ...while a Sprout Slinger gets ready for next time
    const hero = Art.sproutSlinger(this).setPosition(170, 560).setScale(2);
    this.tweens.add({ targets: hero, scaleY: 2.12, duration: 700, yoyo: true, repeat: -1 });

    makeButton(this, GAME_WIDTH / 2 - 150, 430, 'Try again', () => this.scene.start('Game', {
      round: data.round || 0, coins: data.coins, plants: data.plants,
    }), { w: 320, h: 110, color: 0xff8c1a, size: 52 });
    makeButton(this, GAME_WIDTH / 2 + 150, 430, 'Home', () => this.scene.start('Title'),
      { w: 220, h: 110, color: 0x29b6f6, size: 48 });
  }
}
