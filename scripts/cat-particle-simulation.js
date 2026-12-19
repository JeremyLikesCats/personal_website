import { Vector2 } from "./Vector2.js";

const canvas = document.getElementById("cat-particle-simulation");
const ctx = canvas.getContext("2d");

const gravity = new Vector2(0, 1000);
const airResistanceConstantX = 2;
const airResistanceConstantY = 0.5;
const restitution = 0.4;


let particles = [];

let width = canvas.width;
let height = canvas.height;

let isMouseDown = false;

let mouseX = 0;
let mouseY = 0;

let previousMouseX = mouseX;
let previousMouseY = mouseY;

let mouseSpeedX = 0;
let mouseSpeedY = 0;

let mouseFlingScaling = 0.4;

let previousMouseMoveTime = performance.now();

let velocityList = [];
let countingVelocity = false;
const maxVelocityReadings = 5;

let selectedParticles = [];

var cat1Img = document.createElement('img');
var cat2Img = document.createElement('img');


class Particle {
    constructor(initialPos, initialVelocity = Vector2.ZERO, mass=1, radius=20) {
        this.position = initialPos;
        this.oldPosition = this.position;

        this.mass = mass;
        this.radius = radius;
        this.force = gravity.multiply(this.mass);
        this.velocity = initialVelocity;
        this.acceleration = Vector2.ZERO;
        this.selected = false;

    }

    update(delta) {
        this.force = gravity.multiply(this.mass).add(new Vector2(-this.velocity.x * airResistanceConstantX * this.mass, -this.velocity.y * airResistanceConstantY * this.mass));
        this.acceleration = new Vector2(this.force.x/this.mass, this.force.y/this.mass);
        let previousPosition = new Vector2(this.position.x, this.position.y);
        this.position.x += this.velocity.x * delta + 0.5 * this.acceleration.x * delta * delta;
        this.position.y += this.velocity.y * delta + 0.5 * this.acceleration.y * delta * delta;
        this.velocity.x += this.acceleration.x * delta;
        this.velocity.y += this.acceleration.y * delta;

        this.oldPosition = previousPosition;
        
        this.checkMouse();
    }

    checkCollisionWithWalls() {
        if (this.position.y + this.radius >= height) {
            this.position.y = height - this.radius;
            this.velocity.y *= -1 * restitution;
        } else if (this.position.y - this.radius < 0) {
            this.position.y = this.radius;
            this.velocity.y *= -1 * restitution;
        } 

        if (this.position.x + this.radius >= width) {
            this.position.x = width - this.radius;
            this.velocity.x *= -1 * restitution;
        } else if (this.position.x - this.radius < 0) {
            this.position.x = this.radius;
            this.velocity.x *= -1 * restitution;
        }
    }

    checkCollisionWithParticles() {
        particles.forEach((particle) => {

        })
    }

    checkMouse() {
        // 1. check if mouse is down so balls can be dragged
        if (isMouseDown) {
            if (-this.radius < (mouseX - this.position.x)  && (mouseX - this.position.x) < this.radius && -this.radius < (mouseY - this.position.y) && (mouseY - this.position.y) < this.radius) {
                if (selectedParticles.length === 0) {
                    this.selected = true;
                    selectedParticles.push(this);
                    countingVelocity = true;
                }
            } 
            
        } else {
            if (selectedParticles.includes(this)) {
                this.selected = false;
                let totalVelocityX = 0;
                let totalVelocityY = 0;
                velocityList.forEach((vel) => {
                    totalVelocityX += vel.x;
                    totalVelocityY += vel.y;
                })
                if(velocityList.length > 0) {
                    this.velocity = new Vector2(totalVelocityX/velocityList.length, totalVelocityY/velocityList.length);
                } else {
                    this.velocity = Vector2.ZERO;
                }
               
                selectedParticles = [];
                velocityList = [];
                countingVelocity = false;
            }
           
        }

        if (this.selected) {
            this.position.x = mouseX;
            this.position.y = mouseY;
        }
    }

    draw() {
        ctx.save();
        ctx.beginPath();
        ctx.arc(this.position.x, this.position.y, this.radius, 0, 2 * Math.PI);
        ctx.closePath();
        ctx.clip();
        ctx.drawImage(cat1Img, this.position.x - this.radius, this.position.y - this.radius, this.radius * 2, this.radius * 2);
        ctx.restore();
    }
}

window.onload = ready();

// MOUSE DETECTION

window.addEventListener("pointerdown", (event) => {
    isMouseDown = true;
    var rect = canvas.getBoundingClientRect();
    previousMouseX = mouseX;
    previousMouseY = mouseY;
    mouseX = event.clientX - rect.left;
    mouseY = event.clientY - rect.top;
    previousMouseMoveTime = performance.now();
    velocityList = [];
})

window.addEventListener("pointerup", () => {
    isMouseDown = false;
})

window.addEventListener("resize", () => {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    width = canvas.width;
    height = canvas.height;
})

window.addEventListener("pointermove", (event) => {
    var rect = canvas.getBoundingClientRect();
    previousMouseX = mouseX;
    previousMouseY = mouseY;
    mouseX = event.clientX - rect.left;
    mouseY = event.clientY - rect.top;
    let currentTime = performance.now();
    if (currentTime-previousMouseMoveTime !== 0) {
        mouseSpeedX = (mouseX-previousMouseX)/((currentTime-previousMouseMoveTime)/1000);
        mouseSpeedY = (mouseY-previousMouseY)/((currentTime-previousMouseMoveTime)/1000);
    } else {
        mouseSpeedX = 0;
        mouseSpeedY = 0;
    }

    previousMouseMoveTime = currentTime;

    if (countingVelocity === true) {
        velocityList.push(new Vector2(mouseSpeedX, mouseSpeedY));
        if (velocityList.length > maxVelocityReadings) {
            velocityList.shift();
        }
    }

    console.log(mouseSpeedX, mouseSpeedY);
})

function resolveParticleCollisions() {
    for (let i = 0; i < particles.length; i++) {
        for (let j = i+1; j < particles.length; j++) {
            let p1 = particles[i];
            let p2 = particles[j];
            let distance = p1.position.distanceBetween(p2.position);
            let requiredDistance = p1.radius + p2.radius;

            if (distance < requiredDistance) {
                let normal = Vector2.normalized(p1.position.subtract(p2.position));
                let v1i = p1.velocity.dot(normal);
                let v2i = p2.velocity.dot(normal);

                let impulse = ((1+restitution) * (v2i-v1i))/(1/p1.mass + 1/p2.mass);

                // Now we find the resulting velocities
                let v1f = v1i + impulse/(p1.mass);
                let v2f = v2i - impulse/(p2.mass);
                p1.velocity = p1.velocity.add(normal.multiply(v1f - v1i));
                p2.velocity = p2.velocity.add(normal.multiply(v2f - v2i));

                // Ensure particles don't stick
                let correction = normal.multiply((requiredDistance-distance)/2);
                p1.position = p1.position.add(correction);
                p2.position = p2.position.subtract(correction);
            }
        }
    }
}


// This is the physics process
let previousTime = performance.now();

function physicsProcess(now) {
    ctx.clearRect(0, 0, width, height);
    // we use minimum to not make the balls go crazy
    const dt = Math.min((now - previousTime)/1000, 0.05);
    previousTime = now;

    // Substepping for a smoother animation
    const substeps = 8;
    const subdt = dt / substeps;

    for (let substep = 0; substep < substeps; substep++) {
        for (let i = 0; i < particles.length; i++) {
            particles[i].update(subdt);
        }

        // Repeat twice to stop heavy ball jittering
        for (let iter = 0; iter < 2; iter++) {
            resolveParticleCollisions();
            for (let i = 0; i < particles.length; i++) {
                particles[i].checkCollisionWithWalls();
            }
        }
    }
    for (let i = 0; i < particles.length; i++) {
        particles[i].draw();
    }
    
    
    requestAnimationFrame(physicsProcess);
}

requestAnimationFrame(physicsProcess);

function ready() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    width = canvas.width;
    height = canvas.height;
    let numOfParticles = 0;
    if (window.innerWidth > 600) {
        numOfParticles = 150;
    } else {
        numOfParticles = 50;
    }
    for (let i = 0; i < numOfParticles; ++i) {
        particles.push(new Particle(new Vector2(Math.random() * width, Math.random() * height), new Vector2(Math.random() * 100, Math.random() * 100),  1,  20));
    }
    particles.push(new Particle(new Vector2(width / 2, height/2), new Vector2(200, -10), 100, 100));

    cat1Img.src = "assets/Cat1.png";
    cat2Img.src = "assets/Cat2.png";
}