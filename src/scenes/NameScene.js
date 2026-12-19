// =============================================================
// NameScene.js - Type a name for the high score list.
// Opens on top of another screen (see askName below), with big letter
// buttons for tablets. A real keyboard works too.
// =============================================================

const NAME_MAX = 10; // longest name, in letters

// Open the name screen on top of `scene`. id = which saved game to name.
// onDone(name) runs afterwards (name is null if it was skipped).
function askName(scene, id, onDone) {
  scene.scene.pause();
  scene.scene.launch('Name', { from: scene.scene.key, id, onDone });
}

class NameScene extends Phaser.Scene {
  constructor() { super('Name'); }

  create(data) {
    this.opened = data;
    const entry = Scores.find(data.id);
    this.name = (entry && entry.name) || Scores.lastName(); // start with the last name used

    this.add.rectangle(GAME_WIDTH / 2, GAME_HEIGHT / 2, GAME_WIDTH, GAME_HEIGHT, 0x1b3d14, 0.6);
    const g = this.add.graphics();
    g.fillStyle(0xfff8e7); g.fillRoundedRect(60, 110, 1160, 740, 40);
    g.lineStyle(8, 0x8bc34a); g.strokeRoundedRect(60, 110, 1160, 740, 40);
    g.fillStyle(0xffffff); g.fillRoundedRect(340, 235, 600, 100, 24);
    g.lineStyle(5, 0x7e57c2); g.strokeRoundedRect(340, 235, 600, 100, 24);

    this.add.text(GAME_WIDTH / 2, 175, "What's your name?", {
      fontFamily: FONT, fontSize: '56px', fontStyle: 'bold', color: '#2e7d32',
    }).setOrigin(0.5);
    this.nameText = this.add.text(GAME_WIDTH / 2, 285, '', {
      fontFamily: FONT, fontSize: '60px', fontStyle: 'bold', color: '#7e57c2',
    }).setOrigin(0.5);
    this.showName();

    // letters in ABC order, with Erase at the end
    const colors = [0xff6b6b, 0xff9f43, 0x1dd1a1, 0x2ec4f1, 0x7e57c2];
    const keys = [...'ABCDEFGHIJKLMNOPQRSTUVWXYZ', 'Erase'];
    keys.forEach((key, i) => {
      const x = 160 + (i % 9) * 120, y = 415 + Math.floor(i / 9) * 106;
      this.letterButton(x, y, key, key === 'Erase' ? 0x8d6e63 : colors[i % colors.length]);
    });

    makeButton(this, 500, 770, 'Save', () => this.close(this.name), { w: 300, h: 100, color: 0x43a047, size: 48 });
    makeButton(this, 800, 770, 'Skip', () => this.close(null), { w: 220, h: 100, color: 0x90a4ae, size: 44 });

    this.input.keyboard.on('keydown', e => {
      if (e.key === 'Enter') this.close(this.name);
      else if (e.key === 'Escape') this.close(null);
      else if (e.key === 'Backspace') this.type('Erase');
      else if (/^[a-z]$/i.test(e.key)) this.type(e.key);
    });
  }

  letterButton(x, y, key, color) {
    const c = this.add.container(x, y);
    const g = this.add.graphics();
    g.fillStyle(0x000000, 0.18); g.fillRoundedRect(-53, -40, 106, 92, 20);
    g.fillStyle(color); g.fillRoundedRect(-53, -46, 106, 92, 20);
    const t = this.add.text(0, 0, key, {
      fontFamily: FONT, fontSize: key === 'Erase' ? '32px' : '52px', fontStyle: 'bold', color: '#ffffff',
    }).setOrigin(0.5);
    const zone = this.add.zone(0, 0, 112, 98).setInteractive({ useHandCursor: true });
    c.add([g, t, zone]);
    zone.on('pointerdown', () => { // types right away, so quick taps all count
      this.tweens.add({ targets: c, scale: { from: 0.88, to: 1 }, duration: 120 });
      this.type(key);
    });
  }

  type(key) {
    Sound.tap();
    if (key === 'Erase') this.name = this.name.slice(0, -1);
    else if (this.name.length < NAME_MAX) this.name += key;
    this.name = this.name.charAt(0).toUpperCase() + this.name.slice(1).toLowerCase(); // "Leo"
    this.showName();
  }

  showName() { this.nameText.setText(this.name || '...'); }

  close(name) {
    const { from, id, onDone } = this.opened;
    if (name) Scores.setName(id, name);
    this.scene.stop();
    this.scene.resume(from);
    if (onDone) onDone(name || null);
  }
}
