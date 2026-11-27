// Gobble Escape — keyboard and mouse input. One object owns the keys so the
// main loop only ever asks "did the player press jump / slide / restart?".
// Space / ArrowUp / W / click = jump (twice = double jump).
// ArrowDown / S = slide. P = pause. M = mute. R / Enter = restart on an end screen.
export class Input {
  constructor(canvas) {
    this.jumpQueued = false;
    this.slideHeld = false;
    this.restartQueued = false;
    this.pauseQueued = false;
    this.muteQueued = false;
    this.startQueued = false;
    this.anyKey = false;
    this._keys = new Set();

    window.addEventListener('keydown', (e) => {
      if (e.repeat) return;
      this.anyKey = true;
      const k = e.code;
      if (k === 'Space' || k === 'ArrowUp' || k === 'KeyW') {
        this.jumpQueued = true;
        this.startQueued = true;
        e.preventDefault();
      } else if (k === 'ArrowDown' || k === 'KeyS') {
        this.slideHeld = true;
        e.preventDefault();
      } else if (k === 'KeyR' || k === 'Enter') {
        this.restartQueued = true;
        this.startQueued = true;
      } else if (k === 'KeyP') {
        this.pauseQueued = true;
      } else if (k === 'KeyM') {
        this.muteQueued = true;
      }
      this._keys.add(k);
    });
    window.addEventListener('keyup', (e) => {
      const k = e.code;
      if (k === 'ArrowDown' || k === 'KeyS') this.slideHeld = false;
      this._keys.delete(k);
    });
    canvas.addEventListener('pointerdown', (e) => {
      this.anyKey = true;
      // A click low on the screen slides, anywhere else jumps: mouse-only play works.
      if (e.clientY > window.innerHeight * 0.72) {
        this.slideHeld = true;
        setTimeout(() => { this.slideHeld = false; }, 320);
      } else {
        this.jumpQueued = true;
      }
      this.startQueued = true;
    });
    window.addEventListener('blur', () => {
      this.slideHeld = false;
      this._keys.clear();
    });
  }

  // The loop consumes each queued press once per frame.
  takeJump() { const v = this.jumpQueued; this.jumpQueued = false; return v; }
  takeRestart() { const v = this.restartQueued; this.restartQueued = false; return v; }
  takePause() { const v = this.pauseQueued; this.pauseQueued = false; return v; }
  takeMute() { const v = this.muteQueued; this.muteQueued = false; return v; }
  takeStart() { const v = this.startQueued; this.startQueued = false; return v; }
  clearQueues() {
    this.jumpQueued = false;
    this.restartQueued = false;
    this.pauseQueued = false;
    this.muteQueued = false;
    this.startQueued = false;
  }
}
