window.addEventListener('load', () => {
  setTimeout(() => {
    document.querySelector('.forest').classList.add('visible');
  }, 2000);
});

const canvas = document.getElementById('trees');
const ctx = canvas.getContext('2d');
canvas.width = window.innerWidth;
canvas.height = window.innerHeight;

const trees = [];

for (let i = 0; i < 50; i++) {
  trees.push({
    x: Math.random() * canvas.width,
    y: canvas.height - 100 - Math.random() * 200,
    sway: Math.random() * 2 + 1,
    height: 100 + Math.random() * 150,
    width: 6 + Math.random() * 4,
    offset: Math.random() * 100
  });
}

function drawTree(ctx, x, y, height, swayOffset) {
  const trunkWidth = 6;
  const trunkHeight = height * 0.6;
  const crownRadius = height * 0.4;
  const sway = Math.sin((Date.now() / 1000 + swayOffset) * 1.5) * 5;

  ctx.fillStyle = '#2a3f2a';
  ctx.fillRect(x + sway, y - trunkHeight, trunkWidth, trunkHeight);

  ctx.strokeStyle = '#2a3f2a';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(x + sway + trunkWidth / 2, y - trunkHeight * 0.8);
  ctx.lineTo(x + sway - 10, y - trunkHeight * 1.2);
  ctx.moveTo(x + sway + trunkWidth / 2, y - trunkHeight * 0.6);
  ctx.lineTo(x + sway + 12, y - trunkHeight * 1.1);
  ctx.stroke();

  ctx.beginPath();
  ctx.ellipse(
    x + sway + trunkWidth / 2,
    y - trunkHeight,
    crownRadius * 0.8,
    crownRadius,
    0,
    0,
    Math.PI * 2
  );
  ctx.fillStyle = '#3f5f3f';
  ctx.fill();
}

// ---------------- KARHU ----------------

let bearX = canvas.width;
let bearY = canvas.height - 120;
let targetX = 300;
let bearSpeed = 0.8;

const tracks = [];
let stepCounter = 0;

let hasPooped = false;
let poopStartTime = null;
let poopProgress = 0;

// kiinteä kasan sijainti
const poopX = 350;
const poopY = canvas.height - 95;

// ---------------- RUSAKKO ----------------
let rabbitX = -100;
let rabbitY = canvas.height - 110;
let rabbitState = "hidden";
let rabbitStartTime = null;

function drawBear(ctx, x, y) {
  const step = Math.sin(Date.now() / 200) * 4;

  ctx.beginPath();
  ctx.ellipse(x, y, 40, 25, 0, 0, Math.PI * 2);
  ctx.fillStyle = '#2a2a2a';
  ctx.fill();

  ctx.beginPath();
  ctx.arc(x - 45, y - 15, 14, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillRect(x - 30, y + 10 + step, 10, 15);
  ctx.fillRect(x - 10, y + 10 - step, 10, 15);
  ctx.fillRect(x + 10, y + 10 + step, 10, 15);
  ctx.fillRect(x + 28, y + 10 - step, 10, 15);
}

function drawTrack(ctx, x, y) {
  ctx.fillStyle = 'rgba(50,50,50,0.35)';

  ctx.beginPath();
  ctx.ellipse(x, y, 6, 4, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.beginPath();
  ctx.arc(x - 5, y - 6, 2, 0, Math.PI * 2);
  ctx.arc(x,     y - 7, 2, 0, Math.PI * 2);
  ctx.arc(x + 5, y - 6, 2, 0, Math.PI * 2);
  ctx.fill();
}

function drawPoop(ctx, x, y, progress = 1) {
  ctx.fillStyle = '#5a3a1a';

  ctx.beginPath();
  ctx.ellipse(x, y, 14 * progress, 8 * progress, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.beginPath();
  ctx.ellipse(x, y - 8 * progress, 10 * progress, 6 * progress, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.beginPath();
  ctx.ellipse(x, y - 15 * progress, 6 * progress, 4 * progress, 0, 0, Math.PI * 2);
  ctx.fill();
}

// ---------------- DRAW LOOP ----------------

function draw() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  trees.forEach(tree => {
    drawTree(ctx, tree.x, tree.y, tree.height, tree.offset);
  });

  if (bearX > targetX) {
    bearX -= bearSpeed;

    stepCounter++;
    if (stepCounter % 12 === 0) {
      tracks.push({ x: bearX + 5, y: bearY + 15 });
    }
  }

  if (bearX <= targetX && !hasPooped) {
    hasPooped = true;
    poopStartTime = Date.now();
    bearX = targetX; // ← lukitaan karhu paikalleen
    rabbitState = "hopping";
  }

  tracks.forEach(track => {
    drawTrack(ctx, track.x, track.y);
  });

  if (poopStartTime) {
    const elapsed = Date.now() - poopStartTime;

    if (elapsed > 500 && poopProgress < 1) {
      poopProgress += 0.02;
    }

    drawPoop(ctx, poopX, poopY, poopProgress);
  }

  drawBear(ctx, bearX, bearY);

  // ---------------- RUSAKKO PIIRTO JA LOGIIKKA ----------------
  updateRabbit();
  if (rabbitState !== "hidden") {
    drawRabbit(ctx, rabbitX, rabbitY, rabbitState === "fainted");
  }

  requestAnimationFrame(draw);
}

draw();

// ---------------- RUSAKKO FUNKTIOT ----------------

function drawRabbit(ctx, x, y, fainted = false) {
  ctx.save();

  if (fainted) {
    ctx.translate(x, y);
    ctx.rotate(-Math.PI / 2);
    ctx.translate(-x, -y);
  }

  ctx.beginPath();
  ctx.ellipse(x, y, 20, 30, 0, 0, Math.PI * 2);
  ctx.fillStyle = '#5a4a3a';
  ctx.fill();

  ctx.beginPath();
  ctx.ellipse(x, y - 35, 14, 18, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.beginPath();
  ctx.beginPath();
  ctx.ellipse(x - 6, y - 55, 3, 12, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(x + 6, y - 55, 3, 12, 0, 0, Math.PI * 2);
  ctx.fill();


  ctx.beginPath();
  ctx.arc(x - 4, y - 38, 2, 0, Math.PI * 2);
  ctx.arc(x + 4, y - 38, 2, 0, Math.PI * 2);
  ctx.fillStyle = '#fff';
  ctx.fill();


  ctx.beginPath();
  ctx.ellipse(x - 10, y + 25, 4, 6, 0, 0, Math.PI * 2);
  ctx.ellipse(x + 10, y + 25, 4, 6, 0, 0, Math.PI * 2);
  ctx.ellipse(x - 14, y + 20, 3, 5, 0, 0, Math.PI * 2);
  ctx.ellipse(x + 14, y + 20, 3, 5, 0, 0, Math.PI * 2);
  ctx.fillStyle = '#5a4a3a';
  ctx.fill();

  ctx.restore();
}

function updateRabbit() {
  if (rabbitState === "hopping") {
    rabbitX += 3;
    rabbitY = canvas.height - 110 + Math.sin(Date.now() / 70) * 10;

    // pysähtyy täsmälleen karhun eteen
    if (rabbitX >= bearX - 10) {
      rabbitState = "wipe";
      rabbitStartTime = Date.now();
    }
  }

  if (rabbitState === "wipe") {
    const t = (Date.now() - rabbitStartTime) / 200;

    // rusakko heiluu karhun edessä
    rabbitX = bearX - 10 + Math.sin(t) * 10;
    rabbitY = canvas.height - 110 + Math.cos(t) * 10;

    if (Date.now() - rabbitStartTime > 1500) {
      rabbitState = "drop";
    }
  }

  if (rabbitState === "drop") {
    rabbitX = bearX + 40;
    rabbitY = canvas.height - 110;
    rabbitState = "fainting";
    rabbitStartTime = Date.now();
  }

  if (rabbitState === "fainting") {
    if (Date.now() - rabbitStartTime > 300) {
      rabbitState = "fainted";
    }
  }
}
