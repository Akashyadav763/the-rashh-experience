/* ---------------- DATA ---------------- */

const questions = [
  {
    q: "Are you really a human?",
    opts: [
      { label: "Yes", reply: `🤖 ERROR 404 — Human not found.<br>We found an angel instead.<br><span class="telugu">Rashh... abaddham cheppadam manchidi kaadhu.</span> 😌✨`, shake:true },
      { label: "No", reply: `🤖 Good. Honesty detected.<br>Angel status confirmed before the test even started.<br>Proceeding... 😇` }
    ]
  },
  {
    q: "Who gave you permission to be this cute?",
    opts: [
      { label: "👨‍👩‍👧 My Parents", reply: `🤖 Complaint registered.<br>We have filed a case on ur parents for creating someone dangerously adorable.<br>Case under investigation. ⚖️` },
      { label: "😇 God", reply: `🤖 Makes sense.<br>Even heaven forgot to put a warning label on you.<br>Complaint rejected. 🙏` },
      { label: "🤭 It's a Secret", reply: `🤖 Classified? Nice try.<br><span class="telugu">Rashh... secrets and you?</span><br>We'll find out soon. 📂` },
      { label: "😂 I don't know", reply: `🤖 Scientists officially gave up.<br>Final report: <span class="hl">"It's just Rashh."</span>` }
    ]
  },
  {
    q: "How many hearts have you stolen?",
    opts: [
      { label: "None", reply: `🤖 Lie detector exploded.<br>Even Akash's heart raised an objection. 🚨` },
      { label: "A Few", reply: `🤖 "A few" has been updated to <span class="hl">Too many to count.</span> 📊` },
      { label: "Lost Count", reply: `🤖 Database crashed.<br>Heart theft records exceeded storage. 💥`, shake:true },
      { label: "Still Counting", reply: `🤖 Counter has been running...<br>Ever since Akash met you. ⏳❤️` }
    ]
  },
  {
    q: "Do mirrors smile when they see you?",
    opts: [
      { label: "Yes", reply: `🤖 Confirmed.<br>Mari rashh mirror lo chustey navvakapovadamaa??Impossible 🪞😊` },
      { label: "No", reply: `🤖 Suspicious.<br>Mirrors usually request selfies. 🚩📸` },
      { label: "Never Asked", reply: `🤖 Assignment received.<br>Go ask one. We'll wait. 🏃‍♀️🪞` }
    ]
  },
  {
    q: "How do you carry all that cuteness?",
    opts: [
      { label: "Practice", reply: `🤖 Impressive.<br>Can Akash join your training sessions? 📘😏` },
      { label: "Magic", reply: `🤖 Black magic detected.<br>Poor Akash never stood a chance. 🪄🚨` },
      { label: "Natural Talent", reply: `🤖 That's unfair.<br>Everyone else had to work hard. 😎` },
      { label: "I don't know", reply: `🤖 Mystery solved.<br>It's called <span class="hl">"Being Rashh."</span> 🔍` }
    ]
  },
  {
    q: "If beauty had a password...",
    opts: [
      { label: "Triveni", reply: `🤖 Ofccc.You are.Is that even a question rashh??. 🔓😂` },
      { label: "Rashh", reply: `🤖 Ofccc.You are.Is that even a question rashh??. 🔐😏` },
      { label: "Ask Akash", reply: `🤖 Developer seems suspiciously confident.<br>He told someone named Trivenii ❤️🕵️` },
      { label: "Infinity", reply: `🤖 Accepted!! For rashh,<br>Beauty value exceeds system limits. ♾️` }
    ]
  },
  {
    q: "Who smiles first when Akash sends a message?",
    opts: [
      { label: "Me", reply: `🤖 Honest answer detected.<br>Akash is smiling now too. 😌❤️` },
      { label: "Him", reply: `🤖 Confirmed.<br>He reads your message... then smiles like an idiot. 📱😂` },
      { label: "Both", reply: `🤖 Synchronised happiness detected.<br>Relationship update successful. ❤️📁` },
      { label: "Depends", reply: `🤖 Smart answer.<br>Better hope he doesn't send <span class="hl">"Hmmm."</span> 😅` }
    ]
  }
];

const noResponses = [
  `🤖 Hmm...<br>That answer looks suspicious.<br>Let's try again.`,
  `🤖 You entered <span class="hl">HIS</span> date of birth.<br>Unlocked <span class="hl">HIS</span> Secret Door.<br>Completed <span class="hl">HIS</span> verification.<br>And still saying No?<br>Our AI is confused. 😵`,
  `🤖 Searching for honesty...<br>██████████<br>Result: <span class="hl">Not Found.</span> 🔍`,
  `🤖 Fine.<br>I don't trust you anymore.<br>Changing available answers... 🔧`
];

/* ---------------- STATE ---------------- */

let current = 0; // question index
let noCount = 0;
const card = document.getElementById('card');
const progressEl = document.getElementById('progress');

function renderProgress(stepIndex){
  progressEl.innerHTML = questions.map((_, i) => {
    let cls = 'dot';
    if(i < stepIndex) cls += ' done';
    else if(i === stepIndex) cls += ' active';
    return `<div class="${cls}"></div>`;
  }).join('');
}

/* ---------------- OPENING SCREEN ---------------- */

function renderOpening(){
  progressEl.innerHTML = '';
  card.innerHTML = `
    <div class="alert-title">🚨 SYSTEM ALERT</div>
    <div class="center-text">
      <div class="line">The Secret Door has been unlocked.</div>
      <div class="line dim" id="scanLabel">Scanning Visitor...</div>
      <div class="scan-bar"><div class="scan-fill" id="scanFill"></div></div>
      <div class="scan-pct" id="scanPct">0%</div>
      <div class="line dim" id="l1" style="opacity:0;">Hold on...</div>
      <div class="line dim" id="l2" style="opacity:0;">Only Humans are allowed beyond this point.</div>
      <div class="line dim" id="l3" style="opacity:0;">So...</div>
      <div class="line hl" id="l4" style="opacity:0; font-size:16px;">🤨 What is an Angel doing here?</div>
      <div class="line dim" id="l5" style="opacity:0;">Human Verification is now required.</div>
    </div>
    <button class="btn" id="verifyBtn">Start Verification</button>
  `;
  const fill = document.getElementById('scanFill');
  const pct = document.getElementById('scanPct');
  requestAnimationFrame(() => { fill.style.width = '100%'; });
  let p = 0;
  const iv = setInterval(() => {
    p += 4;
    if(p >= 100){ p = 100; clearInterval(iv); }
    pct.textContent = p + '%';
  }, 1800/25);

  setTimeout(() => {
    ['l1','l2','l3','l4','l5'].forEach((id, i) => {
      setTimeout(() => {
        const el = document.getElementById(id);
        el.style.transition = 'opacity .5s ease';
        el.style.opacity = '1';
      }, i * 450);
    });
    setTimeout(() => {
      document.getElementById('verifyBtn').classList.add('show');
    }, 5 * 450 + 200);
  }, 1900);

  document.getElementById('verifyBtn').onclick = () => {
    current = 0;
    renderQuestion();
  };
}

/* ---------------- QUESTIONS ---------------- */

function renderQuestion(){
  renderProgress(current);
  const item = questions[current];
  card.innerHTML = `
    <div class="qnum">🤖 QUESTION ${current + 1} / ${questions.length}</div>
    <div class="question">${item.q}</div>
    <div class="options" id="opts"></div>
    <div class="typing" id="typing"><span></span><span></span><span></span></div>
    <div class="reply" id="reply"></div>
    <button class="btn" id="nextBtn">Continue →</button>
  `;
  const optsEl = document.getElementById('opts');
  item.opts.forEach((opt, idx) => {
    const btn = document.createElement('button');
    btn.className = 'opt';
    btn.innerHTML = opt.label;
    btn.onclick = () => selectOption(idx);
    optsEl.appendChild(btn);
  });
}

function selectOption(idx){
  const item = questions[current];
  const opt = item.opts[idx];
  document.querySelectorAll('.opt').forEach((el, i) => {
    el.classList.toggle('chosen', i === idx);
    el.disabled = true;
  });

  const typingEl = document.getElementById('typing');
  const replyEl = document.getElementById('reply');
  typingEl.classList.add('show');

  setTimeout(() => {
    typingEl.classList.remove('show');
    replyEl.innerHTML = `<span class="tag">System Response</span>${opt.reply}`;
    replyEl.classList.remove('show', 'shake');
    replyEl.classList.add(opt.shake ? 'shake' : 'show');
    document.getElementById('nextBtn').classList.add('show');
    document.getElementById('nextBtn').onclick = goNext;
  }, 700);
}

function goNext(){
  current++;
  if(current < questions.length){
    renderQuestion();
  } else {
    renderFinalInvestigation();
  }
}

/* ---------------- FINAL INVESTIGATION ---------------- */

function renderFinalInvestigation(swapped){
  progressEl.innerHTML = '';
  const optsHtml = swapped
    ? `<button class="opt" id="optYes">❤️ YES</button><button class="opt" id="optDefinitely">❤️ DEFINITELY YES</button>`
    : `<button class="opt" id="optYes">❤️ Yes</button><button class="opt" id="optNo">😒 No</button>`;

  card.innerHTML = `
    <div class="qnum">🤖 FINAL INVESTIGATION</div>
    <div class="line">One final investigation remains...</div>
    <div class="line dim">Our AI has detected an unusual increase in your heart rate.</div>
    <div class="line dim">Possible reason: someone named...</div>
    <div class="line hl" style="font-size:17px;">Akash. ❤️</div>
    <div class="question" style="margin-top:14px;">Do you like Akash?</div>
    <div class="options" id="opts">${optsHtml}</div>
    <div class="typing" id="typing"><span></span><span></span><span></span></div>
    <div class="reply" id="reply"></div>
    <button class="btn" id="nextBtn">Continue →</button>
  `;

  document.getElementById('optYes').onclick = () => {
    disableFinalOpts();
    showFinalReply(swapped
      ? `🤖 Honesty restored. ✅❤️`
      : `🤖 I knew it.<br>Even before you clicked. 😌❤️`);
  };

  if(swapped){
    document.getElementById('optDefinitely').onclick = () => {
      disableFinalOpts();
      showFinalReply(`🤖 Developer's heart has stopped functioning. 💘💀`);
    };
  } else {
    document.getElementById('optNo').onclick = () => {
      disableFinalOpts();
      noCount++;
      const msg = noResponses[Math.min(noCount - 1, noResponses.length - 1)];
      const typingEl = document.getElementById('typing');
      const replyEl = document.getElementById('reply');
      typingEl.classList.add('show');
      setTimeout(() => {
        typingEl.classList.remove('show');
        replyEl.innerHTML = `<span class="tag">System Response</span>${msg}`;
        replyEl.classList.add('show');
        const btn = document.getElementById('nextBtn');
        btn.classList.add('show');
        btn.textContent = 'Try Again →';
        btn.onclick = () => renderFinalInvestigation(noCount >= 4);
      }, 700);
    };
  }
}

function disableFinalOpts(){
  document.querySelectorAll('#opts .opt').forEach(el => { el.disabled = true; el.classList.add('chosen'); });
}

function showFinalReply(msg){
  const typingEl = document.getElementById('typing');
  const replyEl = document.getElementById('reply');
  typingEl.classList.add('show');
  setTimeout(() => {
    typingEl.classList.remove('show');
    replyEl.innerHTML = `<span class="tag">System Response</span>${msg}`;
    replyEl.classList.add('show');
    const btn = document.getElementById('nextBtn');
    btn.classList.add('show');
    btn.textContent = 'Continue →';
    btn.onclick = renderObservation;
  }, 700);
}

/* ---------------- OBSERVATION + FINAL RESULT ---------------- */

function renderObservation(){
  card.innerHTML = `
    <div class="qnum">🤖 SYSTEM</div>
    <div class="line">One last observation...</div>
    <div class="line dim">Akash...</div>
    <div class="line hl" style="font-size:16px;">You weren't kidding.</div>
    <div class="line hl" style="font-size:16px;">She's really beautiful. ❤️</div>
    <button class="btn show" id="resultBtn">Continue →</button>
  `;
  document.getElementById('resultBtn').onclick = renderFinal;
}

function renderFinal(){
  card.innerHTML = `
    <div class="final">
      <div class="badge" style="margin-bottom:4px;">✅ Verification Complete</div>
      <div class="sub" style="margin-top:14px;">Classified Report</div>
      <div class="stat-row"><span class="stat-label">Name</span><span class="stat-val">Rashh ❤️</span></div>
      <div class="stat-row"><span class="stat-label">Species</span><span class="stat-val">Certified Angel 😇</span></div>
      <div class="stat-row"><span class="stat-label">Beauty Level</span><span class="stat-val">Infinite</span></div>
      <div class="stat-row"><span class="stat-label">Threat Level</span><span class="stat-val" style="text-align:right;">Can steal Akash's heart without trying</span></div>
      <div class="stat-row"><span class="stat-label">Permission</span><span class="stat-val">GRANTED</span></div>
      <div class="seal">🔒 Sealed by AI Security System<br>Signed: Akash's Heart Department</div>
      <button class="btn show" id="continueJourney" style="margin-top:20px;">Continue Journey →</button>
    </div>
  `;
  document.getElementById('continueJourney').onclick = () => {
    window.location.href = 'memories.html';
  };
}

renderOpening();