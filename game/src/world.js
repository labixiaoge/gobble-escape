// Gobble Escape — the world: the turkey's physics, the obstacle and pickup
// stream, the farmer closing in behind, and every collision. The main loop
// only calls update(dt) and reads the public fields.
import { CONFIG, OBSTACLES } from './config.js';
import { makeRng, pick, range } from './random.js';

const OBSTACLE_KINDS = ['oven', 'knife', 'fence', 'hay', 'puddle'];

export class World {
  constructor(seed) {
    this.rng = makeRng(seed);
    this.reset(seed);
  }

  reset(seed) {
    this.rng = makeRng(seed);
    this.time = 0;
    this.distanceM = 0; // metres run
    this.pxRun = 0; // pixels scrolled
    this.speed = CONFIG.startSpeed;
    this.score = 0;
    this.lives = CONFIG.startLives;
    this.corn = 0;
    this.feathers = 0;
    this.farmerGap = CONFIG.farmerGapStart;
    this.escaped = false;
    this.caught = false;
    this.invulnerableUntil = 0; // seconds: grace after a stumble
    this.obstacles = [];
    this.pickups = [];
    this.particles = [];
    this.floaters = []; // "+50" score popups
    this.nextObstacleAt = 700;
    this.nextPickupAt = 500;
    this.knifeWarn = null; // {x} while a falling knife telegraphs
    this.turkey = {
      x: CONFIG.turkeyX,
      y: CONFIG.groundY - CONFIG.turkeyH,
      vy: 0,
      jumps: 0,
      sliding: false,
      slideUntil: 0,
      stumbleUntil: 0,
    };
  }

  get turkeyH() {
    return this.turkey.sliding ? CONFIG.slideH : CONFIG.turkeyH;
  }

  update(dt, input, sound) {
    if (this.escaped || this.caught) return;
    this.time += dt;
    this.speed = Math.min(CONFIG.maxSpeed, CONFIG.startSpeed + this.time * CONFIG.speedRamp);
    const dx = this.speed * dt;
    this.pxRun += dx;
    this.distanceM = this.pxRun / 50;
    this.score += CONFIG.metreScore * dx / 50;

    // --- turkey physics ---
    const t = this.turkey;
    if (input.takeJump()) this._tryJump(sound);
    t.sliding = input.slideHeld && t.y >= CONFIG.groundY - CONFIG.turkeyH - 1;
    if (t.sliding) t.slideUntil = this.time + 0.05;
    t.vy += CONFIG.gravity * dt;
    t.y += t.vy * dt;
    if (t.y >= CONFIG.groundY - CONFIG.turkeyH) {
      t.y = CONFIG.groundY - CONFIG.turkeyH;
      t.vy = 0;
      t.jumps = 0;
    }

    // --- farmer: stumbles pull him in, clean running opens the gap again ---
    if (this.time < t.stumbleUntil) {
      this.farmerGap = Math.max(CONFIG.farmerCatchGap, this.farmerGap - 25 * dt);
    } else {
      this.farmerGap = Math.min(CONFIG.farmerGapStart, this.farmerGap + CONFIG.recoverRate * dt);
    }
    if (this.farmerGap <= CONFIG.farmerCatchGap + 1) {
      this.caught = true;
      sound.caught();
      return;
    }

    // --- spawning ---
    this.nextObstacleAt -= dx;
    if (this.nextObstacleAt <= 0) {
      this._spawnObstacle();
      // Keep the time between obstacles roughly constant as speed rises.
      this.nextObstacleAt = range(this.rng, CONFIG.spawnGapMin, CONFIG.spawnGapMax)
        * (this.speed / CONFIG.startSpeed);
    }
    this.nextPickupAt -= dx;
    if (this.nextPickupAt <= 0) {
      this._spawnPickup();
      this.nextPickupAt = range(this.rng, CONFIG.cornGapMin, CONFIG.cornGapMax);
    }

    // --- move everything left, resolve collisions, clean up ---
    this._updateObstacles(dt, dx, sound);
    this._updatePickups(dx, sound);
    this._updateParticles(dt);
    this._updateFloaters(dt);

    // --- the Pardon Gate: 1500 m and the turkey is free ---
    if (this.distanceM >= CONFIG.escapeDistance) {
      this.escaped = true;
      this.score += 500;
      sound.escape();
    }
  }

  _tryJump(sound) {
    const t = this.turkey;
    if (t.y >= CONFIG.groundY - CONFIG.turkeyH - 1) {
      t.vy = CONFIG.jumpV;
      t.jumps = 1;
      t.sliding = false;
      sound.jump();
    } else if (t.jumps === 1) {
      t.vy = CONFIG.doubleJumpV;
      t.jumps = 2;
      sound.doubleJump();
      this._burst(t.x + 40, t.y + 80, '#fff2c9', 6);
    }
  }

  _spawnObstacle() {
    const kind = pick(this.rng, OBSTACLE_KINDS);
    const def = OBSTACLES[kind];
    const ob = {
      kind,
      x: CONFIG.width + 60,
      y: CONFIG.groundY - def.h,
      w: def.w,
      h: def.h,
      vy: 0,
      falling: kind === 'knife',
      fallen: false,
      passed: false,
    };
    if (kind === 'knife') {
      // The knife hangs in the air first, telegraphing where it will drop.
      ob.y = 90;
      ob.vy = 0;
      ob.dropAt = this.time + range(this.rng, 0.5, 0.9);
      this.knifeWarn = { x: ob.x };
    }
    this.obstacles.push(ob);
  }

  _spawnPickup() {
    const feather = this.rng() < 0.12;
    const air = this.rng() < 0.45;
    const y = air ? CONFIG.groundY - 190 - this.rng() * 60 : CONFIG.groundY - 46;
    this.pickups.push({
      kind: feather ? 'feather' : 'corn',
      x: CONFIG.width + 40,
      y,
      r: feather ? 24 : 20,
      bob: this.rng() * Math.PI * 2,
      taken: false,
    });
  }

  _updateObstacles(dt, dx, sound) {
    const t = this.turkey;
    const tBox = {
      x: t.x + 12, y: t.y + (t.sliding ? 44 : 6),
      w: CONFIG.turkeyW - 24, h: this.turkeyH - 12,
    };
    for (const ob of this.obstacles) {
      ob.x -= dx;
      if (ob.kind === 'knife' && !ob.fallen) {
        if (this.time >= ob.dropAt) {
          ob.vy = 1500;
          ob.fallen = true;
          this.knifeWarn = null;
        }
      }
      if (ob.fallen) {
        ob.y += ob.vy * dt;
        if (ob.y > CONFIG.groundY - ob.h) ob.y = CONFIG.groundY - ob.h;
      }
      // A clean pass over a grounded obstacle is worth a little cheer.
      if (!ob.passed && ob.x + ob.w < t.x) {
        ob.passed = true;
        if (this.time >= this.invulnerableUntil) this.score += 10;
      }
      // Collision (grace period after a stumble, and knives only hurt once down).
      if (this.time >= this.invulnerableUntil && ob.kind === 'knife' && !ob.fallen) continue;
      if (this.time < this.invulnerableUntil) continue;
      const overlap = tBox.x < ob.x + ob.w - 8 && tBox.x + tBox.w > ob.x + 8
        && tBox.y < ob.y + ob.h - 6 && tBox.y + tBox.h > ob.y + 8;
      if (overlap) this._stumble(ob, sound);
    }
    this.obstacles = this.obstacles.filter((o) => o.x + o.w > -80);
  }

  _stumble(ob, sound) {
    this.lives -= 1;
    this.farmerGap -= CONFIG.stumblePull;
    this.turkey.stumbleUntil = this.time + 0.7;
    this.invulnerableUntil = this.time + 1.2;
    sound.hit();
    sound.steps();
    this._burst(this.turkey.x + 40, this.turkey.y + 40, '#ffb347', 14);
    this._floater(this.turkey.x + 20, this.turkey.y - 10, 'OUCH!', '#ff5a3c');
    if (this.lives <= 0) {
      this.caught = true;
      sound.caught();
    }
  }

  _updatePickups(dx, sound) {
    const t = this.turkey;
    const cx = t.x + CONFIG.turkeyW / 2;
    const cy = t.y + this.turkeyH / 2;
    for (const p of this.pickups) {
      p.x -= dx;
      p.bob += 0.12;
      const d2 = (p.x - cx) ** 2 + (p.y + Math.sin(p.bob) * 5 - cy) ** 2;
      const reach = p.r + 46;
      if (d2 < reach * reach) {
        p.taken = true;
        if (p.kind === 'corn') {
          this.corn += 1;
          this.score += CONFIG.cornScore;
          this._floater(p.x, p.y - 20, '+50', '#ffd23e');
          sound.corn();
        } else {
          this.feathers += 1;
          this.score += CONFIG.featherScore;
          if (this.lives < CONFIG.startLives) this.lives += 1;
          this._floater(p.x, p.y - 20, '+150  +1 LIFE', '#ff8fd1');
          sound.feather();
        }
        this._burst(p.x, p.y, p.kind === 'corn' ? '#ffd23e' : '#ff8fd1', 8);
      }
    }
    this.pickups = this.pickups.filter((p) => !p.taken && p.x > -60);
  }

  _burst(x, y, color, n) {
    for (let i = 0; i < n; i++) {
      const a = this.rng() * Math.PI * 2;
      const sp = 120 + this.rng() * 220;
      this.particles.push({
        x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 80,
        life: 0.5 + this.rng() * 0.3, age: 0, color, size: 3 + this.rng() * 4,
      });
    }
  }

  _floater(x, y, text, color) {
    this.floaters.push({ x, y, text, color, age: 0, life: 1.1 });
  }

  _updateParticles(dt) {
    for (const p of this.particles) {
      p.age += dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vy += 900 * dt;
    }
    this.particles = this.particles.filter((p) => p.age < p.life);
  }

  _updateFloaters(dt) {
    for (const f of this.floaters) {
      f.age += dt;
      f.y -= 42 * dt;
    }
    this.floaters = this.floaters.filter((f) => f.age < f.life);
  }
}
