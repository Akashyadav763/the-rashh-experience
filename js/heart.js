/* ============================================================
   HEART.JS — Cinematic Timeline Controller
   Orchestrates the full 10-scene finale.
   Depends on: ParticleEngine, HeartGenerator, TextGenerator,
               LoveTerminal, GSAP.
   ============================================================ */

'use strict';

(() => {

  /* -----------------------------------------------------------
     DOM references
     ----------------------------------------------------------- */
  const $ = id => document.getElementById(id);

  const preloader        = $('preloader');
  const blackFade        = $('blackFade');
  const screenFlash      = $('screenFlash');
  const terminalSection  = $('terminalSection');
  const terminalWindow   = $('terminalWindow');
  const heartName        = $('heartName');
  const heartSubtext     = $('heartSubtext');
  const poem             = $('poem');
  const poemLines        = poem ? poem.querySelectorAll('.line') : [];
  const continueBox      = $('continueContainer');
  const continueBtn      = $('continueBtn');

  const heartbeatAudio   = $('heartbeat');
  const bgMusic          = $('bgMusic');
  const particleRise     = $('particleRise');

  /* -----------------------------------------------------------
     Utilities
     ----------------------------------------------------------- */
  const wait = ms => new Promise(r => setTimeout(r, ms));

  const centerX = () => window.innerWidth  / 2;
  const centerY = () => window.innerHeight / 2;

  function heartScale() {
    return Math.min(window.innerWidth, window.innerHeight) * 0.024;
  }

  function playAudio(el, volume = 0.6, fadeIn = 0) {
    if (!el) return;
    try {
      el.volume = fadeIn > 0 ? 0 : volume;
      el.currentTime = 0;
      const p = el.play();
      if (p) p.catch(() => {});
      if (fadeIn > 0) {
        const start = performance.now();
        const step = () => {
          const t = Math.min(1, (performance.now() - start) / (fadeIn * 1000));
          el.volume = t * volume;
          if (t < 1) requestAnimationFrame(step);
        };
        requestAnimationFrame(step);
      }
    } catch (e) {}
  }

  function fadeOutAudio(el, duration = 2) {
    if (!el) return;
    const startVol = el.volume;
    const start = performance.now();
    const step = () => {
      const t = Math.min(1, (performance.now() - start) / (duration * 1000));
      el.volume = startVol * (1 - t);
      if (t < 1) requestAnimationFrame(step);
      else { try { el.pause(); } catch (e) {} }
    };
    requestAnimationFrame(step);
  }

  /* -----------------------------------------------------------
     Engine setup
     ----------------------------------------------------------- */
  const engine = new ParticleEngine('particleCanvas');
  engine.start();

  // Heartbeat driver state
  const hbState = {
    active: false,
    startTime: 0,
    lastBeatIndex: -1,
    period: 1.05,  // seconds
  };

  /** Heartbeat curve: classic lub-dub pattern. */
  function heartbeatCurve(t) {
    if (t < 0) return 0;
    const cycle = t % hbState.period;
    const b1 = Math.exp(-Math.pow((cycle - 0.06) * 14, 2));
    const b2 = 0.55 * Math.exp(-Math.pow((cycle - 0.30) * 12, 2));
    return b1 + b2;
  }

  // Animate heartbeat & emit escape particles.
  function heartbeatTick() {
    if (!hbState.active) { requestAnimationFrame(heartbeatTick); return; }
    const t = (performance.now() - hbState.startTime) / 1000;
    const beat = heartbeatCurve(t);
    engine.pulseFormed(beat);

    // Emit escape sparkles on each beat's leading edge
    const idx = Math.floor(t / hbState.period);
    if (idx !== hbState.lastBeatIndex) {
      hbState.lastBeatIndex = idx;
      engine.emitEscape(centerX(), centerY(), 22);
    }
    requestAnimationFrame(heartbeatTick);
  }
  requestAnimationFrame(heartbeatTick);

  /* -----------------------------------------------------------
     Scene 1 — Black hold
     ----------------------------------------------------------- */
  async function scene1_black() {
    // Hide sections that appear later
    gsap.set('#heartName', { opacity: 0 });
    gsap.set('#heartSubtext', { opacity: 0 });
    gsap.set('#poem', { opacity: 0 });
    gsap.set('#poem .line', { opacity: 0, y: 25 });
    gsap.set('#continueContainer', { opacity: 0 });
    gsap.set('#terminalWindow', { opacity: 0, scale: 0.96 });

    // Fade out preloader
    if (preloader) {
      gsap.to(preloader, {
        opacity: 0, duration: 0.8, ease: 'power2.out',
        onComplete: () => preloader.style.display = 'none'
      });
    }
    // Reveal black fade fully then hold
    gsap.set(blackFade, { opacity: 1 });
    await wait(1000);
  }

  /* -----------------------------------------------------------
     Scene 2 — Terminal boot
     ----------------------------------------------------------- */
  async function scene2_terminal() {
    // Fade black overlay away to reveal terminal
    gsap.to(blackFade, { opacity: 0, duration: 1.2, ease: 'power2.inOut' });
    // Bring terminal in
    gsap.to(terminalWindow, {
      opacity: 1, scale: 1, duration: 1.2, ease: 'power3.out'
    });
    await wait(1000);

    const terminal = new LoveTerminal('terminalContent', { speed: 30 });
    await terminal.run();

    // Small suspenseful pause
    await wait(1800);
    return terminal;
  }

  /* -----------------------------------------------------------
     Scene 3 — White flash + terminal disintegration
     ----------------------------------------------------------- */
  async function scene3_flash(terminal) {
    // WHITE FLASH
    gsap.to(screenFlash, { opacity: 1, duration: 0.12, ease: 'power2.out' });
    await wait(120);

    // Capture terminal rect BEFORE fading it
    const rect = terminal.getRect();

    // Spawn particles from terminal area
    if (rect) {
      const spawnCount = window.matchMedia('(max-width:900px)').matches ? 2200 : 3500;
      engine.spawnFromRect(rect, spawnCount, { speed: 4, hue: 140 });
    }

    // Hide terminal instantly (particles now represent it)
    if (terminalWindow) terminalWindow.style.opacity = '0';
    terminalSection.style.pointerEvents = 'none';

    // Fade flash out
    gsap.to(screenFlash, { opacity: 0, duration: 0.6, ease: 'power2.inOut' });

    // Small hold before explosion
    await wait(200);
  }

  /* -----------------------------------------------------------
     Scene 4 — Galaxy explosion
     ----------------------------------------------------------- */
  async function scene4_galaxy() {
    // Add background star field (orbit mode — won't be pulled by gravity)
    engine.spawnStars(window.matchMedia('(max-width:900px)').matches ? 200 : 400);

    // Explode all non-orbit particles
    engine.explodeAll(centerX(), centerY(), 14);

    // Sound cue
    playAudio(particleRise, 0.55);
    playAudio(bgMusic, 0.0, 4); // start fading in bg music

    // Let galaxy drift
    await wait(3200);
  }

  /* -----------------------------------------------------------
     Scene 5 — Gravity spiral
     ----------------------------------------------------------- */
  async function scene5_gravity() {
    engine.applyGravity(centerX(), centerY(), 0.28);
    await wait(2400);
  }

  /* -----------------------------------------------------------
     Scene 6 — Heart formation
     ----------------------------------------------------------- */
  async function scene6_heart() {
    const scale = heartScale();
    const gen = new HeartGenerator(centerX(), centerY(), scale);
    // Cap targets to available (non-orbit) capacity
    const nonOrbit = engine.pool.active.filter(p => p.mode !== 'orbit').length;
    const count = Math.min(nonOrbit, window.matchMedia('(max-width:900px)').matches ? 6500 : 10000);
    const targets = gen.generate(count);

    engine.formToTargets(targets, 3.4, { hue: 325 });

    // Reduce trail for cleaner heart
    gsap.to(engine, { trailAlpha: 0.14, duration: 1.5 });

    await wait(3800);
  }

  /* -----------------------------------------------------------
     Scene 7 — Heartbeat
     ----------------------------------------------------------- */
  async function scene7_heartbeat() {
    playAudio(heartbeatAudio, 0.55);
    hbState.active = true;
    hbState.startTime = performance.now();
    hbState.lastBeatIndex = -1;

    // Ambient hold
    await wait(4200);
  }

  /* -----------------------------------------------------------
     Scene 8 — Name reveal (TRIVENI)
     ----------------------------------------------------------- */
  async function scene8_name() {
    // Build TRIVENI text targets
    const fontSize = Math.min(200, Math.max(60, Math.floor(window.innerWidth * 0.10)));
    const textGen = new TextGenerator({
      word: 'TRIVENI',
      fontSize,
      fontFamily: '"Poppins", sans-serif',
      fontWeight: 700,
      letterSpacing: Math.floor(fontSize * 0.08),
      centerX: centerX(),
      centerY: centerY(),
      density: fontSize > 140 ? 5 : 4,
    });
    const nameTargets = textGen.generate();

    // Snapshot current heart positions so we can rebuild the heart later
    const heartSnapshot = engine.pool.active
      .filter(p => p.mode === 'breathe')
      .map(p => ({ x: p.hx, y: p.hy }));

    // Move a portion of formed particles into the name shape
    // (keeps the rest as the surrounding heart)
    engine.rearrangeTo(nameTargets, 2.6, { hue: 340 });

    // Fade in the text-shadow "TRIVENI" label overlay for extra bloom
    gsap.to(heartName, {
      opacity: 0.85,
      duration: 1.6,
      delay: 1.2,
      ease: 'power2.out',
      onStart: () => { heartName.textContent = 'TRIVENI'; }
    });
    gsap.to(heartSubtext, {
      opacity: 0.75,
      duration: 1.2,
      delay: 2.4,
      ease: 'power2.out',
      onStart: () => { heartSubtext.textContent = 'my forever'; }
    });

    // Hold this magical moment
    await wait(6500);

    // Rebuild heart around the name — send name particles back to heart positions.
    // We use the snapshot to give surrounding particles fresh heart targets.
    if (heartSnapshot.length > 0) {
      // Shuffle snapshot so redistribution feels organic
      const shuffled = heartSnapshot.slice().sort(() => Math.random() - 0.5);
      engine.rearrangeTo(shuffled, 2.8, { hue: 325 });
    }

    // Fade the overlay label out gradually as the poem approaches
    gsap.to([heartName, heartSubtext], {
      opacity: 0, duration: 2.2, delay: 1.8, ease: 'power2.inOut'
    });

    await wait(4200);
  }

  /* -----------------------------------------------------------
     Scene 9 — Poem
     ----------------------------------------------------------- */
  async function scene9_poem() {
    // Fade the heartbeat + darken bloom slightly to focus on text
    gsap.to(engine, { trailAlpha: 0.22, duration: 1.5 });

    gsap.to(poem, { opacity: 1, duration: 1.2, ease: 'power2.out' });

    for (let i = 0; i < poemLines.length; i++) {
      const line = poemLines[i];
      gsap.to(line, {
        opacity: 1,
        y: 0,
        duration: 1.4,
        ease: 'power3.out'
      });
      await wait(i === poemLines.length - 1 ? 2400 : 1400);
    }

    // Hold poem
    await wait(2600);
  }

  /* -----------------------------------------------------------
     Scene 10 — Continue button
     ----------------------------------------------------------- */
  async function scene10_continue() {
    continueBox.style.pointerEvents = 'auto';
    gsap.to(continueBox, {
      opacity: 1,
      duration: 1.4,
      ease: 'power2.out'
    });

    continueBtn.addEventListener('click', () => {
      // Ease everything out
      gsap.to([poem, continueBox], { opacity: 0, duration: 0.6 });
      gsap.to(engine, { trailAlpha: 0.35, duration: 1 });
      fadeOutAudio(bgMusic, 2);
      fadeOutAudio(heartbeatAudio, 1.5);

      gsap.to(blackFade, {
        opacity: 1,
        duration: 1.6,
        ease: 'power2.inOut',
        onComplete: () => {
          // Navigate to next chapter (adjust as needed)
          try { window.location.href = 'final.html'; } catch (e) {}
        }
      });
    }, { once: true });
  }

  /* -----------------------------------------------------------
     Main sequence
     ----------------------------------------------------------- */
  async function run() {
    await scene1_black();
    const terminal = await scene2_terminal();
    await scene3_flash(terminal);
    await scene4_galaxy();
    await scene5_gravity();
    await scene6_heart();
    await scene7_heartbeat();
    await scene8_name();
    await scene9_poem();
    await scene10_continue();
  }

  // Start after DOM ready
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', run);
  } else {
    run();
  }

  /* -----------------------------------------------------------
     Global resize handling — keeps heart centered
     ----------------------------------------------------------- */
  window.addEventListener('resize', () => {
    // Renderer already handles its own resize.
    // We just re-center gravity point for physics.
    engine.physics.setGravity(centerX(), centerY(), engine.physics.gravityPoint.strength);
  });

})();