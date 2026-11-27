// Gobble Escape — every pixel the player sees, drawn with canvas primitives:
// a Thanksgiving-dusk farm, a plump brown turkey with a wobbling wattle, the
// farmer in overalls giving chase, and the oven and carving knife in the way.
import { CONFIG, OBSTACLES } from './config.js';

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

export class Render {
  constructor(canvas) {
    this.ctx = canvas.getContext('2d');
  }

  draw(world, screen, best) {
    const ctx = this.ctx;
    const { width: W, height: H, groundY } = CONFIG;
    this._sky(ctx, W, H, groundY, world);
    this._hills(ctx, W, groundY, world.pxRun);
    this._ground(ctx, W, H, groundY, world.pxRun);
    if (screen === 'title') this._title(ctx, W, H, best);
    else if (screen === 'play' || screen === 'paused') this._play(ctx, world, screen);
    else if (screen === 'caught') { this._play(ctx, world, screen); this._caught(ctx, W, H, world, best); }
    else if (screen === 'escaped') { this._play(ctx, world, screen); this._escaped(ctx, W, H, world, best); }
  }

  _sky(ctx, W, H, groundY, world) {
    const g = ctx.createLinearGradient(0, 0, 0, groundY);
    g.addColorStop(0, CONFIG.skyTop);
    g.addColorStop(0.55, CONFIG.skyMid);
    g.addColorStop(1, CONFIG.skyBot);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, groundY + 2);
    // Low sun, sinking as the run goes on.
    const sunX = 1050 - (world.distanceM % 400) * 0.2;
    ctx.fillStyle = '#fff3c4';
    ctx.beginPath();
    ctx.arc(sunX, 150, 54, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255, 243, 196, 0.35)';
    ctx.beginPath();
    ctx.arc(sunX, 150, 84, 0, Math.PI * 2);
    ctx.fill();
    // Drifting clouds.
    ctx.fillStyle = 'rgba(255, 244, 224, 0.85)';
    for (let i = 0; i < 4; i++) {
      const cx = ((i * 340 - world.pxRun * 0.12) % (W + 300) + W + 300) % (W + 300) - 150;
      const cy = 70 + i * 46;
      ctx.beginPath();
      ctx.ellipse(cx, cy, 70, 20, 0, 0, Math.PI * 2);
      ctx.ellipse(cx + 44, cy + 6, 48, 16, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  _hills(ctx, W, groundY, pxRun) {
    ctx.fillStyle = CONFIG.hillFar;
    ctx.beginPath();
    ctx.moveTo(0, groundY);
    for (let x = 0; x <= W; x += 40) {
      ctx.lineTo(x, groundY - 90 - Math.sin((x + pxRun * 0.25) * 0.006) * 46);
    }
    ctx.lineTo(W, groundY);
    ctx.closePath();
    ctx.fill();
    // Barn and windmill silhouettes on the far hill.
    const bx = ((900 - pxRun * 0.25) % (W + 400) + W + 400) % (W + 400) - 200;
    ctx.fillStyle = '#7a4a22';
    ctx.fillRect(bx, groundY - 150, 110, 84);
    ctx.beginPath();
    ctx.moveTo(bx - 8, groundY - 150);
    ctx.lineTo(bx + 55, groundY - 196);
    ctx.lineTo(bx + 118, groundY - 150);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = CONFIG.hillNear;
    ctx.beginPath();
    ctx.moveTo(0, groundY);
    for (let x = 0; x <= W; x += 40) {
      ctx.lineTo(x, groundY - 34 - Math.sin((x + pxRun * 0.5) * 0.008 + 2) * 20);
    }
    ctx.lineTo(W, groundY);
    ctx.closePath();
    ctx.fill();
  }

  _ground(ctx, W, H, groundY, pxRun) {
    ctx.fillStyle = CONFIG.ground;
    ctx.fillRect(0, groundY, W, H - groundY);
    ctx.fillStyle = CONFIG.groundTop;
    ctx.fillRect(0, groundY, W, 10);
    // Fence posts and tufts scrolling past.
    ctx.fillStyle = '#6d4420';
    for (let x = -((pxRun % 120) + 120) % 120; x < W; x += 120) {
      ctx.fillRect(x, groundY - 26, 8, 26);
      ctx.beginPath();
      ctx.moveTo(x - 2, groundY - 26);
      ctx.lineTo(x + 4, groundY - 38);
      ctx.lineTo(x + 10, groundY - 26);
      ctx.closePath();
      ctx.fill();
    }
    ctx.strokeStyle = 'rgba(109, 68, 32, 0.7)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(0, groundY - 14);
    ctx.lineTo(W, groundY - 14);
    ctx.stroke();
    ctx.fillStyle = '#5d7a2e';
    for (let x = -((pxRun % 90) + 90) % 90; x < W; x += 90) {
      ctx.beginPath();
      ctx.moveTo(x, groundY + 44);
      ctx.lineTo(x + 6, groundY + 26);
      ctx.lineTo(x + 12, groundY + 44);
      ctx.closePath();
      ctx.fill();
    }
  }

  _play(ctx, world, screen) {
    const { groundY } = CONFIG;
    // Falling-knife telegraph: a red dashed line under the hanging knife.
    const hanging = world.obstacles.find((o) => o.kind === 'knife' && !o.fallen);
    if (hanging) {
      const x = hanging.x;
      ctx.strokeStyle = 'rgba(255, 60, 40, 0.8)';
      ctx.setLineDash([10, 8]);
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(x + 27, 120);
      ctx.lineTo(x + 27, groundY);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle = '#ff3c28';
      ctx.font = 'bold 30px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('!', x + 27, 112);
    }
    for (const p of world.pickups) this._pickup(ctx, p);
    for (const ob of world.obstacles) this._obstacle(ctx, ob);
    this._farmer(ctx, world);
    this._turkey(ctx, world);
    for (const pt of world.particles) {
      ctx.globalAlpha = 1 - pt.age / pt.life;
      ctx.fillStyle = pt.color;
      ctx.fillRect(pt.x - pt.size / 2, pt.y - pt.size / 2, pt.size, pt.size);
    }
    ctx.globalAlpha = 1;
    for (const f of world.floaters) {
      ctx.globalAlpha = 1 - f.age / f.life;
      ctx.fillStyle = f.color;
      ctx.font = 'bold 26px sans-serif';
      ctx.textAlign = 'center';
      ctx.strokeStyle = 'rgba(60, 20, 0, 0.8)';
      ctx.lineWidth = 4;
      ctx.strokeText(f.text, f.x, f.y);
      ctx.fillText(f.text, f.x, f.y);
    }
    ctx.globalAlpha = 1;
    if (screen === 'play' || screen === 'paused') this._hud(ctx, world, screen);
    // The Pardon Gate glows at the end of the run.
    if (world.distanceM > CONFIG.escapeDistance - 120 && !world.escaped) {
      const gx = CONFIG.width - 120 + (CONFIG.escapeDistance - world.distanceM) * 8;
      ctx.fillStyle = '#ffd23e';
      ctx.fillRect(gx, groundY - 260, 14, 260);
      ctx.fillRect(gx + 90, groundY - 260, 14, 260);
      ctx.fillStyle = '#fff3c4';
      ctx.font = 'bold 24px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('PARDON', gx + 52, groundY - 270);
    }
  }

  _turkey(ctx, world) {
    const t = world.turkey;
    const sliding = t.sliding;
    const h = sliding ? CONFIG.slideH : CONFIG.turkeyH;
    const x = t.x;
    const y = t.y + (CONFIG.turkeyH - h);
    const run = world.time * 14;
    const bob = t.vy !== 0 ? 0 : Math.sin(run) * 3;
    const blink = world.time < t.stumbleUntil;
    if (blink && Math.floor(world.time * 12) % 2 === 0) ctx.globalAlpha = 0.45;
    // Shadow.
    ctx.fillStyle = 'rgba(60, 30, 0, 0.3)';
    ctx.beginPath();
    ctx.ellipse(x + 43, CONFIG.groundY + 8, 44, 8, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.save();
    ctx.translate(x + 43, y + h + bob * 0.4);
    if (sliding) ctx.scale(1.25, 0.62);
    // Tail feathers.
    ctx.fillStyle = '#8a5a2b';
    for (let i = -2; i <= 2; i++) {
      ctx.save();
      ctx.translate(-30, -58);
      ctx.rotate(i * 0.32 - 0.5);
      ctx.beginPath();
      ctx.ellipse(0, -26, 11, 30, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    // Body: plump brown oval.
    ctx.fillStyle = '#a8642e';
    ctx.beginPath();
    ctx.ellipse(0, -46, 40, 44, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#c98a4b';
    ctx.beginPath();
    ctx.ellipse(0, -40, 30, 34, 0, 0, Math.PI * 2);
    ctx.fill();
    // Wing, flapping with the run.
    const flap = Math.sin(run) * 8;
    ctx.fillStyle = '#7a4a22';
    ctx.beginPath();
    ctx.ellipse(-8, -44 + flap, 22, 14, -0.5, 0, Math.PI * 2);
    ctx.fill();
    // Neck and head.
    ctx.fillStyle = '#a8642e';
    ctx.beginPath();
    ctx.ellipse(30, -92, 12, 26, 0.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#e8b48a';
    ctx.beginPath();
    ctx.arc(36, -112, 17, 0, Math.PI * 2);
    ctx.fill();
    // Beak.
    ctx.fillStyle = '#e8a13a';
    ctx.beginPath();
    ctx.moveTo(50, -114);
    ctx.lineTo(66, -108);
    ctx.lineTo(50, -103);
    ctx.closePath();
    ctx.fill();
    // Wattle: the red dangle that wobbles as it runs.
    const wob = Math.sin(run * 1.3) * 3;
    ctx.fillStyle = '#d23c2e';
    ctx.beginPath();
    ctx.ellipse(46 + wob, -96, 5, 11, 0.2, 0, Math.PI * 2);
    ctx.fill();
    // Eye: wide and terrified.
    ctx.fillStyle = '#fff';
    ctx.beginPath();
    ctx.arc(40, -118, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#1a1a1a';
    ctx.beginPath();
    ctx.arc(42, -118, 3, 0, Math.PI * 2);
    ctx.fill();
    // Legs, pumping.
    ctx.strokeStyle = '#e8a13a';
    ctx.lineWidth = 5;
    ctx.lineCap = 'round';
    const legSwing = t.vy !== 0 ? 10 : Math.sin(run) * 12;
    ctx.beginPath();
    ctx.moveTo(-8, -6);
    ctx.lineTo(-8 + legSwing, 0);
    ctx.moveTo(10, -6);
    ctx.lineTo(10 - legSwing, 0);
    ctx.stroke();
    ctx.restore();
    ctx.globalAlpha = 1;
  }

  _farmer(ctx, world) {
    const gap = world.farmerGap;
    const x = world.turkey.x - gap - 70;
    const { groundY } = CONFIG;
    const run = world.time * 16;
    const bob = Math.abs(Math.sin(run)) * 6;
    // Shadow.
    ctx.fillStyle = 'rgba(60, 30, 0, 0.3)';
    ctx.beginPath();
    ctx.ellipse(x + 35, groundY + 8, 40, 8, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.save();
    ctx.translate(x + 35, groundY - bob);
    // Legs.
    ctx.strokeStyle = '#3a5a8a';
    ctx.lineWidth = 9;
    ctx.lineCap = 'round';
    const sw = Math.sin(run) * 16;
    ctx.beginPath();
    ctx.moveTo(-6, -52);
    ctx.lineTo(-6 + sw, 0);
    ctx.moveTo(8, -52);
    ctx.lineTo(8 - sw, 0);
    ctx.stroke();
    // Overalls.
    ctx.fillStyle = '#3a5a8a';
    ctx.fillRect(-22, -104, 44, 56);
    ctx.fillStyle = '#c94f3d';
    ctx.fillRect(-22, -104, 44, 26);
    // Arms pumping, one hand clutching a carving fork.
    ctx.strokeStyle = '#e8b48a';
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.moveTo(14, -96);
    ctx.lineTo(34 - sw * 0.6, -66);
    ctx.moveTo(-16, -96);
    ctx.lineTo(-34 + sw * 0.6, -70);
    ctx.stroke();
    ctx.strokeStyle = '#c0c0c0';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(34 - sw * 0.6, -66);
    ctx.lineTo(48 - sw * 0.6, -88);
    ctx.stroke();
    // Head with straw hat.
    ctx.fillStyle = '#e8b48a';
    ctx.beginPath();
    ctx.arc(0, -124, 18, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#d8b25a';
    ctx.beginPath();
    ctx.ellipse(0, -138, 34, 8, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillRect(-16, -156, 32, 20);
    // Angry eyes and moustache.
    ctx.fillStyle = '#1a1a1a';
    ctx.fillRect(2, -128, 8, 3);
    ctx.fillRect(10, -128, 8, 3);
    ctx.fillStyle = '#5a3a1a';
    ctx.fillRect(-6, -114, 14, 4);
    ctx.restore();
    // "GET BACK HERE!" when he is close.
    if (gap < 120) {
      ctx.fillStyle = '#fff';
      ctx.strokeStyle = '#5a3a1a';
      ctx.lineWidth = 2;
      rr(ctx, x - 30, groundY - 240, 170, 44, 12);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#5a3a1a';
      ctx.font = 'bold 17px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('GET BACK HERE!', x + 55, groundY - 212);
    }
  }

  _obstacle(ctx, ob) {
    const def = OBSTACLES[ob.kind];
    if (ob.kind === 'oven') {
      ctx.fillStyle = '#3d3d3d';
      rr(ctx, ob.x, ob.y, ob.w, ob.h, 10);
      ctx.fill();
      ctx.fillStyle = '#222';
      rr(ctx, ob.x + 10, ob.y + 14, ob.w - 20, 46, 6);
      ctx.fill();
      ctx.fillStyle = '#ff8c1a';
      ctx.beginPath();
      ctx.ellipse(ob.x + ob.w / 2, ob.y + 37, 30, 12, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffd23e';
      ctx.beginPath();
      ctx.ellipse(ob.x + ob.w / 2, ob.y + 37, 16, 6, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#c0c0c0';
      ctx.fillRect(ob.x + 14, ob.y + 72, ob.w - 28, 8);
      ctx.fillStyle = '#ff5a3c';
      ctx.font = 'bold 20px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('HOT!', ob.x + ob.w / 2, ob.y + ob.h - 10);
      // Heat shimmer.
      ctx.strokeStyle = 'rgba(255, 140, 26, 0.6)';
      ctx.lineWidth = 3;
      for (let i = 0; i < 3; i++) {
        ctx.beginPath();
        ctx.moveTo(ob.x + 20 + i * 36, ob.y - 6);
        ctx.quadraticCurveTo(ob.x + 26 + i * 36, ob.y - 20, ob.x + 20 + i * 36, ob.y - 30);
        ctx.stroke();
      }
    } else if (ob.kind === 'knife') {
      // The blade hangs, then drops: draw it at its current y.
      ctx.save();
      ctx.translate(ob.x + ob.w / 2, ob.y);
      ctx.fillStyle = '#5a3a1a';
      ctx.fillRect(-6, -46, 12, 52);
      ctx.fillStyle = '#e8e8e8';
      ctx.beginPath();
      ctx.moveTo(-14, 6);
      ctx.lineTo(14, 6);
      ctx.lineTo(0, 108);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = '#9a9a9a';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(0, 6);
      ctx.lineTo(0, 100);
      ctx.stroke();
      ctx.restore();
      if (!ob.fallen) {
        ctx.fillStyle = '#ff3c28';
        ctx.font = 'bold 22px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('▼', ob.x + ob.w / 2, ob.y - 52);
      }
    } else if (ob.kind === 'fence') {
      ctx.fillStyle = '#8a5a2b';
      ctx.fillRect(ob.x + 6, ob.y + 8, 8, ob.h - 8);
      ctx.fillRect(ob.x + ob.w - 14, ob.y + 8, 8, ob.h - 8);
      ctx.fillRect(ob.x, ob.y + 14, ob.w, 12);
      ctx.fillRect(ob.x, ob.y + 44, ob.w, 12);
      ctx.fillStyle = '#a86a32';
      ctx.beginPath();
      ctx.moveTo(ob.x + 6, ob.y + 8);
      ctx.lineTo(ob.x + 10, ob.y - 6);
      ctx.lineTo(ob.x + 14, ob.y + 8);
      ctx.closePath();
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(ob.x + ob.w - 14, ob.y + 8);
      ctx.lineTo(ob.x + ob.w - 10, ob.y - 6);
      ctx.lineTo(ob.x + ob.w - 6, ob.y + 8);
      ctx.closePath();
      ctx.fill();
    } else if (ob.kind === 'hay') {
      ctx.fillStyle = '#d8b25a';
      ctx.beginPath();
      ctx.ellipse(ob.x + ob.w / 2, ob.y + ob.h / 2, ob.w / 2, ob.h / 2, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#a8842e';
      ctx.lineWidth = 3;
      for (let i = -2; i <= 2; i++) {
        ctx.beginPath();
        ctx.ellipse(ob.x + ob.w / 2, ob.y + ob.h / 2, ob.w / 2 - 8, ob.h / 2 - 6 + i * 3, 0, 0, Math.PI * 2);
        ctx.stroke();
      }
    } else if (ob.kind === 'puddle') {
      ctx.fillStyle = '#b5772e';
      ctx.beginPath();
      ctx.ellipse(ob.x + ob.w / 2, ob.y + ob.h / 2, ob.w / 2, ob.h / 2 + 4, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(255, 220, 140, 0.7)';
      ctx.beginPath();
      ctx.ellipse(ob.x + ob.w / 2 - 18, ob.y + ob.h / 2 - 2, 34, 6, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#fff';
      ctx.font = 'bold 18px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('GRAVY!', ob.x + ob.w / 2, ob.y - 8);
    }
    void def;
  }

  _pickup(ctx, p) {
    const bobY = p.y + Math.sin(p.bob) * 5;
    if (p.kind === 'corn') {
      ctx.save();
      ctx.translate(p.x, bobY);
      ctx.rotate(0.5);
      ctx.fillStyle = '#ffd23e';
      rr(ctx, -12, -22, 24, 44, 10);
      ctx.fill();
      ctx.fillStyle = '#e8a13a';
      for (let i = 0; i < 3; i++) {
        ctx.fillRect(-8 + i * 7, -18, 3, 36);
      }
      ctx.fillStyle = '#5d7a2e';
      ctx.beginPath();
      ctx.moveTo(-10, 22);
      ctx.lineTo(10, 22);
      ctx.lineTo(0, 34);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    } else {
      ctx.save();
      ctx.translate(p.x, bobY);
      ctx.rotate(Math.sin(p.bob * 0.5) * 0.3);
      ctx.fillStyle = '#ff8fd1';
      ctx.beginPath();
      ctx.ellipse(0, 0, 12, 26, 0.4, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#fff';
      ctx.beginPath();
      ctx.ellipse(-3, -4, 5, 14, 0.4, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  _hud(ctx, world, screen) {
    const { width: W } = CONFIG;
    // Top bar.
    ctx.fillStyle = 'rgba(40, 16, 0, 0.55)';
    rr(ctx, 16, 14, W - 32, 64, 14);
    ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.textAlign = 'left';
    ctx.font = 'bold 26px sans-serif';
    ctx.fillText(`SCORE ${Math.floor(world.score)}`, 36, 44);
    ctx.fillText(`DIST ${Math.floor(world.distanceM)}m / ${CONFIG.escapeDistance}m`, 300, 44);
    // Lives as hearts.
    for (let i = 0; i < CONFIG.startLives; i++) {
      const x = 640 + i * 40;
      ctx.fillStyle = i < world.lives ? '#ff5a6e' : 'rgba(255,255,255,0.25)';
      ctx.beginPath();
      ctx.moveTo(x, 48);
      ctx.bezierCurveTo(x - 14, 32, x - 26, 44, x, 58);
      ctx.bezierCurveTo(x + 26, 44, x + 14, 32, x, 48);
      ctx.fill();
    }
    // Distance progress bar to the Pardon Gate.
    const bx = 800;
    const bw = 380;
    ctx.fillStyle = 'rgba(255,255,255,0.3)';
    rr(ctx, bx, 30, bw, 16, 8);
    ctx.fill();
    ctx.fillStyle = '#7ddb5a';
    rr(ctx, bx, 30, bw * Math.min(1, world.distanceM / CONFIG.escapeDistance), 16, 8);
    ctx.fill();
    ctx.fillStyle = '#ffd23e';
    ctx.font = 'bold 18px sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('🏃 PARDON GATE', bx, 66);
    ctx.fillStyle = '#fff';
    ctx.textAlign = 'right';
    ctx.font = '16px sans-serif';
    ctx.fillText('SPACE jump ×2 • ↓ slide • P pause • M mute', W - 36, 100);
    if (screen === 'paused') {
      ctx.fillStyle = 'rgba(0,0,0,0.5)';
      ctx.fillRect(0, 0, W, CONFIG.height);
      ctx.fillStyle = '#fff';
      ctx.font = 'bold 64px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('PAUSED', W / 2, CONFIG.height / 2);
      ctx.font = '24px sans-serif';
      ctx.fillText('Press P to keep running', W / 2, CONFIG.height / 2 + 44);
    }
    // Danger vignette when the farmer is close.
    const danger = 1 - (world.farmerGap - CONFIG.farmerCatchGap)
      / (CONFIG.farmerGapStart - CONFIG.farmerCatchGap);
    if (danger > 0.45) {
      const g = ctx.createRadialGradient(W / 2, CONFIG.height / 2, 260, W / 2, CONFIG.height / 2, 760);
      g.addColorStop(0, 'rgba(255,40,20,0)');
      g.addColorStop(1, `rgba(255,40,20,${(danger - 0.45) * 0.7})`);
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, W, CONFIG.height);
    }
  }

  _panel(ctx, W, H) {
    ctx.fillStyle = 'rgba(30, 12, 0, 0.72)';
    rr(ctx, W / 2 - 430, 96, 860, H - 192, 24);
    ctx.fill();
    ctx.strokeStyle = '#ffd23e';
    ctx.lineWidth = 3;
    rr(ctx, W / 2 - 430, 96, 860, H - 192, 24);
    ctx.stroke();
  }

  _title(ctx, W, H, best) {
    this._panel(ctx, W, H);
    ctx.textAlign = 'center';
    ctx.fillStyle = '#ffd23e';
    ctx.font = 'bold 74px sans-serif';
    ctx.fillText('GOBBLE ESCAPE', W / 2, 210);
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 30px sans-serif';
    ctx.fillText("A turkey's great Thanksgiving breakout", W / 2, 256);
    ctx.font = '22px sans-serif';
    ctx.fillStyle = '#ffe9b0';
    ctx.fillText('Thanksgiving dinner is at 6. The oven is hot, the carving knife is out,', W / 2, 316);
    ctx.fillText('and Farmer Buck is right behind you. Run 1500 m to the Pardon Gate!', W / 2, 346);
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 24px sans-serif';
    ctx.fillText('SPACE / CLICK — jump (twice for double jump)      ↓ — slide', W / 2, 412);
    ctx.fillText('Dodge ovens, fences and hay — time the falling knives — grab corn', W / 2, 446);
    ctx.fillText('Golden feathers heal a life. Three stumbles and you are dinner.', W / 2, 480);
    const pulse = 0.7 + Math.sin(Date.now() / 350) * 0.3;
    ctx.globalAlpha = pulse;
    ctx.fillStyle = '#7ddb5a';
    ctx.font = 'bold 34px sans-serif';
    ctx.fillText('▶  PRESS SPACE OR CLICK TO RUN  ◀', W / 2, 548);
    ctx.globalAlpha = 1;
    if (best > 0) {
      ctx.fillStyle = '#ffd23e';
      ctx.font = 'bold 22px sans-serif';
      ctx.fillText(`Best score: ${best}`, W / 2, 592);
    }
  }

  _stats(ctx, W, y, world) {
    ctx.textAlign = 'center';
    ctx.fillStyle = '#fff';
    ctx.font = '26px sans-serif';
    ctx.fillText(
      `Score ${Math.floor(world.score)}    Distance ${Math.floor(world.distanceM)} m    Corn ${world.corn}    Feathers ${world.feathers}`,
      W / 2, y,
    );
  }

  _caught(ctx, W, H, world, best) {
    this._panel(ctx, W, H);
    ctx.textAlign = 'center';
    ctx.fillStyle = '#ff6a4d';
    ctx.font = 'bold 72px sans-serif';
    ctx.fillText('CAUGHT!', W / 2, 210);
    ctx.fillStyle = '#fff';
    ctx.font = '28px sans-serif';
    ctx.fillText('Farmer Buck got you. The oven was already hot…', W / 2, 262);
    this._stats(ctx, W, 330, world);
    ctx.fillStyle = '#ffe9b0';
    ctx.font = '22px sans-serif';
    ctx.fillText(`Best score: ${Math.max(best, Math.floor(world.score))}`, W / 2, 380);
    const pulse = 0.7 + Math.sin(Date.now() / 350) * 0.3;
    ctx.globalAlpha = pulse;
    ctx.fillStyle = '#7ddb5a';
    ctx.font = 'bold 32px sans-serif';
    ctx.fillText('↻  PRESS R OR CLICK TO TRY AGAIN', W / 2, 470);
    ctx.globalAlpha = 1;
    ctx.fillStyle = '#ffb3a0';
    ctx.font = '20px sans-serif';
    ctx.fillText('Tip: jump the ovens early, slide the gravy, and never trust a falling knife.', W / 2, 540);
  }

  _escaped(ctx, W, H, world, best) {
    this._panel(ctx, W, H);
    ctx.textAlign = 'center';
    ctx.fillStyle = '#7ddb5a';
    ctx.font = 'bold 72px sans-serif';
    ctx.fillText('ESCAPED!', W / 2, 210);
    ctx.fillStyle = '#fff';
    ctx.font = '28px sans-serif';
    ctx.fillText('You made it through the Pardon Gate — no oven for you this year!', W / 2, 262);
    ctx.fillStyle = '#ffd23e';
    ctx.font = 'bold 26px sans-serif';
    ctx.fillText('★ OFFICIALLY PARDONED ★', W / 2, 312);
    this._stats(ctx, W, 372, world);
    ctx.fillStyle = '#ffe9b0';
    ctx.font = '22px sans-serif';
    ctx.fillText(`Best score: ${Math.max(best, Math.floor(world.score))}`, W / 2, 420);
    const pulse = 0.7 + Math.sin(Date.now() / 350) * 0.3;
    ctx.globalAlpha = pulse;
    ctx.fillStyle = '#7ddb5a';
    ctx.font = 'bold 32px sans-serif';
    ctx.fillText('↻  PRESS R OR CLICK TO RUN AGAIN', W / 2, 500);
    ctx.globalAlpha = 1;
  }
}
