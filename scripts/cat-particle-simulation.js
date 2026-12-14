import { Vector2 } from "./Vector2.js";

const canvas = document.getElementById("cat-particle-simulation");
const ctx = canvas.getContext("2d");

const gravity = new Vector2(0, 1000);

let particles = [];

class Particle {
    constructor(initialPos) {
        this.position = initialPos;
        this.oldPosition = this.position;

        this.mass = 1;
        this.radius = 20;
        this.force = gravity;
        this.acceleration = Vector2.ZERO;
    }

    updatePosition(delta) {
        this.acceleration = new Vector2(this.force.x/this.mass, this.force.y/this.mass);
        let previousPosition = this.position;
        console.log(this.position.y);
        console.log(this.acceleration.y)
        this.position.x = 2 * this.position.x - this.oldPosition.x + this.acceleration.x * delta * delta;
        this.position.y = 2 * this.position.y - this.oldPosition.y + this.acceleration.y * delta * delta;
        this.oldPosition = previousPosition;
        
    }

    draw() {
        ctx.beginPath();
        ctx.arc(this.position.x, this.position.y, this.radius, 0, 2 * Math.PI);
        ctx.fillStyle = "red";
        ctx.fill();
    }
}

window.onload = ready();

// This is the physics process
let previousTime = performance.now();

function physicsProcess(now) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const dt = (now - previousTime)/1000;
    previousTime = now;

    for (var i = 0; i < particles.length; i++) {
        particles[i].draw();
        particles[i].updatePosition(dt);
    }

    requestAnimationFrame(physicsProcess);
}

requestAnimationFrame(physicsProcess);

function ready() {
    particles.push(new Particle(new Vector2(canvas.width / 2, canvas.height/2)));
    console.log("hi");
}