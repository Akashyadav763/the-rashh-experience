"use strict";

/* ============================================================
   TEXT GENERATOR
   Converts text into particle coordinates
============================================================ */

class TextGenerator {

    constructor(options = {}){

        this.word = options.word || "TRIVENI";

        this.fontSize = options.fontSize || 180;

        this.fontFamily = options.fontFamily || "Poppins";

        this.fontWeight = options.fontWeight || "700";

        this.letterSpacing = options.letterSpacing || 0;

        this.centerX = options.centerX || window.innerWidth / 2;

        this.centerY = options.centerY || window.innerHeight / 2;

        this.density = options.density || 4;

        this.canvas = document.createElement("canvas");

        this.ctx = this.canvas.getContext("2d");

    }

    generate(){

        const canvas = this.canvas;
        const ctx = this.ctx;

        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;

        ctx.clearRect(0,0,canvas.width,canvas.height);

        ctx.fillStyle = "#ffffff";

        ctx.textAlign = "center";
        ctx.textBaseline = "middle";

        ctx.font =
            `${this.fontWeight} ${this.fontSize}px ${this.fontFamily}`;

        ctx.fillText(
            this.word,
            this.centerX,
            this.centerY
        );

        const img = ctx.getImageData(
            0,
            0,
            canvas.width,
            canvas.height
        ).data;

        const points = [];

        for(let y=0;y<canvas.height;y+=this.density){

            for(let x=0;x<canvas.width;x+=this.density){

                const alpha =
                    img[(y*canvas.width+x)*4+3];

                if(alpha>100){

                    points.push({

                        x,
                        y

                    });

                }

            }

        }

        return points;

    }

    setWord(word){

        this.word = word;

    }

    resize(cx,cy,fontSize){

        this.centerX = cx;

        this.centerY = cy;

        this.fontSize = fontSize;

    }

}

window.TextGenerator = TextGenerator;