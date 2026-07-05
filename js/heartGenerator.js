"use strict";

/* ============================================================
   HEART GENERATOR
   Generates mathematical heart coordinates
============================================================ */

class HeartGenerator {

    constructor(cx, cy, scale = 18) {

        this.cx = cx;
        this.cy = cy;
        this.scale = scale;

    }

    /**
     * Generate particle targets
     * @param {number} count
     * @returns {Array<{x:number,y:number}>}
     */
    generate(count = 8000) {

        const points = [];

        const density = Math.ceil(Math.sqrt(count));

        for(let i = 0; i < density; i++){

            const t = (Math.PI * 2 * i) / density;

            const x =
                16 * Math.pow(Math.sin(t),3);

            const y =
                13 * Math.cos(t)
                -5 * Math.cos(2*t)
                -2 * Math.cos(3*t)
                -Math.cos(4*t);

            points.push({

                x:this.cx + x*this.scale,

                y:this.cy - y*this.scale

            });

        }

        /* ------------------------------------
           Fill the inside beautifully
        ------------------------------------- */

        while(points.length < count){

            const p = points[Math.floor(Math.random()*points.length)];

            const r = Math.pow(Math.random(),0.55);

            points.push({

                x:this.cx + (p.x-this.cx)*r,

                y:this.cy + (p.y-this.cy)*r

            });

        }

        /* ------------------------------------
           Shuffle
        ------------------------------------- */

        for(let i=points.length-1;i>0;i--){

            const j=Math.floor(Math.random()*(i+1));

            [points[i],points[j]]=[points[j],points[i]];

        }

        return points;

    }

    /**
     * Change scale during resize
     */

    resize(scale){

        this.scale=scale;

    }

}

window.HeartGenerator = HeartGenerator;