/* =========================================================
   RASH EFFECT — reaction.js
   Wires up: boot sequence, particles, pulse rail, stats meter,
   reaction video reels + cinematic modal, reports, two quick
   interactions, the finale camera reveal, and floating toasts.

   NOTE ON ASSETS (edit these arrays as you add more files):
   - 5 real reaction videos exist: videos/Reaction1.mp4 through
     videos/Reaction5.mp4
   - A 6th slot is left as a placeholder below — add it the same
     way once you have the file (e.g. videos/Reaction6.mp4).
   ========================================================= */

document.addEventListener('DOMContentLoaded', () => {

  /* ============================================================
     DATA — reaction videos + captions
     ============================================================ */
  const REELS = [
    {
      src: 'assets/videos/Reaction1.mp4',
      title: 'When she sends a snap 📸',
      caption: '"Task: Stay calm.\nStatus: Failed."'
    },
    {
      src: 'assets/videos/Reaction2.mp4',
      title: 'When she replies 😊',
      caption: '"I definitely wasn\'t smiling...\n(Yes I was.)"'
    },
    {
      src: 'assets/videos/Reaction3.mp4',
      title: 'When she smiles ❤️',
      caption: '"Out poooo vaduu.Ela tattukovali rashh as."'
    },
    {
      src: 'assets/videos/Reaction4.mp4',
      title: 'The urge to..',
      caption: '"To achieve everything that i dreamed of with ur presence"'
    },
    {
      src: 'assets/videos/Reaction5.mp4',
      title: 'I love too.... 😂',
      caption: '"Irritate you rashh,whether its frndship or love idc!.\nPlease don\'t judge me."'
    },

     {
       src: 'assets/videos/Reaction6.mp4',
       title: 'Average Akash Behaviour Around Rash',
       caption: '"This has been happening for a while now."'
     }
  ];

  const PLACEHOLDER_REEL = {
   
  };

  const TOAST_MESSAGES = [
    '❤️ Smile detected.',
    '📱 New Rash memory unlocked.',
    '😂 Reaction saved successfully.',
    '⚠ Concentration lost.',
    '💌 Heart.exe is responding.',
    '🧸 Calm mode disabled.'
  ];

  /* ============================================================
     AMBIENT PARTICLES — soft dots + a few floating hearts
     ============================================================ */
  function initParticles() {
    const layer = document.getElementById('particles');
    const dotCount = 20;
    const heartCount = 8;

    for (let i = 0; i < dotCount; i++) {
      const p = document.createElement('span');
      p.className = 'particle dot';
      const size = 4 + Math.random() * 8;
      p.style.width = `${size}px`;
      p.style.height = `${size}px`;
      p.style.borderRadius = '50%';
      p.style.left = `${Math.random() * 100}vw`;
      p.style.animationDuration = `${11 + Math.random() * 14}s`;
      p.style.animationDelay = `${Math.random() * 12}s`;
      layer.appendChild(p);
    }

    for (let i = 0; i < heartCount; i++) {
      const h = document.createElement('span');
      h.className = 'particle heart';
      h.textContent = '❤';
      h.style.left = `${Math.random() * 100}vw`;
      h.style.fontSize = `${0.8 + Math.random() * 0.8}rem`;
      h.style.animationDuration = `${14 + Math.random() * 12}s`;
      h.style.animationDelay = `${Math.random() * 14}s`;
      layer.appendChild(h);
    }
  }

  /* ============================================================
     SIGNATURE — EKG pulse rail that tracks scroll progress
     ============================================================ */
  function initPulseRail() {
    const dot = document.getElementById('pulseDot');
    if (!dot) return;

    function update() {
      const scrollTop = window.scrollY;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const ratio = max > 0 ? scrollTop / max : 0;
      const y = ratio * window.innerHeight;
      dot.style.top = `${y}px`;
    }

    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    update();
  }

  /* ============================================================
     BOOT SEQUENCE — access granted -> loading -> archive found
     ============================================================ */
  function initBoot() {
    const boot = document.getElementById('boot');
    const page = document.getElementById('page');

    setTimeout(() => {
      boot.classList.add('fade-out');
      page.hidden = false;
      requestAnimationFrame(() => {
        // trigger reveal observer once page is visible
        initRevealObserver();
      });
    }, 3000);

    setTimeout(() => {
      boot.remove();
    }, 4000);
  }

  /* ============================================================
     STATS METER — animate reaction level to 100%
     ============================================================ */
  function initMeter() {
    const meter = document.getElementById('reactionMeter');
    const statsSection = document.querySelector('.stats-section');
    if (!meter || !statsSection) return;

    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          meter.style.width = '100%';
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.4 });

    observer.observe(statsSection);
  }

  /* ============================================================
     REELS — video cards + cinematic modal popup
     ============================================================ */
  function buildReels() {
    const grid = document.getElementById('reelsGrid');

    REELS.forEach(reel => {
      const card = document.createElement('div');
      card.className = 'reel-card';
      card.innerHTML = `
        <div class="reel-thumb" role="button" tabindex="0" aria-label="Play video: ${reel.title}">
          <video src="${reel.src}" preload="metadata" muted playsinline></video>
          <span class="reel-play"><span class="play-icon">▶</span></span>
        </div>
        <div class="reel-body">
          <p class="reel-title">${reel.title}</p>
          <p class="reel-caption">${reel.caption}</p>
        </div>
      `;
      const thumb = card.querySelector('.reel-thumb');
      thumb.addEventListener('click', () => openVideoModal(reel.src, reel.caption));
      thumb.addEventListener('keypress', (e) => {
        if (e.key === 'Enter' || e.key === ' ') openVideoModal(reel.src, reel.caption);
      });
      grid.appendChild(card);
    });

    // placeholder card for the 6th reaction, until it's uploaded
    const placeholder = document.createElement('div');
    placeholder.className = 'reel-card is-placeholder';
    placeholder.innerHTML = `
      <div class="reel-thumb"><span class="placeholder-mark">footage pending</span></div>
      <div class="reel-body">
        <p class="reel-title">${PLACEHOLDER_REEL.title}</p>
        <p class="reel-caption">${PLACEHOLDER_REEL.caption}</p>
      </div>
    `;
    grid.appendChild(placeholder);
  }

  function openVideoModal(src, caption) {
    const modal = document.getElementById('videoModal');
    const videoEl = document.getElementById('modalVideo');
    const captionEl = document.getElementById('modalCaption');
    videoEl.src = src;
    captionEl.textContent = caption.replace(/"/g, '');
    modal.classList.add('open');
    modal.setAttribute('aria-hidden', 'false');
    videoEl.play().catch(() => {});
  }

  function closeVideoModal() {
    const modal = document.getElementById('videoModal');
    const videoEl = document.getElementById('modalVideo');
    videoEl.pause();
    videoEl.removeAttribute('src');
    videoEl.load();
    modal.classList.remove('open');
    modal.setAttribute('aria-hidden', 'true');
  }

  function initModal() {
    document.getElementById('modalClose').addEventListener('click', closeVideoModal);
    document.getElementById('modalBackdrop').addEventListener('click', closeVideoModal);
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') closeVideoModal();
    });
  }

  /* ============================================================
     SCROLL REVEALS
     ============================================================ */
  function initRevealObserver() {
    const targets = document.querySelectorAll('.reveal, .reel-card');
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('in-view');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

    targets.forEach(el => observer.observe(el));
  }

  /* ============================================================
     TOASTS — random floating notifications while scrolling
     ============================================================ */
  function initToasts() {
    function showToast() {
      const layer = document.getElementById('toastLayer');
      const toast = document.createElement('div');
      toast.className = 'toast';
      toast.textContent = TOAST_MESSAGES[Math.floor(Math.random() * TOAST_MESSAGES.length)];
      layer.appendChild(toast);
      setTimeout(() => toast.remove(), 3000);
    }

    let scheduled = false;
    window.addEventListener('scroll', () => {
      if (scheduled) return;
      scheduled = true;
      setTimeout(() => {
        if (Math.random() < 0.35) showToast();
        scheduled = false;
      }, 1200);
    }, { passive: true });
  }

  /* ============================================================
     INTERACTIONS — two quick yes/no exchanges
     ============================================================ */
  function initInteraction1() {
    const card = document.getElementById('interact1');
    const answerEl = document.getElementById('interact1Answer');
    card.querySelectorAll('.choice-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const choice = btn.dataset.choice;
        answerEl.textContent = choice === 'yes'
          ? 'Nice joke 😂\nWatch the videos again.'
          : 'Good.\nBecause every reaction here is real.';
      });
    });
  }

  function initInteraction2() {
    const card = document.getElementById('interact2');
    const answerEl = document.getElementById('interact2Answer');
    card.querySelectorAll('.choice-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const choice = btn.dataset.choice;
        if (choice === 'yes') {
          answerEl.textContent = 'Calculating...';
          setTimeout(() => { answerEl.textContent = 'Calculating...\n\nImpossible.'; }, 900);
        } else {
          answerEl.textContent = 'Correct Answer 😌';
        }
      });
    });
  }

  /* ============================================================
     FINALE — reveal button -> searching -> camera -> result -> continue
     ============================================================ */
  function initFinale() {
    const finale = document.getElementById('finale');
    let started = false;

    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting && !started) {
          started = true;
          finale.classList.add('in-view');
          showRevealStage();
          observer.unobserve(finale);
        }
      });
    }, { threshold: 0.3 });

    observer.observe(finale);
  }

  function showRevealStage() {
    const stage = document.getElementById('finaleStage');
    stage.innerHTML = `<button class="reveal-btn" id="revealBtn">Reveal Answer ❤️</button>`;
    document.getElementById('revealBtn').addEventListener('click', startSearchingStage);
  }

  function startSearchingStage() {
    const stage = document.getElementById('finaleStage');
    stage.innerHTML = `<div class="searching-lines" id="searchLines"></div>`;
    const container = document.getElementById('searchLines');
    const lines = ['Searching...', 'Comparing memories...', 'Processing...'];
    const stepMs = 900;

    lines.forEach((text, i) => {
      setTimeout(() => {
        const p = document.createElement('p');
        p.className = 'searching-line';
        p.textContent = text;
        container.appendChild(p);

        if (i === 0) {
          const track = document.createElement('div');
          track.className = 'progress-track';
          track.innerHTML = '<div class="progress-fill" id="progFill"></div>';
          container.appendChild(track);
          requestAnimationFrame(() => {
            const fill = document.getElementById('progFill');
            if (fill) fill.style.width = '100%';
          });
        }
      }, i * stepMs);
    });

    setTimeout(requestCameraStage, lines.length * stepMs + 700);
  }

  async function requestCameraStage() {
    const stage = document.getElementById('finaleStage');

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user' } });

      stage.innerHTML = `
        <div class="camera-frame" id="cameraFrame">
          <video id="cameraVideo" autoplay playsinline muted></video>
          <div class="scan-line"></div>
        </div>
      `;

      const videoEl = document.getElementById('cameraVideo');
      videoEl.srcObject = stream;

      setTimeout(() => showResultStage(stream), 3000);

    } catch (err) {
      // camera denied or unavailable — fall back gracefully, no dead end
      stage.innerHTML = `
        <p class="camera-error">Couldn't open the camera, but the answer didn't change. 💗</p>
        <button class="reveal-btn" id="fallbackBtn">See the answer anyway</button>
      `;
      document.getElementById('fallbackBtn').addEventListener('click', () => showResultStage(null));
    }
  }

  function showResultStage(stream) {
    const stage = document.getElementById('finaleStage');
    const resultBlock = document.createElement('div');
    resultBlock.innerHTML = `
      <h3 class="result-heading">❤️ MATCH FOUND ❤️</h3>
      <p class="result-sub">There you are.</p>
    `;
    stage.appendChild(resultBlock);

    setTimeout(() => showCaseClosedStage(stream), 5000);
  }

  function showCaseClosedStage(stream) {
    if (stream) stream.getTracks().forEach(track => track.stop());
    const stage = document.getElementById('finaleStage');
    const closedBlock = document.createElement('div');
    closedBlock.innerHTML = `
      <p class="case-closed">❤️ Case Closed.<br>Primary Cause Identified.</p>
      <a href="#" class="continue-btn" id="continueBtn">Continue →</a>
    `;
    stage.appendChild(closedBlock);

    document.getElementById('continueBtn').addEventListener('click', (e) => {
      e.preventDefault();
      window.location.href = 'letter.html';
      // hand this off to wherever your story goes next —
      // point it at the next page once that page exists.
    });
  }

  /* ============================================================
     INIT
     ============================================================ */
  initParticles();
  initPulseRail();
  buildReels();
  initModal();
  initMeter();
  initToasts();
  initInteraction1();
  initInteraction2();
  initFinale();
  initBoot();

});