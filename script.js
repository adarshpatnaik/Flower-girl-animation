
const canvas = document.getElementById("canvas");
const ctx = canvas.getContext("2d");

const startBtn = document.getElementById("startBtn");
const replayBtn = document.getElementById("replayBtn");
const intro = document.getElementById("intro");
const message = document.getElementById("message");

let width, height;
let flowers = [];
let petals = [];
let particles = [];
let portraitPoints = [];

let animationStarted = false;
let startTime = 0;
let progress = 0;

const image = new Image();
image.src = "girl.jpg";

function resizeCanvas() {
    width = canvas.width = window.innerWidth;
    height = canvas.height = window.innerHeight;
}

window.addEventListener("resize", resizeCanvas);
resizeCanvas();

// Random number generator
function random(min, max) {
    return Math.random() * (max - min) + min;
}

// Create flower
function createFlower(x, y, scale) {
    return {
        x,
        y,
        scale,
        rotation: random(0, Math.PI * 2),
        color: [
            "#ff75ad",
            "#ffb6d9",
            "#d89aff",
            "#ffdf80",
            "#ffffff"
        ][Math.floor(random(0, 5))],
        speed: random(0.002, 0.008)
    };
}

// Create garden
function createGarden() {
    flowers = [];
    petals = [];

    for (let i = 0; i < 100; i++) {
        flowers.push(
            createFlower(
                random(0, width),
                random(height * 0.55, height + 30),
                random(0.5, 1.5)
            )
        );
    }

    for (let i = 0; i < 100; i++) {
        petals.push({
            x: random(width),
            y: random(height),
            size: random(2, 6),
            speed: random(0.4, 1.5),
            angle: random(0, 6.28)
        });
    }
}

// Draw flower
function drawFlower(flower, alpha = 1) {
    ctx.save();

    ctx.translate(flower.x, flower.y);
    ctx.rotate(flower.rotation);

    ctx.globalAlpha = alpha;

    const size = flower.scale * 9;

    // Stem
    ctx.beginPath();
    ctx.moveTo(0, size);
    ctx.lineTo(0, size * 4);
    ctx.strokeStyle = "#398c54";
    ctx.lineWidth = 2;
    ctx.stroke();

    // Leaves
    ctx.fillStyle = "#42a968";
    ctx.beginPath();
    ctx.ellipse(-5, size * 2.5, 7, 3, -0.4, 0, Math.PI * 2);
    ctx.fill();

    // Petals
    for (let i = 0; i < 8; i++) {
        const angle = (Math.PI * 2 / 8) * i;

        ctx.save();
        ctx.rotate(angle);

        ctx.beginPath();
        ctx.ellipse(
            0,
            -size * 0.8,
            size * 0.45,
            size * 0.9,
            0,
            0,
            Math.PI * 2
        );

        ctx.fillStyle = flower.color;
        ctx.shadowBlur = 12;
        ctx.shadowColor = flower.color;
        ctx.fill();

        ctx.restore();
    }

    // Flower center
    ctx.beginPath();
    ctx.arc(0, 0, size * 0.35, 0, Math.PI * 2);
    ctx.fillStyle = "#ffe17c";
    ctx.fill();

    ctx.restore();
}

// Draw garden background
function drawBackground() {
    const gradient = ctx.createLinearGradient(0, 0, 0, height);

    gradient.addColorStop(0, "#030916");
    gradient.addColorStop(0.5, "#17132e");
    gradient.addColorStop(1, "#092519");

    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, width, height);

    // Moon
    ctx.beginPath();
    ctx.arc(width * 0.8, height * 0.17, 42, 0, Math.PI * 2);
    ctx.fillStyle = "#fff1d4";
    ctx.shadowBlur = 50;
    ctx.shadowColor = "#fff0c0";
    ctx.fill();
    ctx.shadowBlur = 0;

    // Ground
    ctx.fillStyle = "#071b13";
    ctx.fillRect(0, height * 0.8, width, height * 0.2);

    // Grass
    for (let i = 0; i < 150; i++) {
        let x = (i * 47) % width;
        let y = height * 0.8 + random(0, height * 0.2);

        ctx.strokeStyle = "#286b42";
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(x + random(-5, 5), y - random(8, 25));
        ctx.stroke();
    }
}

// Floating petals
function drawPetals() {
    petals.forEach(p => {
        p.y -= p.speed;
        p.x += Math.sin(p.y * 0.02) * 0.6;

        if (p.y < -10) {
            p.y = height + 10;
            p.x = random(0, width);
        }

        ctx.fillStyle = "rgba(255,160,210,0.7)";
        ctx.beginPath();
        ctx.ellipse(p.x, p.y, p.size, p.size * 0.5, p.angle, 0, Math.PI * 2);
        ctx.fill();
    });
}

// Prepare the portrait's pixel positions
function preparePortrait() {
    const temp = document.createElement("canvas");
    const tctx = temp.getContext("2d");

    const portraitWidth = Math.min(width * 0.55, 380);
    const portraitHeight = Math.min(height * 0.68, 480);

    temp.width = Math.floor(portraitWidth);
    temp.height = Math.floor(portraitHeight);

    tctx.drawImage(image, 0, 0, temp.width, temp.height);

    const data = tctx.getImageData(
        0, 0, temp.width, temp.height
    ).data;

    portraitPoints = [];

    // Sample the photograph pixels
    for (let y = 0; y < temp.height; y += 3) {
        for (let x = 0; x < temp.width; x += 3) {
            const index = (y * temp.width + x) * 4;

            if (data[index + 3] > 100) {
                portraitPoints.push({
                    x: x - temp.width / 2,
                    y: y - temp.height / 2,
                    r: data[index],
                    g: data[index + 1],
                    b: data[index + 2]
                });
            }
        }
    }
}

// Create image particles
function createPortraitParticles() {
    particles = [];

    const centerX = width / 2;
    const centerY = height * 0.46;

    portraitPoints.forEach(point => {
        particles.push({
            x: random(0, width),
            y: random(0, height),
            targetX: centerX + point.x,
            targetY: centerY + point.y,
            r: point.r,
            g: point.g,
            b: point.b
        });
    });
}

// Animate portrait formation
function drawPortrait() {
    particles.forEach(p => {
        p.x += (p.targetX - p.x) * 0.035;
        p.y += (p.targetY - p.y) * 0.035;

        ctx.fillStyle = `rgb(${p.r},${p.g},${p.b})`;

        ctx.fillRect(p.x, p.y, 3, 3);
    });
}

// Main animation
function animate(time) {
    requestAnimationFrame(animate);

    drawBackground();

    if (!animationStarted) {
        drawPetals();

        flowers.forEach(flower => {
            flower.rotation += flower.speed;
            drawFlower(flower);
        });

        return;
    }

    const elapsed = time - startTime;

    // First phase: Garden
    if (elapsed < 4500) {
        drawPetals();

        flowers.forEach(flower => {
            flower.rotation += flower.speed;
            drawFlower(flower);
        });
    }

    // Second phase: Flower transition
    else if (elapsed < 7500) {
        drawPetals();

        const fade = 1 - (elapsed - 4500) / 3000;

        flowers.forEach(flower => {
            flower.y -= 0.5;
            drawFlower(flower, fade);
        });

        // Magical glowing particles
        for (let i = 0; i < 10; i++) {
            ctx.beginPath();
            ctx.arc(
                random(0, width),
                random(0, height),
                random(1, 4),
                0,
                Math.PI * 2
            );
            ctx.fillStyle = "#ffb9e2";
            ctx.fill();
        }
    }

    // Third phase: Girl portrait reveal
    else {
        drawPetals();

        drawPortrait();

        if (elapsed > 10000) {
            message.classList.add("visible");
        }
    }
}

// Start animation
startBtn.addEventListener("click", () => {
    if (!image.complete || !image.naturalWidth) {
        alert("Please add girl.jpg to your project folder!");
        return;
    }

    preparePortrait();
    createPortraitParticles();

    intro.classList.add("hidden");
    message.classList.remove("visible");

    animationStarted = true;
    startTime = performance.now();
});

// Replay
replayBtn.addEventListener("click", () => {
    animationStarted = false;
    particles = [];

    message.classList.remove("visible");
    intro.classList.remove("hidden");

    createGarden();
});

// Initialize
createGarden();
requestAnimationFrame(animate);
