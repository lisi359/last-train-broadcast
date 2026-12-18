// Pure game engine for Last Train Broadcast: no DOM, seeded RNG, undo snapshots.
// The UI (ui.js) renders state; a headless bot can play whole runs for balance.
"use strict";
function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
class Engine {
  constructor(seed, diff) {
    this.rng = mulberry32(seed || (Math.random() * 1e9) | 0);
    this.diff = DIFFS[diff] ? diff : "normal";
    const d = DIFFS[this.diff];
    this.calm = d.calm; this.maxCalm = d.calm + 2;
    this.station = 0; this.prog = 0; this.turn = 1;
    this.turnsLeft = STOPS[0].turns;
    this.energy = 2; this.shield = 0; this.staticNext = false;
    this.deck = this.shuffle(CARDS.map((_, i) => i));
    this.discard = []; this.hand = [];
    this.over = false; this.won = false; this.loseReason = "";
    this.played = 0; this.casts = 0; this.soothes = 0;
    this.chain = 0; this.lastFace = null; this.resonances = 0;
    this.sootheThisTurn = 0; this.score = 0;
    this.blessings = []; this.awaitingBlessing = false;
    this.history = []; this.events = [];
    this.draw(5);
  }
  shuffle(a) {
    for (let i = a.length - 1; i > 0; i--) {
      const j = (this.rng() * (i + 1)) | 0;
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }
  need() { return Math.round(STOPS[this.station].need * DIFFS[this.diff].needMul); }
  intent() {
    const list = STOPS[this.station].intents;
    const idx = Math.min(list.length - 1, STOPS[this.station].turns - this.turnsLeft);
    const [kind, x] = list[idx];
    return { kind, x, countered: this.sootheThisTurn >= 9 };
  }
  has(id) { return this.blessings.includes(id); }
  draw(n) {
    for (let k = 0; k < n; k++) {
      if (!this.deck.length) { this.deck = this.shuffle(this.discard); this.discard = []; }
      if (this.deck.length && this.hand.length < 8) this.hand.push(this.deck.pop());
    }
  }
  snapshot() {
    const { rng, history, events, ...rest } = this;
    return JSON.stringify(rest);
  }
  restore(snap) {
    const keepRng = this.rng;
    Object.assign(this, JSON.parse(snap));
    this.rng = keepRng; this.events = [];
  }
  sootheValue(c) { return c.soothe + (this.has("voice") ? 1 : 0); }
  castValue(c) { return Math.max(0, c.energy - (this.staticNext ? 1 : 0)); }
  canSoothe(i) { return !this.over && !this.awaitingBlessing && this.energy >= CARDS[this.hand[i]].cost; }
  play(i, side) {
    if (this.over || this.awaitingBlessing || i < 0 || i >= this.hand.length) return false;
    const c = CARDS[this.hand[i]];
    if (side === "soothe" && this.energy < c.cost) return false;
    this.history.push(this.snapshot());
    if (this.history.length > 40) this.history.shift();
    this.events = [];
    // Resonance: alternating faces builds a chain; every 3rd link resonates.
    if (this.lastFace && this.lastFace !== side) this.chain++;
    else this.chain = 1;
    this.lastFace = side;
    if (side === "soothe") {
      this.energy -= c.cost;
      const v = this.sootheValue(c);
      this.prog += v; this.sootheThisTurn += v; this.soothes++;
      this.score += v * 10;
      if (c.calm) this.calm = Math.min(this.maxCalm, this.calm + c.calm);
      if (c.shield) this.shield += c.shield;
      if (c.draw) this.draw(c.draw);
      this.events.push({ type: "soothe", card: c, value: v });
    } else {
      const v = this.castValue(c);
      this.energy += v; this.casts++; this.score += v * 2;
      this.events.push({ type: "cast", card: c, value: v });
    }
    this.discard.push(this.hand.splice(i, 1)[0]);
    this.played++;
    if (this.chain >= 3) {
      this.chain = 0; this.resonances++;
      this.prog += 3; this.sootheThisTurn += 3; this.score += 50;
      this.events.push({ type: "resonance", value: 3 });
    }
    if (this.prog >= this.need()) this.stationCleared();
    return true;
  }
  undo() {
    if (!this.history.length || this.over) return false;
    this.restore(this.history.pop());
    this.events = [{ type: "undo" }];
    return true;
  }
  stationCleared() {
    this.score += 200 + this.turnsLeft * 40;
    this.events.push({ type: "station", station: this.station });
    if (this.station === 2) return this.finish(true);
    this.awaitingBlessing = true;
  }
  pickBlessing(id) {
    if (!this.awaitingBlessing) return false;
    this.blessings.push(id);
    if (id === "seat") this.calm = Math.min(this.maxCalm, this.calm + 4);
    this.awaitingBlessing = false;
    this.station++; this.prog = 0;
    this.turnsLeft = STOPS[this.station].turns;
    this.calm = Math.min(this.maxCalm, this.calm + 2);
    this.shield = this.has("seat") ? 2 : 0;
    this.staticNext = false; this.sootheThisTurn = 0;
    this.chain = 0; this.lastFace = null; this.history = [];
    this.discard.push(...this.hand); this.hand = [];
    this.energy = 2 + (this.has("lamp") ? 1 : 0);
    this.draw(5);
    this.events = [{ type: "blessing", id }];
    return true;
  }
  endTurn() {
    if (this.over || this.awaitingBlessing) return false;
    this.history = [];
    const it = this.intent();
    let dmg = it.countered ? Math.max(0, it.x - 1) : it.x;
    const blocked = Math.min(this.shield, dmg);
    this.shield = 0; dmg -= blocked;
    this.calm -= dmg;
    this.events = [{ type: "intent", intent: it, dmg, blocked }];
    const wasStatic = this.staticNext;
    this.staticNext = it.kind === "static" && !it.countered;
    if (it.kind === "gloom" && !it.countered && this.hand.length) {
      const i = (this.rng() * this.hand.length) | 0;
      this.discard.push(this.hand.splice(i, 1)[0]);
      this.events.push({ type: "discard" });
    }
    this.turnsLeft--; this.turn++;
    if (this.calm <= 0) return this.finish(false, "calm");
    if (this.turnsLeft <= 0) return this.finish(false, "missed");
    this.discard.push(...this.hand); this.hand = [];
    this.energy = 2 + (this.has("lamp") ? 1 : 0);
    this.sootheThisTurn = 0; this.chain = 0; this.lastFace = null;
    this.draw(5);
    if (wasStatic) this.events.push({ type: "staticEnds" });
    return true;
  }
  finish(won, reason) {
    this.over = true; this.won = won; this.loseReason = reason || "";
    if (won) this.score += this.calm * 25;
    this.score = Math.round(this.score * DIFFS[this.diff].scoreMul);
    this.events.push({ type: won ? "win" : "lose" });
    return true;
  }
  stars() {
    if (!this.won) return 0;
    return this.calm >= 10 ? 3 : this.calm >= 5 ? 2 : 1;
  }
}
// Greedy bot used only for balance simulation (never shipped in the UI path).
function botPlay(seed, diff) {
  const g = new Engine(seed, diff);
  let guard = 0;
  while (!g.over && guard++ < 500) {
    if (g.awaitingBlessing) { g.pickBlessing(BLESSINGS[(seed + g.station) % 3].id); continue; }
    // Alternate faces to build resonance: cast first if it unlocks a soothe.
    let acted = true;
    while (acted && !g.over && !g.awaitingBlessing) {
      acted = false;
      const sootheIdx = g.hand
        .map((ci, i) => [g.sootheValue(CARDS[ci]) / CARDS[ci].cost, i])
        .filter(([, i]) => g.canSoothe(i))
        .sort((a, b) => b[0] - a[0])[0];
      const castIdx = g.hand
        .map((ci, i) => [g.castValue(CARDS[ci]), i])
        .sort((a, b) => b[0] - a[0])[0];
      const wantCast = g.lastFace !== "cast" && castIdx && g.hand.length > 1 &&
        (!sootheIdx || g.chain === 2 || g.energy < 2);
      if (wantCast && g.play(castIdx[1], "cast")) acted = true;
      else if (sootheIdx && g.play(sootheIdx[1], "soothe")) acted = true;
      else if (castIdx && g.hand.length && g.play(castIdx[1], "cast")) acted = true;
    }
    if (!g.over && !g.awaitingBlessing) g.endTurn();
  }
  return g;
}
if (typeof module !== "undefined") module.exports = { Engine, botPlay, mulberry32 };
