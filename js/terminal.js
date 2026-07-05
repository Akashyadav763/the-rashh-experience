"use strict";

/* ============================================================
   LOVE TERMINAL
   Cinematic Hacker Boot Sequence
============================================================ */

class LoveTerminal {

    constructor(containerId, options = {}) {

        this.container = document.getElementById(containerId);

        this.typingSound = document.getElementById("typingSound");
        this.bootSound = document.getElementById("bootSound");

        this.speed = options.speed || 28;
        this.lineDelay = options.lineDelay || 250;

        this.cursor = null;

        this.script = [

            {
                text: "LOVE ENGINE v3.0",
                className: "terminal-highlight",
                speed: 45,
                hold: 700
            },

            { text: "", hold: 250 },

            { text: "Booting Kernel...", hold: 250 },

            { text: "Loading Neural Core...", hold: 300 },

            { text: "Connecting Memory Engine...", hold: 350 },

            { text: "Scanning Galaxy...", hold: 350 },

            { text: "Searching Milky Way...", hold: 300 },

            { text: "Searching Solar System...", hold: 350 },

            { text: "Searching Earth...", hold: 300 },

            { text: "Searching India...", hold: 300 },

            { text: "Searching Andhra Pradesh...", hold: 300 },

            { text: "Searching srikakulam...", hold: 250 },

            { text: "Searching Akash's Heart...", hold: 300 },

            {
                text: "TARGET FOUND",
                className: "terminal-success",
                hold: 700
            },

            {
                text: "TRIVENI",
                className: "terminal-name",
                hold: 1000
            },

            {
                text: "Running Beauty Scan...",
                hold: 350
            },

            {
                progress: true,
                hold: 500
            },

            {
                text: "ERROR",
                className: "terminal-error",
                hold: 500
            },

            {
                text: "Beauty exceeds measurable limits.Mari intha andamaaa....",
                hold: 650
            },

            {
                text: "Switching to Infinity Mode...",
                hold: 650
            },

            {
                text: "Rendering Love...",
                hold: 700
            },

            {
                text: "LOVE ENGINE READY",
                className: "terminal-ready",
                hold: 1500
            }

        ];

        this.injectStyles();

    }

    injectStyles(){

        if(document.getElementById("terminalExtra")) return;

        const style=document.createElement("style");

        style.id="terminalExtra";

        style.innerHTML=`

        .terminal-highlight{

            color:#67ffd9;
            font-weight:bold;
            text-shadow:0 0 15px #67ffd9;

        }

        .terminal-success{

            color:#7dff88;
            font-weight:bold;
            text-shadow:0 0 12px #7dff88;

        }

        .terminal-name{

            color:#ff66cc;
            font-size:1.2em;
            font-weight:bold;
            letter-spacing:5px;

            text-shadow:

            0 0 15px #ff66cc,

            0 0 40px #ff1493;

        }

        .terminal-error{

            color:#ff5050;
            font-weight:bold;
            text-shadow:0 0 10px red;

        }

        .terminal-ready{

            color:#53ff88;
            font-weight:bold;
            text-shadow:0 0 12px #53ff88;

        }

        `;

        document.head.appendChild(style);

    }

    wait(ms){

        return new Promise(resolve=>setTimeout(resolve,ms));

    }

    playTyping(){

        if(!this.typingSound) return;

        try{

            this.typingSound.pause();

            this.typingSound.currentTime=0;

            this.typingSound.volume=.30;

            this.typingSound.play().catch(()=>{});

        }

        catch(e){}

    }

    stopTyping(){

        if(!this.typingSound) return;

        this.typingSound.pause();

    }

    playBoot(){

        if(!this.bootSound) return;

        this.bootSound.volume=.55;

        this.bootSound.currentTime=0;

        this.bootSound.play().catch(()=>{});

    }

    createCursor(line){

        if(this.cursor){

            this.cursor.remove();

        }

        this.cursor=document.createElement("span");

        this.cursor.className="cursor";

        line.appendChild(this.cursor);

    }

    createLine(className=""){

        const div=document.createElement("div");

        div.className="terminal-line "+className;

        this.container.appendChild(div);

        this.container.scrollTop=this.container.scrollHeight;

        this.createCursor(div);

        return div;

    }

    async type(line,text,speed){

        this.playTyping();

        for(let i=0;i<text.length;i++){

            this.cursor.remove();

            line.append(text[i]);

            this.createCursor(line);

            const random=(Math.random()*18)-8;

            await this.wait(speed+random);

        }

        this.stopTyping();

    }

    async loadingBar(line){

        const bar=document.createElement("span");

        line.appendChild(bar);

        this.createCursor(line);

        for(let i=0;i<=20;i++){

            bar.textContent=

            "█".repeat(i)+

            "░".repeat(20-i);

            await this.wait(70);

        }

    }

    async run(){

        this.playBoot();

        for(const step of this.script){

            const line=this.createLine(step.className||"");

            if(step.progress){

                await this.loadingBar(line);

            }

            else if(step.text){

                await this.type(

                    line,

                    step.text,

                    step.speed||this.speed

                );

            }

            await this.wait(step.hold||this.lineDelay);

        }

    }

    getRect(){

        return document

        .getElementById("terminalWindow")

        .getBoundingClientRect();

    }

}