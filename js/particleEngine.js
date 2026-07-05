/* ============================================================
   PARTICLE ENGINE
   Custom GPU-friendly particle system with object pooling,
   delta-time physics, adaptive quality, and multi-behavior
   support (explosion, gravity, formation, orbit, dissolve).
   ============================================================ */

'use strict';

/* -----------------------------------------------------------
   Particle — single lightweight object.
   Uses plain properties (V8 optimizes hidden classes best this way).
   ----------------------------------------------------------- */
class Particle {
  constructor() {
    this.reset();
  }

  reset() {
    // Position
    this.x = 0;   this.y = 0;
    // Velocity
    this.vx = 0;  this.vy = 0;
    // Acceleration
    this.ax = 0;  this.ay = 0;
    // Target (for formation)
    this.tx = 0;  this.ty = 0;
    // Home (for orbit / breathing)
    this.hx = 0;  this.hy = 0;

    // Visuals
    this.size = 1;
    this.baseSize = 1;
    this.hue = 330;
    this.sat = 90;
    this.light = 65;
    this.alpha = 1;
    this.baseAlpha = 1;

    // Life
    this.life = 1;
    this.maxLife = Infinity;
    this.decay = 0;

    // Behavior state
    this.mode = 'idle';           // idle | explode | gravity | form | orbit | breathe | dissolve | escape
    this.formProgress = 0;
    this.formDuration = 1;
    this.formDelay = 0;

    // Motion feel
    this.drag = 0.985;
    this.wobble = Math.random() * Math.PI * 2;
    this.wobbleSpeed = 0.5 + Math.random() * 1.5;

    // Trail (used sparingly for perf)
    this.trail = false;
    this.prevX = 0;
    this.prevY = 0;

    // Identity for pooling
    this.active = false;
  }
}

/* -----------------------------------------------------------
   Object pool — reuses Particle instances to avoid GC.
   ----------------------------------------------------------- */
class ParticlePool {
  constructor(capacity) {
    this.capacity = capacity;
    this.pool = new Array(capacity);
    this.active = [];
    for (let i = 0; i < capacity; i++) {
      this.pool[i] = new Particle();
    }
  }

  acquire() {
    for (let i = 0; i < this.capacity; i++) {
      const p = this.pool[i];
      if (!p.active) {
        p.reset();
        p.active = true;
        this.active.push(p);
        return p;
      }
    }
    return null;
  }

  release(p) {
    p.active = false;
    const idx = this.active.indexOf(p);
    if (idx !== -1) this.active.splice(idx, 1);
  }

  clear() {
    for (const p of this.active) p.active = false;
    this.active.length = 0;
  }

  get count() { return this.active.length; }
}

/* -----------------------------------------------------------
   Easing helpers
   ----------------------------------------------------------- */
const Ease = {
  outCubic:   t => 1 - Math.pow(1 - t, 3),
  inOutCubic: t => t < 0.5 ? 4*t*t*t : 1 - Math.pow(-2*t + 2, 3)/2,
  outQuint:   t => 1 - Math.pow(1 - t, 5),
  inOutQuint: t => t < 0.5 ? 16*t*t*t*t*t : 1 - Math.pow(-2*t+2, 5)/2,
  outExpo:    t => t === 1 ? 1 : 1 - Math.pow(2, -10 * t),
  outBack:    t => { const c1 = 1.70158, c3 = c1 + 1; return 1 + c3*Math.pow(t-1,3) + c1*Math.pow(t-1,2); },
};

/* -----------------------------------------------------------
   Renderer — draws particles as additive glowing dots.
   Uses a pre-baked sprite for max performance.
   ----------------------------------------------------------- */
class Renderer {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d', { alpha: true });
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);
    this._resize();
    this._buildSprites();
  }

  _resize() {
    this.width = window.innerWidth;
    this.height = window.innerHeight;
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.canvas.width  = Math.floor(this.width * this.dpr);
    this.canvas.height = Math.floor(this.height * this.dpr);
    this.canvas.style.width = this.width + 'px';
    this.canvas.style.height = this.height + 'px';
    this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
  }

  /**
   * Pre-render glowing sprite for each hue-family we use.
   * This is 10x faster than drawing radial gradients per particle.
   */
  _buildSprites() {
    this.sprites = {};
    const hues = [
      { name: 'pink',  hue: 330, sat: 90, light: 70 },
      { name: 'white', hue: 340, sat: 30, light: 95 },
      { name: 'magenta', hue: 320, sat: 100, light: 65 },
      { name: 'green', hue: 140, sat: 90, light: 60 },
      { name: 'cyan',  hue: 190, sat: 90, light: 65 },
    ];
    for (const { name, hue, sat, light } of hues) {
      const size = 64;
      const c = document.createElement('canvas');
      c.width = c.height = size;
      const cx = c.getContext('2d');
      const g = cx.createRadialGradient(size/2, size/2, 0, size/2, size/2, size/2);
      g.addColorStop(0,    `hsla(${hue}, ${sat}%, ${Math.min(98, light+25)}%, 1)`);
      g.addColorStop(0.2,  `hsla(${hue}, ${sat}%, ${light+10}%, 0.85)`);
      g.addColorStop(0.45, `hsla(${hue}, ${sat}%, ${light}%, 0.35)`);
      g.addColorStop(0.75, `hsla(${hue}, ${sat}%, ${light-15}%, 0.10)`);
      g.addColorStop(1,    `hsla(${hue}, ${sat}%, ${light-25}%, 0)`);
      cx.fillStyle = g;
      cx.fillRect(0, 0, size, size);
      this.sprites[name] = c;
    }
  }

  clear(trailAlpha = 0) {
    if (trailAlpha > 0) {
      this.ctx.globalCompositeOperation = 'source-over';
      this.ctx.fillStyle = `rgba(0,0,0,${trailAlpha})`;
      this.ctx.fillRect(0, 0, this.width, this.height);
    } else {
      this.ctx.clearRect(0, 0, this.width, this.height);
    }
  }

  drawParticles(particles) {
    const ctx = this.ctx;
    ctx.globalCompositeOperation = 'lighter';
    const sprites = this.sprites;

    for (let i = 0, n = particles.length; i < n; i++) {
      const p = particles[i];
      if (!p.active || p.alpha <= 0.01) continue;

      // Pick sprite by hue
      let sprite;
      if (p.hue >= 100 && p.hue <= 170) sprite = sprites.green;
      else if (p.hue >= 170 && p.hue <= 210) sprite = sprites.cyan;
      else if (p.light > 85) sprite = sprites.white;
      else if (p.hue >= 315 && p.hue <= 335) sprite = sprites.pink;
      else sprite = sprites.magenta;

      const s = p.size * 6;
      ctx.globalAlpha = Math.min(1, p.alpha);
      ctx.drawImage(sprite, p.x - s/2, p.y - s/2, s, s);

      // Optional bright core
      if (p.alpha > 0.4) {
        ctx.globalAlpha = Math.min(1, p.alpha) * 0.9;
        ctx.fillStyle = `hsla(${p.hue}, 100%, 95%, ${p.alpha})`;
        ctx.beginPath();
        ctx.arc(p.x, p.y, Math.max(0.4, p.size * 0.35), 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.globalAlpha = 1;
  }

  drawTrails(particles) {
    const ctx = this.ctx;
    ctx.globalCompositeOperation = 'lighter';
    ctx.lineCap = 'round';
    for (let i = 0, n = particles.length; i < n; i++) {
      const p = particles[i];
      if (!p.active || !p.trail || p.alpha <= 0.05) continue;
      ctx.strokeStyle = `hsla(${p.hue}, ${p.sat}%, ${p.light}%, ${p.alpha * 0.5})`;
      ctx.lineWidth = Math.max(0.5, p.size * 0.6);
      ctx.beginPath();
      ctx.moveTo(p.prevX, p.prevY);
      ctx.lineTo(p.x, p.y);
      ctx.stroke();
    }
  }
}

/* -----------------------------------------------------------
   Physics — applies delta-time updates to particles based on mode.
   ----------------------------------------------------------- */
class Physics {
  constructor() {
    this.gravityPoint = { x: 0, y: 0, strength: 0 };
    this.time = 0;
  }

  setGravity(x, y, strength) {
    this.gravityPoint.x = x;
    this.gravityPoint.y = y;
    this.gravityPoint.strength = strength;
  }

  update(particles, dt) {
    this.time += dt;
    const gp = this.gravityPoint;

    for (let i = 0, n = particles.length; i < n; i++) {
      const p = particles[i];
      if (!p.active) continue;

      // Save prev for trails
      if (p.trail) { p.prevX = p.x; p.prevY = p.y; }

      p.wobble += dt * p.wobbleSpeed;

      switch (p.mode) {
        case 'explode': {
          // Free flight with light drag
          p.x += p.vx * dt * 60;
          p.y += p.vy * dt * 60;
          p.vx *= Math.pow(p.drag, dt * 60);
          p.vy *= Math.pow(p.drag, dt * 60);
          // Slight tumble
          p.vx += Math.sin(p.wobble) * 0.02 * dt * 60;
          p.vy += Math.cos(p.wobble * 0.8) * 0.02 * dt * 60;
          break;
        }

        case 'gravity': {
          // Pull toward gravity point with spiral tangent
          const dx = gp.x - p.x;
          const dy = gp.y - p.y;
          const dist = Math.sqrt(dx*dx + dy*dy) + 0.01;
          const nx = dx / dist, ny = dy / dist;
          // Radial pull
          const pull = gp.strength * dt * 60;
          p.vx += nx * pull;
          p.vy += ny * pull;
          // Tangential component for spiral
          const tan = pull * 0.85;
          p.vx += -ny * tan;
          p.vy +=  nx * tan;
          // Damping
          p.vx *= Math.pow(0.965, dt * 60);
          p.vy *= Math.pow(0.965, dt * 60);
          p.x += p.vx * dt * 60;
          p.y += p.vy * dt * 60;
          break;
        }

        case 'form': {
          // Ease toward target position
          p.formProgress += dt / p.formDuration;
          if (p.formProgress > 1) p.formProgress = 1;
          const t = Math.max(0, p.formProgress - p.formDelay);
          const eased = Ease.inOutCubic(Math.min(1, t / (1 - p.formDelay || 1)));
          p.x = p.hx + (p.tx - p.hx) * eased;
          p.y = p.hy + (p.ty - p.hy) * eased;
          if (p.formProgress >= 1) {
            p.mode = 'breathe';
            p.hx = p.tx;
            p.hy = p.ty;
          }
          break;
        }

        case 'breathe': {
          // Gentle wobble around home position
          const off = Math.sin(p.wobble) * 0.6;
          const off2 = Math.cos(p.wobble * 0.7) * 0.6;
          p.x = p.hx + off;
          p.y = p.hy + off2;
          break;
        }

        case 'orbit': {
          // Circular drift (for background stars)
          p.x += p.vx * dt * 60;
          p.y += p.vy * dt * 60;
          // Wrap
          if (p.x < -20) p.x = window.innerWidth + 20;
          if (p.x > window.innerWidth + 20) p.x = -20;
          if (p.y < -20) p.y = window.innerHeight + 20;
          if (p.y > window.innerHeight + 20) p.y = -20;
          break;
        }

        case 'escape': {
          // Slowly drift outward from center, fading
          p.x += p.vx * dt * 60;
          p.y += p.vy * dt * 60;
          p.vy -= 0.02 * dt * 60; // slight lift
          p.alpha -= p.decay * dt * 60;
          if (p.alpha <= 0) p.active = false;
          break;
        }

        case 'dissolve': {
          p.x += p.vx * dt * 60;
          p.y += p.vy * dt * 60;
          p.vx *= Math.pow(0.98, dt * 60);
          p.vy *= Math.pow(0.98, dt * 60);
          p.alpha -= p.decay * dt * 60;
          if (p.alpha <= 0) p.active = false;
          break;
        }

        case 'idle':
        default:
          // Small breathing
          p.x = p.hx + Math.sin(p.wobble) * 0.3;
          p.y = p.hy + Math.cos(p.wobble * 0.7) * 0.3;
          break;
      }
    }
  }
}

/* -----------------------------------------------------------
   ParticleEngine — orchestrates pool + physics + renderer.
   ----------------------------------------------------------- */
class ParticleEngine {
  constructor(canvasId) {
    this.canvas = document.getElementById(canvasId);
    this.renderer = new Renderer(this.canvas);
    this.physics = new Physics();

    // Adaptive capacity
    const isMobile = window.matchMedia('(max-width: 900px)').matches;
    this.capacity = isMobile ? 6000 : 12000;
    this.pool = new ParticlePool(this.capacity);

    // Global bloom controls
    this.trailAlpha = 0.18;
    this.globalPulse = 0;

    // FPS smoothing
    this._lastFrame = performance.now();
    this._running = false;

    // Bind
    this._loop = this._loop.bind(this);
    window.addEventListener('resize', () => this.renderer._resize());
  }

  start() {
    if (this._running) return;
    this._running = true;
    this._lastFrame = performance.now();
    requestAnimationFrame(this._loop);
  }

  stop() { this._running = false; }

  _loop(now) {
    if (!this._running) return;
    const dt = Math.min(0.05, (now - this._lastFrame) / 1000);
    this._lastFrame = now;

    this.renderer.clear(this.trailAlpha);
    this.physics.update(this.pool.active, dt);
    this.renderer.drawTrails(this.pool.active);
    this.renderer.drawParticles(this.pool.active);

    requestAnimationFrame(this._loop);
  }

  /* -----------------------------------------------------------
     Emission helpers
     ----------------------------------------------------------- */

  /** Spawn N particles in a rectangle (for terminal dissolve). */
  spawnFromRect(rect, count, opts = {}) {
    const spawned = [];
    for (let i = 0; i < count; i++) {
      const p = this.pool.acquire();
      if (!p) break;
      p.x = rect.left + Math.random() * rect.width;
      p.y = rect.top  + Math.random() * rect.height;
      p.hx = p.x; p.hy = p.y;
      p.vx = (Math.random() - 0.5) * (opts.speed || 6);
      p.vy = (Math.random() - 0.5) * (opts.speed || 6);
      p.size = 0.6 + Math.random() * 1.6;
      p.baseSize = p.size;
      p.hue = opts.hue !== undefined ? opts.hue : 140; // green initially
      p.sat = 90;
      p.light = 65;
      p.alpha = 1;
      p.baseAlpha = 1;
      p.mode = 'explode';
      p.drag = 0.985;
      spawned.push(p);
    }
    return spawned;
  }

  /** Spawn background star field. */
  spawnStars(count) {
    for (let i = 0; i < count; i++) {
      const p = this.pool.acquire();
      if (!p) break;
      p.x = Math.random() * window.innerWidth;
      p.y = Math.random() * window.innerHeight;
      p.hx = p.x; p.hy = p.y;
      p.vx = (Math.random() - 0.5) * 0.15;
      p.vy = (Math.random() - 0.5) * 0.15;
      p.size = 0.3 + Math.random() * 1.2;
      p.baseSize = p.size;
      p.hue = Math.random() < 0.7 ? 330 : 340;
      p.sat = Math.random() < 0.3 ? 40 : 80;
      p.light = Math.random() < 0.4 ? 90 : 70;
      p.alpha = 0.3 + Math.random() * 0.5;
      p.baseAlpha = p.alpha;
      p.mode = 'orbit';
    }
  }

  /** Explode all currently active particles outward. */
  explodeAll(centerX, centerY, force = 12) {
    for (const p of this.pool.active) {
      const dx = p.x - centerX;
      const dy = p.y - centerY;
      const d = Math.sqrt(dx*dx + dy*dy) + 0.01;
      const nx = dx / d, ny = dy / d;
      const power = force * (0.5 + Math.random() * 1.2);
      p.vx = nx * power + (Math.random() - 0.5) * 3;
      p.vy = ny * power + (Math.random() - 0.5) * 3;
      p.mode = 'explode';
      p.drag = 0.99;
      p.trail = Math.random() < 0.15;
      // Shift color to warm pinks
      p.hue = 315 + Math.random() * 30;
      p.sat = 90;
      p.light = 65 + Math.random() * 20;
      p.alpha = 1;
    }
  }

  /** Convert all active particles into gravity mode toward point. */
  applyGravity(cx, cy, strength = 0.35) {
    this.physics.setGravity(cx, cy, strength);
    for (const p of this.pool.active) {
      if (p.mode !== 'orbit') {
        p.mode = 'gravity';
        p.trail = false;
      }
    }
  }

  /**
   * Assign particles to target positions and put them in 'form' mode.
   * targets: array of { x, y }.
   * duration: seconds. Extra particles beyond targets become sparkles.
   */
  formToTargets(targets, duration = 3, options = {}) {
    const list = this.pool.active.filter(p => p.mode !== 'orbit');
    const shuffled = list.slice().sort(() => Math.random() - 0.5);
    const n = Math.min(shuffled.length, targets.length);

    for (let i = 0; i < n; i++) {
      const p = shuffled[i];
      const t = targets[i];
      p.hx = p.x;
      p.hy = p.y;
      p.tx = t.x;
      p.ty = t.y;
      p.formProgress = 0;
      p.formDuration = duration * (0.8 + Math.random() * 0.6);
      p.formDelay = Math.random() * 0.4;
      p.mode = 'form';
      p.hue = options.hue !== undefined
        ? options.hue + (Math.random() - 0.5) * 20
        : 320 + Math.random() * 30;
      p.sat = 90;
      p.light = 65 + Math.random() * 25;
      p.size = 0.6 + Math.random() * 1.4;
      p.baseSize = p.size;
      p.alpha = 0.85 + Math.random() * 0.15;
      p.baseAlpha = p.alpha;
    }

    // Leftover particles become soft sparkles orbiting
    for (let i = n; i < shuffled.length; i++) {
      const p = shuffled[i];
      p.mode = 'orbit';
      p.vx = (Math.random() - 0.5) * 0.4;
      p.vy = (Math.random() - 0.5) * 0.4;
      p.alpha = 0.2 + Math.random() * 0.3;
      p.baseAlpha = p.alpha;
      p.size = 0.4 + Math.random() * 0.8;
    }
  }

  /** Modulate heart particles by a heartbeat curve. */
  pulseFormed(intensity) {
    for (const p of this.pool.active) {
      if (p.mode === 'breathe') {
        p.size = p.baseSize * (1 + intensity * 0.6);
        p.alpha = Math.min(1, p.baseAlpha * (1 + intensity * 0.5));
      }
    }
  }

  /** Emit escape sparkles from heart center on each beat. */
  emitEscape(cx, cy, count = 30) {
    for (let i = 0; i < count; i++) {
      const p = this.pool.acquire();
      if (!p) return;
      const a = Math.random() * Math.PI * 2;
      const spd = 0.6 + Math.random() * 2.4;
      p.x = cx + (Math.random() - 0.5) * 40;
      p.y = cy + (Math.random() - 0.5) * 40;
      p.vx = Math.cos(a) * spd;
      p.vy = Math.sin(a) * spd - 0.4;
      p.size = 0.6 + Math.random() * 1.4;
      p.baseSize = p.size;
      p.hue = 320 + Math.random() * 30;
      p.light = 75;
      p.alpha = 0.9;
      p.baseAlpha = p.alpha;
      p.decay = 0.008 + Math.random() * 0.012;
      p.mode = 'escape';
    }
  }

  /** Move already-formed particles to new targets (name reveal). */
  rearrangeTo(targets, duration = 2.5, options = {}) {
    const formed = this.pool.active.filter(p => p.mode === 'breathe' || p.mode === 'form');
    const shuffled = formed.slice().sort(() => Math.random() - 0.5);
    const n = Math.min(shuffled.length, targets.length);

    for (let i = 0; i < n; i++) {
      const p = shuffled[i];
      const t = targets[i];
      p.hx = p.x; p.hy = p.y;
      p.tx = t.x; p.ty = t.y;
      p.formProgress = 0;
      p.formDuration = duration * (0.85 + Math.random() * 0.4);
      p.formDelay = Math.random() * 0.3;
      p.mode = 'form';
      if (options.hue !== undefined) {
        p.hue = options.hue + (Math.random() - 0.5) * 12;
        p.light = 85 + Math.random() * 15;
      }
    }
    // Remaining formed particles stay as heart backdrop but dim slightly
    for (let i = n; i < shuffled.length; i++) {
      const p = shuffled[i];
      p.baseAlpha *= 0.6;
      p.alpha = p.baseAlpha;
    }
  }

  clearAll() { this.pool.clear(); }
}

/* Expose globals */
window.Ease = Ease;
window.Particle = Particle;
window.ParticlePool = ParticlePool;
window.Renderer = Renderer;
window.Physics = Physics;
window.ParticleEngine = ParticleEngine;