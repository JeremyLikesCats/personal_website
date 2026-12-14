import { Vector2 } from "./Vector2";

const canvas = document.getElementById("cat-particle-simulation");
const ctx = canvas.getContext("2d");

const gravity = Vector2(0, 10);

class Particle {
    constructor(initialPos) {
        this.position = initialPos;
        this.oldPosition = this.position;

        this.mass = 1;
        this.radius = 20;
        this.force = gravity;
    }

    updatePosition() {
        this.acceleration = Vector2(this.force.x/this.mass, this.force.y/this.mass);
        this.position.x = 
        this.oldPosition = this.position;
        
    }
}

window.addEventListener("onload", () => {
    canvas = document.getElementById("cat-particle-simulation");
    ctx = canvas.getContext("2d");  
})

// This is the physics process
let previousTime = performance.now();

function physicsProcess(now) {
    const dt = (now - previousTime)/1000;
    previousTime = now;
    requestAnimationFrame(physicsProcess);
}

requestAnimationFrame(physicsProcess);