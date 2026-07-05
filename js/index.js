/* ==========================================
   THE RASHHH EXPERIENCE
   SCENE 0
========================================== */

const loadingScreen = document.getElementById("loadingScreen");
const loadingText = document.getElementById("loadingText");

const hero = document.querySelector(".hero");

const moon = document.querySelector(".moon");

const madeFor = document.getElementById("madeFor");
const name = document.getElementById("name");
const subtitle = document.getElementById("subtitle");
const startBtn = document.getElementById("startBtn");

const hearts = document.getElementById("hearts");
const stars = document.getElementById("stars");

const music = new Audio("assets/music/intro.mp3");

music.loop = true;
music.volume = 0.35;


/* ==========================================
   SENTENCES
========================================== */

const messages = [

"Some experiences...",

"are worth waiting for.",

"",

"Koncham navvochu kada rashh...",

"Nuv navvithey chala bavuntav kada.... 😊",

"",

"Someone named akash spent time...",

"creating this...",

"just for you rashh ❤️"

];


/* ==========================================
   PAGE START
========================================== */

/* ==========================================
   PAGE START
========================================== */

window.onload = function(){

    loadingText.innerHTML = `
        <div style="font-size:22px;margin-bottom:20px;">
            🎧 Put on your earphones
        </div>

        <div style="font-size:18px;opacity:.8;">
            Tap anywhere to begin ❤️
        </div>
    `;

    document.body.addEventListener("click", startExperience, { once:true });

}

/* ==========================================
   START EXPERIENCE
========================================== */

async function startExperience(){

    try{

        await music.play();

    }catch(e){

        console.log("Music blocked:",e);

    }

    loadingText.innerHTML="";

    await loadingAnimation();

}


/* ==========================================
   LOADING
========================================== */

async function loadingAnimation(){

    for(let msg of messages){

        loadingText.innerHTML="";

        await typeWriter(msg);

        await wait(1700);

    }

    loadingScreen.style.transition="1.5s";

    loadingScreen.style.opacity="0";

    setTimeout(showScene,1500);

}


/* ==========================================
   TYPE WRITER
========================================== */

async function typeWriter(text){

    loadingText.innerHTML="";

    for(let i=0;i<text.length;i++){

        loadingText.innerHTML+=text.charAt(i);

        await wait(45);

    }

}


/* ==========================================
   SHOW MAIN SCENE
========================================== */

function showScene(){

    loadingScreen.style.display="none";

    hero.style.transition="2s";

    hero.style.opacity="1";

    moon.style.transition="2.5s ease";

    moon.style.top="60px";

    createStars();

    setTimeout(createHearts,800);

    setTimeout(()=>{

        madeFor.style.transition="2s";
        madeFor.style.opacity="1";

    },500);

    setTimeout(()=>{

        name.style.transition="2s";
        name.style.opacity="1";

    },1500);

    setTimeout(()=>{

        subtitle.style.transition="2s";
        subtitle.style.opacity="1";

    },2500);

    setTimeout(()=>{

        startBtn.style.transition="2s";
        startBtn.style.opacity="1";

    },3500);

}


/* ==========================================
   STARS
========================================== */

function createStars(){

    for(let i=0;i<150;i++){

        const star=document.createElement("div");

        star.style.position="absolute";

        star.style.width="2px";

        star.style.height="2px";

        star.style.borderRadius="50%";

        star.style.background="white";

        star.style.left=Math.random()*100+"vw";

        star.style.top=Math.random()*100+"vh";

        star.style.opacity=Math.random();

        star.style.animation=
        "twinkle "+(2+Math.random()*4)+"s infinite";

        stars.appendChild(star);

    }

}


/* ==========================================
   HEARTS
========================================== */

function createHearts(){

    setInterval(()=>{

        const heart=document.createElement("div");

        heart.innerHTML="❤️";

        heart.style.position="absolute";

        heart.style.left=Math.random()*100+"vw";

        heart.style.bottom="-30px";

        heart.style.fontSize=
        (18+Math.random()*15)+"px";

        heart.style.opacity=".9";

        heart.style.transition="8s linear";

        hearts.appendChild(heart);

        setTimeout(()=>{

            heart.style.transform=
            "translateY(-120vh) rotate(360deg)";

        },100);

        setTimeout(()=>{

            heart.remove();

        },8500);

    },1800);

}


/* ==========================================
   WAIT
========================================== */

function wait(ms){

    return new Promise(resolve=>setTimeout(resolve,ms));

}


/* ==========================================
   BUTTON
========================================== */

startBtn.onclick=function(){

    music.volume=0;

    document.body.style.transition="1.2s";

    document.body.style.opacity="0";

    setTimeout(()=>{

        window.location.href="secret.html";

    },1200);

}