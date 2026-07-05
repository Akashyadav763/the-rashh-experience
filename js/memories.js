/* =========================================================
   RASH'S LITTLE WORLD — memories.js
   Wires up: entry screen, ignition burn intro, particles,
   scrapbook photo board, memory notes, tiny-moments videos,
   scroll reveals, toast popups, and the finale camera reveal.

   NOTE ON ASSETS (edit these arrays as you add more files):
   - 4 real photos exist: images/funny.jpeg, images/Rash1.jpeg,
     images/Rash2.jpeg, images/Rash3.jpeg
   - The hand-drawn sketch is NOT wired in yet — upload it as an
     actual image file (e.g. images/drawing1.jpg) then add it
     back into the PHOTOS array below.
   - 9 real videos exist in videos/ (Rashhh1-7, RashhhHot, RashhhHot2)
   - Video thumbnails are generated from the video's own first
     frame, so no separate thumbnail images are required.
   - Music lives at music/background.mp3 — make sure memories.html's
     <audio> tag src matches that path exactly.
   ========================================================= */

document.addEventListener('DOMContentLoaded', () => {

  /* ============================================================
     DATA — photos, memory notes, videos
     Add more entries here as you upload more files.
     ============================================================ */

  const PHOTOS = [
    {
      src: 'assets/images/funny.jpeg',
      caption: "This one made me smile like an idiot.",
      size: 'lg',
      rotation: '-2.5',
      tape: '4',
      tapeColor: 'var(--blush)',
      isDrawing: false
    },
    {
      src: 'assets/images/Rash1.jpeg',
      caption: "This smile deserves its own frame.",
      size: '',
      rotation: '3',
      tape: '-4',
      tapeColor: 'var(--lavender)',
      isDrawing: false
    },
    {
      src: 'assets/images/Rash2.jpeg',
      caption: "No explanation needed.",
      size: 'sm',
      rotation: '-4',
      tape: '5',
      tapeColor: 'var(--gold)',
      isDrawing: false
    },
    {
      src: 'assets/images/Rash3.jpeg',
      caption: "I still love this one.",
      size: '',
      rotation: '2',
      tape: '-3',
      tapeColor: 'var(--blush)',
      isDrawing: false
    }
    // Add more photos here as you upload them, e.g.:
    // {
    //   src: 'images/drawing1.jpg',
    //   caption: "The one I made with my own two hands, for you.",
    //   size: 'lg',
    //   rotation: '-3',
    //   tape: '4',
    //   tapeColor: 'var(--gold)',
    //   isDrawing: true
    // }
  ];

  // Little notes scattered between the photos
  const NOTES = [
    { icon: '💌', text: "This memory lives rent free." },
    { icon: '🌸', text: "This moment deserved to be saved forever." },
    { icon: '✨', text: "I smiled while adding this." }
  ];

  // Tiny Moments — real uploaded videos, thumbnail = video's own first frame
  const VIDEOS = [
    { src: 'assets/videos/Rashhh1.mp4', label: "Tiny moment #1, rotate: 90" },
    { src: 'assets/videos/Rashhh2.mp4', label: "Tiny moment #2" },
    { src: 'assets/videos/Rashhh3.mp4', label: "Tiny moment #3" },
    { src: 'assets/videos/Rashhh4.mp4', label: "Tiny moment #4, rotate: 90" },
    { src: 'assets/videos/Rashhh5.mp4', label: "Tiny moment #5, rotate: 90" },
    { src: 'assets/videos/Rashhh6.mp4', label: "Tiny moment #6, rotate: 90" },
    { src: 'assets/videos/Rashhh7.mp4', label: "Tiny moment #7, rotate: 90" },
    { src: 'assets/videos/RashhhHot.mp4', label: "You ate and late noo crumbs rashh!!" },
    { src: 'assets/videos/RashhhHot2.mp4', label: "Replayed this way too many times" }
  ];

  const TOAST_MESSAGES = [
    "💖 Memory unlocked",
    "📸 New favourite discovered",
    "🌸 Beautiful moment detected",
    "✨ A little moment saved",
    "💫 Something sweet found"
  ];

  /* ============================================================
     AMBIENT PARTICLES
     ============================================================ */
  function initParticles() {
    const layer = document.getElementById('particles');
    const count = 24;
    for (let i = 0; i < count; i++) {
      const p = document.createElement('span');
      p.className = 'particle';
      const size = 4 + Math.random() * 8;
      p.style.width = `${size}px`;
      p.style.height = `${size}px`;
      p.style.left = `${Math.random() * 100}vw`;
      p.style.animationDuration = `${10 + Math.random() * 14}s`;
      p.style.animationDelay = `${Math.random() * 10}s`;
      layer.appendChild(p);
    }
  }

  /* ============================================================
     BACKGROUND MUSIC TOGGLE
     ============================================================ */
  function initMusicToggle() {
    const btn = document.getElementById('musicToggle');
    const label = document.getElementById('musicToggleLabel');
    const audio = document.getElementById('bgMusic');
    let playing = false;

    btn.addEventListener('click', () => {
      if (!playing) {
        audio.play().catch(() => {}); // ignore autoplay-block errors
        playing = true;
        label.textContent = 'pause music';
        btn.setAttribute('aria-pressed', 'true');
      } else {
        audio.pause();
        playing = false;
        label.textContent = 'play music';
        btn.setAttribute('aria-pressed', 'false');
      }
    });
  }

  /* ============================================================
     ENTRY SCREEN → fades out after a few seconds
     ============================================================ */
  function initEntry() {
    const entry = document.getElementById('entry');
    setTimeout(() => {
      entry.classList.add('fade-out');
    }, 4000);
    return 4000; // hand back the timing so the ignition sequence can sync to it
  }

  /* ============================================================
     IGNITION SEQUENCE
     wrinkle → crack flash → shatter/burn → "Just kidding"
     ============================================================ */
  function initIgnition(entryFadeStart) {
    const frame = document.getElementById('ignitionFrame');
    const img = document.getElementById('ignitionImg');
    const justKidding = document.getElementById('justKidding');
    const scrollHint = document.getElementById('scrollHint');

    const startAt = entryFadeStart + 200;   // start just as the entry begins to fade
    const wrinkleMs = 900;
    const crackMs = 350;
    const burnMs = 1300;

    setTimeout(() => frame.classList.add('wrinkling'), startAt);

    setTimeout(() => {
      frame.classList.remove('wrinkling');
      frame.classList.add('cracking');
    }, startAt + wrinkleMs);

    setTimeout(() => {
      frame.classList.remove('cracking');
      shatterImage(frame, img);
      frame.classList.add('burning');
    }, startAt + wrinkleMs + crackMs);

    setTimeout(() => {
      justKidding.hidden = false;
      scrollHint.hidden = false;
    }, startAt + wrinkleMs + crackMs + burnMs);
  }

  // Slices the image into small tiles and flings/burns them outward
  function shatterImage(frame, img) {
    const rect = frame.getBoundingClientRect();
    const cols = 7;
    const rows = 9;
    const tileW = rect.width / cols;
    const tileH = rect.height / rows;

    const layer = document.createElement('div');
    layer.className = 'shatter-layer';
    layer.style.width = `${rect.width}px`;
    layer.style.height = `${rect.height}px`;

    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const shard = document.createElement('span');
        shard.className = 'shard';
        shard.style.left = `${c * tileW}px`;
        shard.style.top = `${r * tileH}px`;
        shard.style.width = `${tileW}px`;
        shard.style.height = `${tileH}px`;
        shard.style.backgroundImage = `url('${img.src}')`;
        shard.style.backgroundSize = `${rect.width}px ${rect.height}px`;
        shard.style.backgroundPosition = `-${c * tileW}px -${r * tileH}px`;

        const dx = (Math.random() - 0.5) * 320;
        const dy = -Math.random() * 260 - 60; // mostly upward, like embers
        const rot = (Math.random() - 0.5) * 360;
        shard.style.setProperty('--dx', `${dx}px`);
        shard.style.setProperty('--dy', `${dy}px`);
        shard.style.setProperty('--rot', `${rot}deg`);
        shard.style.animationDelay = `${Math.random() * 0.15}s`;

        layer.appendChild(shard);
      }
    }

    frame.appendChild(layer);
    setTimeout(() => layer.remove(), 1500);
  }

  /* ============================================================
     SCRAPBOOK BOARD — photos + memory notes
     ============================================================ */
  function buildBoard() {
    const board = document.getElementById('board');
    let noteIndex = 0;

    PHOTOS.forEach((photo, i) => {
      const fig = document.createElement('figure');
      fig.className = 'polaroid' + (photo.size ? ` size-${photo.size === 'lg' ? 'lg' : 'sm'}` : '') + (photo.isDrawing ? ' is-drawing' : '');
      fig.style.setProperty('--r', `${photo.rotation}deg`);
      fig.style.setProperty('--tape', `${photo.tape}deg`);
      fig.style.setProperty('--tape-color', photo.tapeColor);

      const img = document.createElement('img');
      img.src = photo.src;
      img.alt = photo.caption;
      img.loading = 'lazy';
      fig.appendChild(img);

      const caption = document.createElement('figcaption');
      caption.textContent = photo.caption;
      fig.appendChild(caption);

      if (photo.isDrawing) {
        const badge = document.createElement('span');
        badge.className = 'drawing-badge';
        badge.textContent = '🎨 hand-drawn, just for you';
        fig.appendChild(badge);
      }

      board.appendChild(fig);

      // sprinkle a memory note in every few photos
      if ((i + 1) % 4 === 0 && noteIndex < NOTES.length) {
        board.appendChild(buildNote(NOTES[noteIndex]));
        noteIndex++;
      }
    });

    // drop any leftover notes at the end
    while (noteIndex < NOTES.length) {
      board.appendChild(buildNote(NOTES[noteIndex]));
      noteIndex++;
    }
  }

  function buildNote(note) {
    const div = document.createElement('div');
    div.className = 'memory-note';
    div.style.setProperty('--r', `${(Math.random() * 8 - 4).toFixed(1)}deg`);
    div.innerHTML = `<span class="note-icon">${note.icon}</span><span>${note.text}</span>`;
    return div;
  }

  /* ============================================================
     TINY MOMENTS — video grid + modal player
     Thumbnails are the video's own first frame (preload="metadata"),
     so no separate thumbnail image files are needed.
     ============================================================ */
  function buildVideoGrid() {
    const grid = document.getElementById('videoGrid');

    VIDEOS.forEach(video => {
      const card = document.createElement('div');
      card.className = 'video-card';
      card.tabIndex = 0;
      card.setAttribute('role', 'button');
      card.setAttribute('aria-label', `Play video: ${video.label}`);

    card.innerHTML = `
  <video src="${video.src}" preload="metadata" muted playsinline style="transform: rotate(${video.rotate || 0}deg);"></video>
  <span class="play-badge">▶</span>
  <span class="video-label">${video.label}</span>
`;

      card.addEventListener('click', () => openVideoModal(video.src));
      card.addEventListener('keypress', (e) => {
        if (e.key === 'Enter' || e.key === ' ') openVideoModal(video.src);
      });

      grid.appendChild(card);
    });
  }

  function openVideoModal(src) {
    const modal = document.getElementById('videoModal');
    const videoEl = document.getElementById('modalVideo');
    videoEl.src = src;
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
     SCROLL REVEALS — fade + float in as things enter view
     ============================================================ */
  function initRevealObserver() {
    const targets = document.querySelectorAll('.reveal, .polaroid, .memory-note');
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('in-view');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.15, rootMargin: '0px 0px -40px 0px' });

    targets.forEach(el => observer.observe(el));
  }

  /* ============================================================
     TOAST POPUPS — little unlock notifications while scrolling
     ============================================================ */
  function initToasts() {
    function showToast() {
      const layer = document.getElementById('toastLayer');
      const toast = document.createElement('div');
      toast.className = 'toast';
      toast.textContent = TOAST_MESSAGES[Math.floor(Math.random() * TOAST_MESSAGES.length)];
      layer.appendChild(toast);
      setTimeout(() => toast.remove(), 3000); // matches toastIn+toastOut timing in CSS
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
     FINALE — question → reveal button → searching → camera → result
     ============================================================ */
  function initFinale() {
    const finale = document.getElementById('finale');
    let started = false;

    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting && !started) {
          started = true;
          finale.classList.add('in-view');
          setTimeout(showQuestionStage, 2000);
          observer.unobserve(finale);
        }
      });
    }, { threshold: 0.3 });

    observer.observe(finale);
  }

  function showQuestionStage() {
    const stage = document.getElementById('finaleStage');
    stage.innerHTML = `
      <p class="finale-question">Who makes Akash smile like an idiot?</p>
      <button class="reveal-btn" id="revealBtn">❤️ Reveal Answer</button>
    `;
    document.getElementById('revealBtn').addEventListener('click', startSearchingStage);
  }

  function startSearchingStage() {
    const stage = document.getElementById('finaleStage');
    stage.innerHTML = `<div class="searching-lines" id="searchLines"></div>`;
    const container = document.getElementById('searchLines');
    const lines = ['Searching all the world...', 'Finding answer...', 'Soo...Finallyyy...'];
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
      <h3 class="result-heading">❤️ Enduk Rashh chustunnav ❤️</h3>
      <p class="result-sub">There you are.</p>
    `;
    stage.appendChild(resultBlock);

    setTimeout(() => showContinueStage(stream), 5000);
  }

  function showContinueStage(stream) {
  const stage = document.getElementById('finaleStage');
  const btn = document.createElement('button');
  btn.className = 'continue-btn';
  btn.textContent = 'Continue';
  btn.addEventListener('click', () => {
    if (stream) stream.getTracks().forEach(track => track.stop());
    window.location.href = 'reaction.html';
  });
  stage.appendChild(btn);
}
  /* ============================================================
     INIT — run everything in the right order
     ============================================================ */
  initParticles();
  initMusicToggle();
  buildBoard();
  buildVideoGrid();
  initModal();
  initRevealObserver();
  initToasts();
  initFinale();

  const entryFadeStart = initEntry();
  initIgnition(entryFadeStart);

});