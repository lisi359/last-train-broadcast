// Synthesised sound for Last Train Broadcast: WebAudio only, no audio files.
// A soft train hum under broadcast chimes, soothe pads and the station bell.
"use strict";
const Sound = {
  ctx: null, muted: false, hum: null,
  ensure() {
    if (this.ctx) { if (this.ctx.state === "suspended") this.ctx.resume(); return; }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    this.ctx = new AC();
    this.master = this.ctx.createGain();
    this.master.gain.value = 0.5;
    this.master.connect(this.ctx.destination);
    this.startHum();
  },
  startHum() {
    const ctx = this.ctx;
    const osc = ctx.createOscillator(), gain = ctx.createGain();
    osc.type = "triangle"; osc.frequency.value = 58;
    gain.gain.value = 0.012;
    const lfo = ctx.createOscillator(), lfoGain = ctx.createGain();
    lfo.frequency.value = 0.9; lfoGain.gain.value = 0.006;
    lfo.connect(lfoGain); lfoGain.connect(gain.gain);
    osc.connect(gain); gain.connect(this.master);
    osc.start(); lfo.start();
    this.hum = { osc, gain };
  },
  tone(freq, dur, type, vol, delay) {
    if (!this.ctx || this.muted) return;
    const t = this.ctx.currentTime + (delay || 0);
    const osc = this.ctx.createOscillator(), gain = this.ctx.createGain();
    osc.type = type || "sine"; osc.frequency.setValueAtTime(freq, t);
    gain.gain.setValueAtTime(0, t);
    gain.gain.linearRampToValueAtTime(vol || 0.12, t + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    osc.connect(gain); gain.connect(this.master);
    osc.start(t); osc.stop(t + dur + 0.05);
  },
  cast() { this.tone(880, 0.35, "sine", 0.08); this.tone(1318, 0.3, "sine", 0.05, 0.07); },
  soothe() { this.tone(523, 0.5, "triangle", 0.1); this.tone(659, 0.5, "triangle", 0.07, 0.09); },
  resonance() { [784, 988, 1175].forEach((f, i) => this.tone(f, 0.45, "sine", 0.09, i * 0.08)); },
  bell() { this.tone(1568, 0.7, "sine", 0.1); this.tone(1568, 0.7, "sine", 0.08, 0.35); },
  hurt() { this.tone(196, 0.4, "sawtooth", 0.05); },
  win() { [523, 659, 784, 1047, 1319].forEach((f, i) => this.tone(f, 0.7, "triangle", 0.1, i * 0.13)); },
  lose() { [392, 330, 262].forEach((f, i) => this.tone(f, 0.7, "triangle", 0.09, i * 0.18)); },
  toggleMute() {
    this.muted = !this.muted;
    if (this.master) this.master.gain.value = this.muted ? 0 : 0.5;
    return this.muted;
  },
};
