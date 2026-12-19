// =============================================================
// storage.js - Remembers things between games, in this browser:
//   Scores    - the high score list
//   Progress  - the round to keep going from (day and night each have one)
//   Mode      - day or night, whichever was picked last
//   MathLog   - which math problems get missed the most
// It stays on this device (nothing is sent anywhere). Another tablet
// or browser has its own list.
// =============================================================

const Store = {
  memory: {}, // used if the browser won't let us save (private mode)

  load(key, fallback) {
    try {
      const value = JSON.parse(window.localStorage.getItem('gardenGuardians.' + key));
      if (value && typeof value === 'object') return value;
    } catch (e) { /* can't read it: use the backup below */ }
    return this.memory[key] || fallback;
  },

  save(key, value) {
    this.memory[key] = value;
    try { window.localStorage.setItem('gardenGuardians.' + key, JSON.stringify(value)); } catch (e) { /* keep playing */ }
  },
};

const Scores = {
  // Best games first: { id, name, score, round, won, mode, date }
  list() {
    const list = Store.load('scores', []);
    return Array.isArray(list) ? list : [];
  },

  best() { const list = this.list(); return list.length ? list[0].score : 0; },

  find(id) { return this.list().find(e => e.id === id); },

  // Put a name on a saved game, and remember it for next time.
  setName(id, name) {
    const list = this.list();
    const entry = list.find(e => e.id === id);
    if (entry) entry.name = name;
    Store.save('scores', list);
    Store.save('lastName', { name });
  },

  lastName() { return Store.load('lastName', {}).name || ''; },

  // Save a game. A game that is lost and tried again keeps the same id, so it
  // only takes one place on the list (its best score).
  // Returns true if this is the new number 1.
  add(entry) {
    if (!entry.score) return false;
    const list = this.list();
    const old = list.find(e => e.id === entry.id);
    const others = list.filter(e => e.id !== entry.id);
    const isBest = others.every(e => entry.score > e.score);
    const name = (old && old.name) || '';
    others.push(old && old.score > entry.score ? old : Object.assign({ date: Date.now(), name }, entry));
    others.sort((a, b) => b.score - a.score);
    Store.save('scores', others.slice(0, SCORING.keepTop));
    return isBest;
  },
};

const Mode = {
  get() { return Store.load('mode', {}).mode === 'night' ? 'night' : 'day'; },
  set(mode) { Store.save('mode', { mode }); },
};

const Progress = {
  key(mode) { return mode === 'night' ? 'progressNight' : 'progress'; },

  // What he had when the latest round began, or null. The first round isn't
  // saved, so tapping "New game" by mistake doesn't lose his place right away.
  load(mode) {
    const p = Store.load(this.key(mode), {});
    if (!(p.round > 0 && p.round < ROUNDS.length)) return null;
    const plants = (Array.isArray(p.plants) ? p.plants : []).filter(x => PLANT_TYPES[x.key] && !!PLANT_TYPES[x.key].night === (mode === 'night'));
    return Object.assign({}, p, { plants, mode });
  },
  save(roundStart) { if (roundStart.round > 0) Store.save(this.key(roundStart.mode), roundStart); },
  clear(mode) { Store.save(this.key(mode), {}); },
};

const MathLog = {
  // { "8 + 7": { asked: 5, missed: 2, wrong: { "14": 2 } }, ... }
  //   asked  = how many times he answered it (its first try counts)
  //   missed = how many of those first tries were wrong
  //   wrong  = every wrong number tapped, and how often
  all() { return Store.load('mathLog', {}); },

  // Call this for every answer.
  record(problem, tapped) {
    const log = this.all();
    const entry = log[problem.key] || (log[problem.key] = { asked: 0, missed: 0, wrong: {} });
    const right = tapped === problem.answer;
    if (!problem.tried) {
      entry.asked++;
      if (!right) entry.missed++;
    }
    if (!right) entry.wrong[tapped] = (entry.wrong[tapped] || 0) + 1;
    Store.save('mathLog', log);
  },

  // The problems missed most often, worst first.
  mostMissed(count) {
    return Object.entries(this.all())
      .map(([key, e]) => ({ key, asked: e.asked, missed: e.missed }))
      .filter(e => e.missed > 0)
      .sort((a, b) => b.missed - a.missed || b.missed / b.asked - a.missed / a.asked)
      .slice(0, count);
  },
};
