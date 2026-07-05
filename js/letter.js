/* =========================================================
   A LETTER, UNDER THE STARS — letter.js
   Wires up: night sky (stars/fireflies/bokeh), the "tap to
   begin" gate (also unlocks audio), envelope-opening intro,
   a fountain-pen typewriter that writes the letter in, a
   skip control, and a gentle music fade-in with mute toggle.

   NOTE ON ASSETS:
   - The letter text below is a placeholder — edit the
     LETTER_PARAGRAPHS and SIGNATURE constants to write your
     own words.
   - Music is NOT included. Add your own royalty-free or
     licensed track at audio/letter_theme.mp3 (never a
     copyrighted commercial song). If the file is missing,
     the page still works — it just plays silently.
   ========================================================= */

document.addEventListener('DOMContentLoaded', () => {

  // Lets the page-level fade-in (see .page-fade-target in letter.css)
  // actually happen, instead of leaving the body stuck at opacity: 0.
  requestAnimationFrame(() => document.body.classList.add('loaded'));

  /* ============================================================
     THE LETTER — edit this to write your own words
     ============================================================ */
  const LETTER_PARAGRAPHS = [
    "Dear Rashh,",
    "Kadu kadu...", "Oyy rashh,",
    "I don't know exactly when it happened. There wasn't one single moment I can point to and say, \"there — that's where it started.\" It was quieter than that. It crept in somewhere between a hundred small things: the way you laugh , the way you walk,the way you smile  with that pure innocence ,the way an ordinary day feels different just because you were part of it.",
    "It will be weird if i say this thing,but that extra teeth when you smile makes ur smile some more beautiful from others. I keep every version of you I've been lucky enough to see — the sleepy one, the overexcited one, the one who pretends she isn't smiling, noticing . I've built a whole little world out of memories of you, and somehow you keep giving me more to add to it.",
    "So this is just me, saying it plainly, without a punchline this time: thank you for existing rashh. I hope my frnd keeps aside her ego that brings back my frnd to me.",
    "Whatever this is, I don't know what this feeling is. But, I don't want it to stop rashh!!!!I just love u....The entire youuuu....., not the relation or something else,every single portion and evry single angle of you",
    "And Don't ever think in a way that you are alone. I'm always here to disturb you.",
    "And whenever you felt that you are never loved by anyone, then remember there is a person called akash, and As long as he exist, you will be someone's favorite person only!!",
    "Idk what's ur exact feeling rn. But these are my words rashh!!! "
  ];

  const SIGNATURE = "With Love, Akash";

  /* ============================================================
     NIGHT SKY — stars, fireflies, soft bokeh
     ============================================================ */
  function initNightSky() {
    const starsLayer = document.getElementById('starsLayer');
    const firefliesLayer = document.getElementById('firefliesLayer');
    const bokehLayer = document.getElementById('bokehLayer');

    // stars
    const starCount = 90;
    for (let i = 0; i < starCount; i++) {
      const s = document.createElement('span');
      s.className = 'star';
      const size = 1 + Math.random() * 2;
      s.style.width = `${size}px`;
      s.style.height = `${size}px`;
      s.style.left = `${Math.random() * 100}vw`;
      s.style.top = `${Math.random() * 100}vh`;
      s.style.animationDuration = `${2.5 + Math.random() * 3.5}s`;
      s.style.animationDelay = `${Math.random() * 4}s`;
      starsLayer.appendChild(s);
    }

    // fireflies
    const fireflyCount = 14;
    for (let i = 0; i < fireflyCount; i++) {
      const f = document.createElement('span');
      f.className = 'firefly';
      f.style.left = `${Math.random() * 100}vw`;
      f.style.top = `${40 + Math.random() * 55}vh`;
      f.style.setProperty('--fx', `${(Math.random() - 0.5) * 120}px`);
      f.style.setProperty('--fy', `${-(20 + Math.random() * 60)}px`);
      f.style.setProperty('--fx2', `${(Math.random() - 0.5) * 160}px`);
      f.style.setProperty('--fy2', `${-(60 + Math.random() * 100)}px`);
      f.style.animationDuration = `${8 + Math.random() * 8}s`;
      f.style.animationDelay = `${Math.random() * 10}s`;
      firefliesLayer.appendChild(f);
    }

    // soft bokeh
    const bokehCount = 12;
    for (let i = 0; i < bokehCount; i++) {
      const b = document.createElement('span');
      b.className = 'bokeh-dot';
      const size = 20 + Math.random() * 46;
      b.style.width = `${size}px`;
      b.style.height = `${size}px`;
      b.style.left = `${Math.random() * 100}vw`;
      b.style.bottom = `-${40 + Math.random() * 40}px`;
      b.style.animationDuration = `${16 + Math.random() * 16}s`;
      b.style.animationDelay = `${Math.random() * 14}s`;
      bokehLayer.appendChild(b);
    }
  }

  /* ============================================================
     MUSIC — gentle fade-in after the person interacts, plus toggle
     ============================================================ */
  const audio = document.getElementById('letterAudio');
  const muteToggle = document.getElementById('muteToggle');
  const muteLabel = document.getElementById('muteLabel');
  let musicOn = true;

  function fadeAudioIn(targetVolume = 0.55, durationMs = 3500) {
    if (!audio) return;
    audio.volume = 0;
    const playPromise = audio.play();
    if (playPromise && playPromise.catch) playPromise.catch(() => {});

    const steps = 30;
    const stepTime = durationMs / steps;
    let step = 0;
    const interval = setInterval(() => {
      step++;
      audio.volume = Math.min(targetVolume, (targetVolume * step) / steps);
      if (step >= steps) clearInterval(interval);
    }, stepTime);
  }

  function initMuteToggle() {
    muteToggle.hidden = false;
    muteToggle.addEventListener('click', () => {
      musicOn = !musicOn;
      if (!audio) return;
      audio.muted = !musicOn;
      muteToggle.setAttribute('aria-pressed', String(!musicOn));
      muteLabel.textContent = musicOn ? 'unmute' : 'mute';
      muteToggle.firstChild.textContent = musicOn ? '🔈 ' : '🔇 ';
    });
  }

  /* ============================================================
     BEGIN GATE — the movie's opening beat, and the audio unlock
     ============================================================ */
  function initBeginGate() {
    const gate = document.getElementById('beginGate');
    const beginBtn = document.getElementById('beginBtn');
    const scene = document.getElementById('scene');

    beginBtn.addEventListener('click', () => {
      gate.classList.add('fade-out');
      scene.hidden = false;
      fadeAudioIn();
      initMuteToggle();

      setTimeout(() => {
        gate.remove();
        startEnvelopeSequence();
      }, 900);
    }, { once: true });
  }

  /* ============================================================
     ENVELOPE — opens, then hands off to the letter card
     ============================================================ */
  function startEnvelopeSequence() {
    const envelope = document.getElementById('envelope');
    const letterCard = document.getElementById('letterCard');

    setTimeout(() => {
      envelope.classList.add('opening');
    }, 500);

    setTimeout(() => {
      envelope.classList.add('fade-away');
      letterCard.hidden = false;
    }, 1500);

    setTimeout(() => {
      envelope.remove();
      startTypewriter();
    }, 2300);
  }

  /* ============================================================
     TYPEWRITER — fountain pen writes the letter, char by char
     ============================================================ */
  let skipRequested = false;
  let typingTimer = null;

  function initSkipButton() {
    const skipBtn = document.getElementById('skipBtn');
    skipBtn.addEventListener('click', () => {
      skipRequested = true;
    });
  }

  function startTypewriter() {
    initSkipButton();

    const letterBody = document.getElementById('letterBody');
    const letterCard = document.getElementById('letterCard');
    const letterScroll = document.querySelector('.letter-scroll');
    const pen = document.getElementById('pen');
    const skipBtn = document.getElementById('skipBtn');

    // Build the full list of paragraph elements + their target text up front,
    // so a "skip" can just fill them all in instantly.
    const paragraphPlan = LETTER_PARAGRAPHS.map(text => ({ text, isSignature: false }));
    paragraphPlan.push({ text: SIGNATURE, isSignature: true });

    let pIndex = 0;
    let cIndex = 0;
    let currentP = null;

    function delayForChar(ch, isLastOfSentence) {
      if (skipRequested) return 0;
      if (ch === ',') return 160;
      if (ch === '.' || ch === '!' || ch === '?') return isLastOfSentence ? 480 : 220;
      return 22 + Math.random() * 26;
    }

    function positionPen() {
      if (!currentP || !currentP.lastChild) return;
      try {
        const scrollRect = letterScroll.getBoundingClientRect();
        const range = document.createRange();
        range.selectNodeContents(currentP);
        range.collapse(false);
        const rects = range.getClientRects();
        const rect = rects[rects.length - 1];
        if (!rect) return;
        pen.style.left = `${rect.right - scrollRect.left}px`;
        pen.style.top = `${rect.top - scrollRect.top - 4}px`;
        pen.classList.add('visible');
      } catch (e) { /* ignore measurement edge cases */ }
    }

    function autoScroll() {
      const cardRect = letterCard.getBoundingClientRect();
      const penRect = pen.getBoundingClientRect();
      if (penRect.bottom > cardRect.bottom - 60) {
        letterCard.scrollTop += (penRect.bottom - cardRect.bottom + 80);
      }
    }

    function finishInstantly() {
      clearTimeout(typingTimer);
      while (pIndex < paragraphPlan.length) {
        const plan = paragraphPlan[pIndex];
        if (!currentP) {
          currentP = document.createElement('p');
          if (plan.isSignature) currentP.className = 'signature-line';
          letterBody.appendChild(currentP);
        }
        currentP.textContent = plan.text;
        currentP = null;
        pIndex++;
      }
      pen.classList.remove('visible');
      skipBtn.classList.add('is-hidden');
      letterCard.scrollTop = letterCard.scrollHeight;
      document.dispatchEvent(new Event('letter:complete'));
    }

    function typeStep() {
      if (skipRequested) {
        finishInstantly();
        return;
      }

      if (pIndex >= paragraphPlan.length) {
        pen.classList.remove('visible');
        skipBtn.classList.add('is-hidden');
        document.dispatchEvent(new Event('letter:complete'));
        return;
      }

      const plan = paragraphPlan[pIndex];

      if (!currentP) {
        currentP = document.createElement('p');
        if (plan.isSignature) currentP.className = 'signature-line';
        letterBody.appendChild(currentP);
        cIndex = 0;
      }

      if (cIndex < plan.text.length) {
        const ch = plan.text[cIndex];
        currentP.textContent += ch;
        cIndex++;
        positionPen();
        autoScroll();

        const nextCh = plan.text[cIndex];
        const isLastOfSentence = (ch === '.' || ch === '!' || ch === '?') &&
          (nextCh === undefined || nextCh === ' ');
        typingTimer = setTimeout(typeStep, delayForChar(ch, isLastOfSentence));
      } else {
        currentP = null;
        pIndex++;
        typingTimer = setTimeout(typeStep, 620);
      }
    }

    typeStep();
  }

  /* ============================================================
     INIT
     ============================================================ */
  initNightSky();
  initBeginGate();
  initContinueTransition();
});
/* ============================================================
   TRANSITION TO NEXT PAGE (heart.html)
   ============================================================ */
function initContinueTransition() {
  const continueLink = document.getElementById('continueLink');
  if (!continueLink) return;

  continueLink.addEventListener('click', (e) => {
    e.preventDefault();
    const target = continueLink.getAttribute('href'); // "heart.html"

    document.body.classList.add('page-fade-out');

    setTimeout(() => {
      window.location.href = target;
    }, 700); // must match the CSS transition duration below
  });
}