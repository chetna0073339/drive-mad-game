// ======================
// CANVAS SETUP
// ======================
const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

canvas.width = 900;
canvas.height = 400;

// ======================
// GAME VARIABLES
// ======================
let score = 0;
let fuel = 100;
let gameOver = false;

const groundY = canvas.height - 80;
const gravity = 0.9;

// ======================
// CAR
// ======================
const car = {
  x: 120,
  y: groundY,
  width: 60,
  height: 30,
  speed: 5,
  velocityY: 0,
  isJumping: false
};

// ======================
// JUMP POWERS
// ======================
const jumpPower = 14;
const bigJumpPower = 20;
const farJumpPower = 16;

// ======================
// CONTROLS
// ======================
const keys = {};
window.addEventListener("keydown", e => keys[e.code] = true);
window.addEventListener("keyup", e => keys[e.code] = false);

// ======================
// OBSTACLES
// ======================
let obstacles = [];

function spawnObstacle() {
  const size = Math.random() * 20 + 30;
  const xPos = canvas.width + Math.random() * 200;

  obstacles.push({
    x: xPos,
    y: groundY + car.height - size,
    width: size,
    height: size,
    passed: false
  });

  // 🎯 SPAWN COIN BETWEEN OBSTACLES
  spawnCoin(xPos + size + 50);
}

setInterval(spawnObstacle, 2200);

// ======================
// COINS
// ======================
let coins = [];

function spawnCoin(x) {
  coins.push({
    x: x,
    y: groundY - 40,
    radius: 10,
    collected: false
  });
}

// ======================
// UPDATE
// ======================
function update() {
  if (gameOver) return;

  // MOVE
  if (keys["ArrowRight"] && fuel > 0) {
    car.x += car.speed;
    fuel -= 0.05;
    score++;
  }
  if (keys["ArrowLeft"] && fuel > 0) {
    car.x -= car.speed;
    fuel -= 0.03;
  }

  // JUMP
  if (keys["ArrowUp"] && !car.isJumping) {
    car.velocityY = -jumpPower;
    car.isJumping = true;
  }

  // BIG JUMP
  if (keys["KeyB"] && !car.isJumping) {
    car.velocityY = -bigJumpPower;
    car.isJumping = true;
  }

  // FAR JUMP
  if (keys["KeyF"] && !car.isJumping && fuel > 5) {
    car.velocityY = -farJumpPower;
    car.x += 70;
    fuel -= 5;
    car.isJumping = true;
  }

  // GRAVITY
  car.velocityY += gravity;
  car.y += car.velocityY;

  // GROUND
  if (car.y >= groundY) {
    car.y = groundY;
    car.velocityY = 0;
    car.isJumping = false;
  }

  // BOUNDS
  car.x = Math.max(0, Math.min(car.x, canvas.width - car.width));
  fuel = Math.max(0, fuel);

  // OBSTACLE MOVE
  obstacles.forEach(obs => {
    obs.x -= 4;

    if (!obs.passed && obs.x + obs.width < car.x) {
      obs.passed = true;
      score += 50;
    }

    // CRASH
    if (
      car.x < obs.x + obs.width &&
      car.x + car.width > obs.x &&
      car.y < obs.y + obs.height &&
      car.y + car.height > obs.y
    ) {
      crash();
    }
  });

  // COIN MOVE & COLLECTION
  coins.forEach(coin => {
    coin.x -= 4;

    if (
      !coin.collected &&
      car.x < coin.x + coin.radius &&
      car.x + car.width > coin.x - coin.radius &&
      car.y < coin.y + coin.radius &&
      car.y + car.height > coin.y - coin.radius
    ) {
      coin.collected = true;
      score += 100;
    }
  });

  // CLEANUP
  obstacles = obstacles.filter(o => o.x + o.width > 0);
  coins = coins.filter(c => !c.collected && c.x + c.radius > 0);
}

// ======================
// CRASH
// ======================
function crash() {
  gameOver = true;
  fuel -= 20;
  setTimeout(restartGame, 1500);
}

// ======================
// DRAW
// ======================
function draw() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  // Background
  const bg = ctx.createLinearGradient(0, 0, 0, canvas.height);
  bg.addColorStop(0, "#74b9ff");
  bg.addColorStop(1, "#dfe6e9");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Ground
  ctx.fillStyle = "#2d3436";
  ctx.fillRect(0, groundY + car.height, canvas.width, 10);

  // Car
  ctx.fillStyle = "#e17055";
  ctx.fillRect(car.x, car.y, car.width, car.height);

  // Wheels
  ctx.fillStyle = "#000";
  ctx.beginPath();
  ctx.arc(car.x + 12, car.y + car.height, 7, 0, Math.PI * 2);
  ctx.arc(car.x + 48, car.y + car.height, 7, 0, Math.PI * 2);
  ctx.fill();

  // Obstacles
  ctx.fillStyle = "#000";
  obstacles.forEach(obs => {
    ctx.fillRect(obs.x, obs.y, obs.width, obs.height);
  });

  // Coins
  coins.forEach(coin => {
    ctx.fillStyle = "#f1c40f";
    ctx.beginPath();
    ctx.arc(coin.x, coin.y, coin.radius, 0, Math.PI * 2);
    ctx.fill();
  });

  // UI
  ctx.fillStyle = "#fff";
  ctx.font = "16px Arial";
  ctx.fillText(`Score: ${score}`, 20, 30);
  ctx.fillText(`Fuel: ${Math.floor(fuel)}%`, 20, 55);

  if (gameOver) {
    ctx.font = "30px Arial";
    ctx.fillText("💥 CRASH!", canvas.width / 2 - 80, canvas.height / 2);
  }
}

// ======================
// LOOP
// ======================
function gameLoop() {
  update();
  draw();
  requestAnimationFrame(gameLoop);
}

gameLoop();

// ======================
// RESTART
// ======================
function restartGame() {
  gameOver = false;
  obstacles = [];
  coins = [];
  score = 0;
  fuel = 100;
  car.x = 120;
  car.y = groundY;
  car.velocityY = 0;
}
