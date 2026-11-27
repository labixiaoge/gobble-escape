// Gobble Escape — all sound is synthesized with WebAudio: no audio files,
// no network, just a few oscillators shaped into gobbles, thuds and jingles.
// Created lazily on the first user gesture so browsers allow it.
export class Sound {
  constructor() {
    this.ctx = null;
    this.muted = false;
  }

  ensure() {
    if (!this.ctx) {
      try {
        const AC = window.AudioContext || window.webkitAudioContext;
        this.ctx = new AC();
      } catch {
        this.ctx = null;
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') this.ctx.resume();
    return this.ctx;
  }

  toggleMute() {
    this.muted = !this.muted;
    return this.muted;
  }

  _tone(freq, dur, type, vol, when = 0, slideTo = null) {
    if (this.muted) return;
    const ctx = this.ensure();
    if (!ctx) return;
    const t0 = ctx.currentTime + when;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
    gain.gain.setValueAtTime(vol, t0);
    gain.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
    osc.connect(gain).connect(ctx.destination);
    osc.start(t0);
    osc.stop(t0 + dur + 0.02);
  }

  // The turkey's gobble: three quick low clucks.
  gobble() {
    this._tone(220, 0.09, 'square', 0.12, 0, 160);
    this._tone(190, 0.09, 'square', 0.12, 0.1, 140);
    this._tone(240, 0.12, 'square', 0.12, 0.2, 170);
  }

  jump() { this._tone(300, 0.16, 'sine', 0.14, 0, 620); }
  doubleJump() { this._tone(420, 0.14, 'sine', 0.12, 0, 760); }
  corn() { this._tone(880, 0.1, 'sine', 0.14); this._tone(1320, 0.14, 'sine', 0.1, 0.07); }
  feather() {
    this._tone(660, 0.1, 'triangle', 0.14);
    this._tone(880, 0.1, 'triangle', 0.14, 0.08);
    this._tone(1100, 0.18, 'triangle', 0.14, 0.16);
  }
  hit() {
    this._tone(140, 0.25, 'sawtooth', 0.2, 0, 60);
    this._tone(90, 0.3, 'sine', 0.22, 0.02, 45);
  }
  // The farmer's boots closing in: two heavy steps.
  steps() { this._tone(70, 0.12, 'sine', 0.2); this._tone(65, 0.12, 'sine', 0.2, 0.22); }
  escape() {
    [523, 659, 784, 1047].forEach((f, i) => this._tone(f, 0.28, 'triangle', 0.16, i * 0.13));
  }
  caught() {
    [392, 330, 262, 196].forEach((f, i) => this._tone(f, 0.3, 'sawtooth', 0.1, i * 0.16));
  }
}
