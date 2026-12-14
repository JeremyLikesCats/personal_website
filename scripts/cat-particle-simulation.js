import { Vector2 } from "./Vector2.js";

const canvas = document.getElementById("cat-particle-simulation");
const ctx = canvas.getContext("2d");

const gravity = new Vector2(0, 1000);

let particles = [];

let width = canvas.width;
let height = canvas.height;

class Particle {
    constructor(initialPos) {
        this.position = initialPos;
        this.oldPosition = this.position;

        this.mass = 1;
        this.radius = 20;
        this.force = gravity;
        this.velocity = Vector2.ZERO;
        this.acceleration = Vector2.ZERO;
    }

    update(delta) {
        this.acceleration = new Vector2(this.force.x/this.mass, this.force.y/this.mass);
        let previousPosition = new Vector2(this.position.x, this.position.y);
        this.position.x += this.velocity.x * delta + this.acceleration.x * delta * delta;
        this.position.y += this.velocity.y * delta + this.acceleration.y * delta * delta;
        this.velocity.x += this.acceleration.x * delta;
        this.velocity.y += this.acceleration.y * delta;
        this.oldPosition = previousPosition;
        this.checkCollisionWithWalls();
    }

    checkCollisionWithWalls() {
        if (this.position.y + this.radius >= height) {
            this.position.y = height - this.radius;
            this.velocity.y *= -1;
        } else if (this.position.y - this.radius < 0) {
            this.position.y = this.radius;
            this.velocity.y *= -1;
        } 

        
        if (this.position.x + this.radius >= width) this.position.x = width;
        
        if (this.position.x - this.radius < 0) this.position.x = 0;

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
    ctx.clearRect(0, 0, width, height);
    const dt = (now - previousTime)/1000;
    previousTime = now;

    for (var i = 0; i < particles.length; i++) {
        particles[i].draw();
        particles[i].update(dt);
    }

    requestAnimationFrame(physicsProcess);
}

requestAnimationFrame(physicsProcess);

function ready() {
    particles.push(new Particle(new Vector2(width / 2, height/2)));
    console.log("hi");
}