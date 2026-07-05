if ('scrollRestoration' in history) {
    history.scrollRestoration = 'manual';
}
window.scrollTo(0, 0);

const CORRECT_PASSWORD = "02042006"; // <-- change this to her actual DOB, e.g. "14022005"

const stars = document.getElementById("stars");
const hearts = document.getElementById("hearts");
const confetti = document.getElementById("confetti");
const secretWrap = document.getElementById("secretWrap");
const doorContainer = document.getElementById("doorContainer");
const passwordInput = document.getElementById("password");
const unlockBtn = document.getElementById("unlock");
const messageEl = document.getElementById("message");
const hintText = document.getElementById("hintText");
const attemptsHud = document.getElementById("attemptsHud");
const continueBtn = document.getElementById("continueBtn");
const bgMusic = document.getElementById("bgMusic");
const musicPrompt = document.getElementById("musicPrompt");

let attempts = 0;

const wrongMessages = [
    "You're trying to outsmart Akash? Good luck. 😂",
    "Awwwww,Even the moon looked away in disappointment. 🌙",
    "Only intelligent minds can debug this. Are you one of them?",
];

let lastMsgIndex = -1;

function randomWrongMessage(){
    let i;
    do{
        i = Math.floor(Math.random() * wrongMessages.length);
    } while(i === lastMsgIndex && wrongMessages.length > 1);
    lastMsgIndex = i;
    return wrongMessages[i];
}

function normalize(str){
    return str.trim().toLowerCase().replace(/[\s\-\/]/g, "");
}

window.onload = function(){
    createStars();
    createHearts();
    secretWrap.style.transition = "1.8s ease";
    secretWrap.style.opacity = "1";
    attemptAutoplay();
};

unlockBtn.onclick = attemptUnlock;

passwordInput.addEventListener("keydown", (e) => {
    if(e.key === "Enter") attemptUnlock();
});

function attemptUnlock(){
    const guess = normalize(passwordInput.value);
    const answer = normalize(CORRECT_PASSWORD);

    if(guess.length === 0){
        showMessage("You have to actually type something. The door is waiting. 😏", "wrong");
        return;
    }

    if(guess === answer){
        unlockDoor();
    }else{
        attempts++;
        wrongAttempt();
    }
}

function wrongAttempt(){
    doorContainer.classList.remove("shake");
    requestAnimationFrame(() => doorContainer.classList.add("shake"));

    showMessage(randomWrongMessage(), "wrong");

    attemptsHud.textContent = attempts === 1
        ? "Attempt #1. The door is watching."
        : `Attempt #${attempts}. It's really not that hard.`;

    passwordInput.value = "";
    passwordInput.focus();

    if(attempts >= 4){
        hintText.classList.add("show");
    }
}

function unlockDoor(){
    doorContainer.classList.remove("shake");
    doorContainer.classList.add("open");
    secretWrap.classList.add("unlocked");

    showMessage("Congratss rashh!!Nak telsu rashh nuv intelligent ani.You may enter rashh... ❤️", "right");

    passwordInput.disabled = true;
    unlockBtn.disabled = true;
    unlockBtn.style.opacity = ".5";
    unlockBtn.style.cursor = "default";
    attemptsHud.textContent = "";

    setTimeout(() => {
        continueBtn.classList.add("show");
    }, 900);

    launchConfetti();
}

function showMessage(text, type){
    messageEl.textContent = text;
    messageEl.classList.remove("wrong", "right");
    void messageEl.offsetWidth;
    messageEl.classList.add(type);
}

continueBtn.onclick = function(){
    document.body.style.transition = "1s";
    document.body.style.opacity = "0";
    setTimeout(() => {
        window.location.href = "question.html";
    }, 1000);
};

function createStars(){
    for(let i = 0; i < 150; i++){
        const star = document.createElement("div");
        star.style.position = "absolute";
        star.style.width = "2px";
        star.style.height = "2px";
        star.style.borderRadius = "50%";
        star.style.background = "white";
        star.style.left = Math.random() * 100 + "vw";
        star.style.top = Math.random() * 100 + "vh";
        star.style.opacity = Math.random();
        star.style.animation = "twinkle " + (2 + Math.random() * 4) + "s infinite";
        stars.appendChild(star);
    }
}

function createHearts(){
    setInterval(() => {
        const heart = document.createElement("div");
        heart.innerHTML = "❤️";
        heart.style.position = "absolute";
        heart.style.left = Math.random() * 100 + "vw";
        heart.style.bottom = "-30px";
        heart.style.fontSize = (18 + Math.random() * 15) + "px";
        heart.style.opacity = ".9";
        heart.style.transition = "8s linear";
        hearts.appendChild(heart);
        setTimeout(() => {
            heart.style.transform = "translateY(-120vh) rotate(360deg)";
        }, 100);
        setTimeout(() => {
            heart.remove();
        }, 8500);
    }, 1800);
}

function launchConfetti(){
    const symbols = ["❤️", "✨", "🎉", "💛"];
    for(let i = 0; i < 40; i++){
        setTimeout(() => {
            const piece = document.createElement("div");
            piece.innerHTML = symbols[Math.floor(Math.random() * symbols.length)];
            piece.style.position = "absolute";
            piece.style.left = Math.random() * 100 + "vw";
            piece.style.top = "-30px";
            piece.style.fontSize = (14 + Math.random() * 18) + "px";
            piece.style.opacity = "1";
            piece.style.transition = "2.5s ease-in";
            confetti.appendChild(piece);
            setTimeout(() => {
                piece.style.transform = `translateY(110vh) rotate(${Math.random() * 720 - 360}deg)`;
                piece.style.opacity = "0";
            }, 50);
            setTimeout(() => piece.remove(), 3000);
        }, i * 40);
    }
}

// ---- MUSIC HANDLING ----
function attemptAutoplay(){
    bgMusic.volume = 0.6;
    const playPromise = bgMusic.play();
    if(playPromise !== undefined){
        playPromise.then(() => {
            musicPrompt.classList.add("hidden");
        }).catch(() => {
            musicPrompt.classList.remove("hidden");
        });
    }
}

function startMusic(){
    bgMusic.volume = 0.6;
    bgMusic.play().then(() => {
        musicPrompt.classList.add("hidden");
    }).catch(() => {
        // still blocked, prompt stays visible
    });
}

musicPrompt.addEventListener("click", startMusic);
document.addEventListener("click", startMusic, { once: true });