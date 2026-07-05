/* ============================================================
   final.js
   Organized in four independent modules:
   1. Starfield  — the ambient night background
   2. Curtain    — the opening tap that unlocks audio
   3. Narration  — the honest, one-line-at-a-time opening
   4. Quiz       — the funny, personal question sequence
   5. Finale     — the closing reveal
   ============================================================ */

(function () {
  "use strict";

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ============================================================
     1. STARFIELD
     Slow, soft, ambient. Stars twinkle gently, a few warm
     particles drift upward like fireflies.
     ============================================================ */
  const Starfield = (function () {
    const canvas = document.getElementById("sky");
    const ctx = canvas.getContext("2d");
    let width, height, stars, fireflies;
    let warm = false;

    function resize() {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    }

    function makeStars(count) {
      const arr = [];
      for (let i = 0; i < count; i++) {
        arr.push({
          x: Math.random() * width,
          y: Math.random() * height * 0.85,
          r: Math.random() * 1.3 + 0.3,
          baseAlpha: Math.random() * 0.5 + 0.3,
          phase: Math.random() * Math.PI * 2,
          speed: Math.random() * 0.4 + 0.15
        });
      }
      return arr;
    }

    function makeFireflies(count) {
      const arr = [];
      for (let i = 0; i < count; i++) {
        arr.push({
          x: Math.random() * width,
          y: height + Math.random() * height * 0.5,
          r: Math.random() * 1.8 + 1,
          driftX: (Math.random() - 0.5) * 0.15,
          speed: Math.random() * 0.18 + 0.05,
          alpha: Math.random() * 0.5 + 0.2,
          phase: Math.random() * Math.PI * 2
        });
      }
      return arr;
    }

    function init() {
      resize();
      stars = makeStars(Math.min(140, Math.floor((width * height) / 9000)));
      fireflies = makeFireflies(14);
      window.addEventListener("resize", resize);
    }

    function setWarm(on) {
      warm = on;
      if (on && fireflies.length < 40) {
        fireflies = fireflies.concat(makeFireflies(26));
      }
    }

    let t = 0;
    function draw() {
      ctx.clearRect(0, 0, width, height);

      // stars twinkle slowly
      for (const s of stars) {
        const a = s.baseAlpha + Math.sin(t * s.speed + s.phase) * 0.2;
        ctx.beginPath();
        ctx.fillStyle = `rgba(245, 239, 224, ${Math.max(0, a)})`;
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fill();
      }

      // fireflies / warm particles drift upward, slowly
      for (const f of fireflies) {
        f.y -= f.speed * (warm ? 1.6 : 1);
        f.x += f.driftX;
        if (f.y < -10) {
          f.y = height + 10;
          f.x = Math.random() * width;
        }
        const flicker = f.alpha + Math.sin(t * 1.3 + f.phase) * 0.15;
        const color = warm ? "255, 181, 131" : "240, 201, 135";
        ctx.beginPath();
        ctx.fillStyle = `rgba(${color}, ${Math.max(0, flicker)})`;
        ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
        ctx.fill();
      }

      t += 0.01;
      requestAnimationFrame(draw);
    }

    function start() {
      init();
      if (reduceMotion) {
        // draw a single static frame instead of animating forever
        draw = (function (originalDraw) {
          let done = false;
          return function () {
            if (done) return;
            done = true;
            originalDraw();
          };
        })(draw);
      }
      draw();
    }

    return { start, setWarm };
  })();

  /* ============================================================
     2. CURTAIN
     A single tap opens the page and unlocks audio playback
     (required by browsers, and it also just feels like a
     curtain rising).
     ============================================================ */
  const Curtain = (function () {
    const curtain = document.getElementById("curtain");
    const bgm = document.getElementById("bgm");

    function begin() {
      bgm.volume = 0.55;
      bgm.play().catch(() => {
        // if autoplay is blocked for any reason, the show still goes on
      });
      curtain.classList.add("hide");
      curtain.removeEventListener("click", begin);
      setTimeout(() => {
        Narration.start();
      }, 900);
    }

    function init() {
      curtain.addEventListener("click", begin);
    }

    return { init };
  })();

  /* ============================================================
     3. NARRATION
     One honest line at a time. Tapping anywhere advances early;
     otherwise each line lingers on its own before the next
     one quietly takes its place.
     ============================================================ */
  const Narration = (function () {
    const scene = document.getElementById("scene-narration");
    const box = document.getElementById("narrationBox");
    const hint = document.getElementById("narrationHint");

    const lines = [
      "So...",
      "We've finally reached the end.",
      "I've been thinking...",
      "Maybe you'll forget this website after today.",
      "Maybe you'll remember only one scene.",
      "Maybe you'll laugh at how much effort someone spent on this.",
      "And honestly... that's completely okay.",
      "Because this website was never made to impress you.",
      "It wasn't made to be perfect.",
      "It wasn't even made to make you say yes.",
      "It was made for one tiny reason...",
      "I wanted to steal one smile from you.",
      "If that happened...",
      "then every line of code was worth writing."
    ];

    let index = 0;
    let waitTimer = null;
    let advancing = false;

    function showLine(i) {
      box.innerHTML = "";
      const p = document.createElement("p");
      p.className = "narration-line";
      p.textContent = lines[i];
      box.appendChild(p);
      requestAnimationFrame(() => p.classList.add("show"));

      hint.classList.add("show");

      clearTimeout(waitTimer);
      const lingerTime = reduceMotion ? 900 : 2600 + lines[i].length * 35;
      waitTimer = setTimeout(next, lingerTime);
    }

    function next() {
      if (advancing) return;
      advancing = true;
      const current = box.querySelector(".narration-line");
      if (current) current.classList.remove("show");

      setTimeout(() => {
        index++;
        advancing = false;
        if (index < lines.length) {
          showLine(index);
        } else {
          finishNarration();
        }
      }, reduceMotion ? 50 : 700);
    }

    function finishNarration() {
      clearTimeout(waitTimer);
      hint.classList.remove("show");
      scene.removeEventListener("click", handleTap);
      scene.classList.remove("active");
      setTimeout(() => Quiz.start(), 900);
    }

    function handleTap() {
      clearTimeout(waitTimer);
      next();
    }

    function start() {
      document.getElementById("app").classList.add("ready");
      scene.classList.add("active");
      scene.addEventListener("click", handleTap);
      index = 0;
      showLine(index);
    }

    return { start };
  })();

  /* ============================================================
     4. QUIZ
     Funny, personal, interactive.
       - "converge": every option leads to the same q.answer
       - "branch": each option object carries its own answer
       - "escape": a button that dodges before finally giving in
         (kept in the engine in case you want to bring one back)
     ============================================================ */
  const Quiz = (function () {
    const scene = document.getElementById("scene-funny");
    const box = document.getElementById("quizBox");
    const progressEl = document.getElementById("quizProgress");

    const questions = [
      {
        type: "converge",
        lines: [
          "Akash gets out when bowlers bowl a perfect yorker...",
          "Nahhh...",
          "Akash gets out the moment Rashh appears. 😂",
          "True or True?"
        ],
        options: ["🤭 True", "😂 Obviously True"],
        answer: "😂 Out pooo vadu."
      },
      {
        type: "converge",
        lines: [
          "Nuvve andamga untava...",
          "Leka...",
          "Andame nee laa untundaa? 😌"
        ],
        options: ["🌸 Nene", "✨ Andame"],
        answer: "No difference but got to know Rashh=Andam. 😭"
      },
      {
        type: "branch",
        lines: [
          "Night sky lo 2 moons okesari kanipistunnayi... 🌙",
          "One moon...",
          "Inkoti...?"
        ],
        options: [
          { label: "🌙 Chandamama", answer: "No.That's u anta rashh.Moon mama call chesadu 😂" },
          { label: "😌 Rashh", answer: "Correct answer.Mothaniki oppukunnav aithey.NASA ki inform chesam. 🚀" }
        ]
      },
      {
        type: "converge",
        lines: ["Things you don't like about Akash? 👀"],
        options: [
          "😒 Thinks he knows everything.",
          "🙄 Irritates me.",
          "😂 He elevates him."
        ],
        answer: "Developer already knows.Just to make u laugh rashh!! 😭"
      },
      {
        type: "converge",
        lines: ["Akash ni first time chusinappudu..."],
        options: ["🤨 Not a Normal guy.", "😂 Weird fellow."],
        answer: "Correct answer accepted. 😂"
      },
      {
        type: "branch",
        lines: [
          "Be honest...",
          "Ee website complete ayyentha varaku...",
          "Enni sarlu navvav?"
        ],
        options: [
          { label: "😌 Okkasari", answer: "System doesn't believe you. 😂" },
          { label: "😂 Chala sarlu", answer: "That's the right amount. 😄" }
        ]
      }
    ];

    const LINE_STEP = reduceMotion ? 60 : 900;

    let qIndex = 0;

    function clearBox() {
      box.innerHTML = "";
    }

    function updateProgress() {
      progressEl.textContent = `${qIndex + 1} / ${questions.length}`;
    }

    // Returns the list of narration lines for a question, however it was authored
    function getLines(q) {
      return q.lines || [q.question, q.subQuestion].filter(Boolean);
    }

    // How long it takes for all of a question's lines to finish revealing
    function linesDuration(q) {
      return getLines(q).length * LINE_STEP + (reduceMotion ? 50 : 300);
    }

    function buildQuestionText(q) {
      const wrap = document.createElement("div");
      getLines(q).forEach((line, i) => {
        setTimeout(() => {
          const el = document.createElement("p");
          el.className = "quiz-question";
          el.textContent = line;
          wrap.appendChild(el);
          requestAnimationFrame(() => el.classList.add("show"));
        }, i === 0 ? 0 : i * LINE_STEP);
      });
      return wrap;
    }

    function renderConverge(q) {
      clearBox();
      updateProgress();

      const textWrap = buildQuestionText(q);
      box.appendChild(textWrap);

      const optsWrap = document.createElement("div");
      optsWrap.className = "quiz-options";

      const answerEl = document.createElement("p");
      answerEl.className = "quiz-answer";

      const continueBtn = document.createElement("button");
      continueBtn.className = "quiz-continue";
      continueBtn.textContent = qIndex < questions.length - 1 ? "continue" : "continue ❤️";

      function reveal(answerText) {
        Array.from(optsWrap.children).forEach((b) => (b.disabled = true));
        answerEl.textContent = answerText;
        answerEl.classList.add("show");
        setTimeout(() => continueBtn.classList.add("show"), reduceMotion ? 50 : 500);
      }

      // Normalize both "converge" (one shared answer) and "branch"
      // (each option has its own answer) into the same shape
      const opts =
        q.type === "branch"
          ? q.options
          : q.options.map((label) => ({ label, answer: q.answer }));

      opts.forEach((opt) => {
        const btn = document.createElement("button");
        btn.className = "quiz-btn";
        btn.textContent = opt.label;
        btn.addEventListener("click", () => reveal(opt.answer));
        optsWrap.appendChild(btn);
      });

      continueBtn.addEventListener("click", advance);

      setTimeout(() => optsWrap.classList.add("show"), linesDuration(q));

      box.appendChild(optsWrap);
      box.appendChild(answerEl);
      box.appendChild(continueBtn);
    }

    function renderEscape(q) {
      clearBox();
      updateProgress();

      const textWrap = buildQuestionText(q);
      box.appendChild(textWrap);

      const stage = document.createElement("div");
      stage.className = "quiz-stage";

      const yesBtn = document.createElement("button");
      yesBtn.className = "quiz-btn";
      yesBtn.textContent = q.yesLabel;

      const noBtn = document.createElement("button");
      noBtn.className = "quiz-btn secondary";
      noBtn.textContent = q.noLabel;

      let dodgeCount = 0;
      let givenIn = false;

      function giveIn() {
        givenIn = true;
        yesBtn.classList.remove("escaping");
        noBtn.classList.remove("escaping");
        yesBtn.style.left = "";
        yesBtn.style.top = "";
        noBtn.style.left = "";
        noBtn.style.top = "";
        yesBtn.textContent = q.giveInLabel;
        noBtn.textContent = q.giveInLabel;
        yesBtn.onclick = advance;
        noBtn.onclick = advance;
      }

      function dodge() {
        if (givenIn) return;
        dodgeCount++;
        if (dodgeCount > q.escapeSteps.length) {
          giveIn();
          return;
        }
        noBtn.textContent = q.escapeSteps[dodgeCount - 1];
        noBtn.classList.add("escaping");

        const maxLeft = Math.max(0, stage.clientWidth - noBtn.offsetWidth - 10);
        const maxTop = Math.max(0, stage.clientHeight - noBtn.offsetHeight - 10);
        const newLeft = Math.random() * maxLeft;
        const newTop = Math.random() * maxTop;
        noBtn.style.left = newLeft + "px";
        noBtn.style.top = newTop + "px";
      }

      noBtn.addEventListener("click", dodge);
      yesBtn.addEventListener("click", giveIn);

      stage.appendChild(yesBtn);
      stage.appendChild(noBtn);
      box.appendChild(stage);

      // position buttons centered initially, after layout settles
      requestAnimationFrame(() => {
        const midLeft = stage.clientWidth / 2 - 90;
        yesBtn.style.position = "absolute";
        yesBtn.style.left = midLeft + 100 + "px";
        yesBtn.style.top = "60px";
        noBtn.style.position = "absolute";
        noBtn.style.left = midLeft - 100 + "px";
        noBtn.style.top = "60px";
      });
    }

    function renderQuestion() {
      const q = questions[qIndex];
      if (q.type === "escape") {
        renderEscape(q);
      } else {
        renderConverge(q);
      }
    }

    function advance() {
      qIndex++;
      if (qIndex < questions.length) {
        renderQuestion();
      } else {
        finishQuiz();
      }
    }

    function finishQuiz() {
      scene.classList.remove("active");
      setTimeout(() => Finale.start(), 1000);
    }

    function start() {
      qIndex = 0;
      scene.classList.add("active");
      renderQuestion();
    }

    return { start };
  })();

  /* ============================================================
     5. FINALE
     The glow warms, the words slow down, and then it's over.
     ============================================================ */
  const Finale = (function () {
    const scene = document.getElementById("scene-final");
    const glow = document.getElementById("dawn-glow");
    const checkBox = document.getElementById("finalCheck");
    const title = document.getElementById("finalTitle");
    const textBox = document.getElementById("finalText");
    const signature = document.getElementById("finalSignature");
    const punchline = document.getElementById("finalPunchline");
    const bgm = document.getElementById("bgm");

    const checkLines = ["SYSTEM CHECK...", "Loading..."];
    const checklist = ["✔ Smile Detected", "✔ Mission Successful", "✔ Developer Happy"];
    const closingLines = [
      "Ee website ninnu impress cheyyadaniki kaadhu rashh...",
      "Nuvvu navvutunnava ani choodadaniki matrame.",
      "Aa navvu chudataniki emaina chesta. Mission Completed ❤️"
    ];

    const STEP = reduceMotion ? 250 : 900;

    function fadeMusicDown() {
      if (!bgm || bgm.volume === 0) return;
      const step = () => {
        if (bgm.volume > 0.08) {
          bgm.volume = Math.max(0.08, bgm.volume - 0.03);
          setTimeout(step, 250);
        }
      };
      step();
    }

    function addLine(container, text, delay) {
      setTimeout(() => {
        const p = document.createElement("p");
        p.textContent = text;
        container.appendChild(p);
        requestAnimationFrame(() => p.classList.add("show"));
      }, delay);
    }

    function start() {
      scene.classList.add("active");
      glow.classList.add("on");
      Starfield.setWarm(true);
      fadeMusicDown();

      let t = 300;

      checkLines.forEach((line) => {
        addLine(checkBox, line, t);
        t += STEP;
      });

      t += STEP * 0.4;
      checklist.forEach((line) => {
        addLine(checkBox, line, t);
        t += STEP;
      });

      t += STEP * 0.6;
      setTimeout(() => title.classList.add("show"), t);
      t += STEP * 1.3;

      closingLines.forEach((line, i) => {
        addLine(textBox, line, t + i * STEP);
      });
      t += closingLines.length * STEP;

      setTimeout(() => signature.classList.add("show"), t + STEP * 0.6);

      setTimeout(() => {
        punchline.textContent = "Maa Rashh Navvindi Royyyy 😂❤️";
        punchline.classList.add("show");
      }, t + STEP * 0.6 + (reduceMotion ? 400 : 3200));
    }

    return { start };
  })();

  /* ============================================================
     INIT
     ============================================================ */
  window.addEventListener("DOMContentLoaded", () => {
    Starfield.start();
    Curtain.init();
  });
})();