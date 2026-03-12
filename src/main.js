// Game Configuration
const CONFIG = {
  canvasWidth: 480,
  canvasHeight: 320,
  playerWidth: 60,
  playerHeight: 20,
  playerSpeed: 8,
  ballRadius: 8,
  ballSpeed: 4,
  brickRowCount: 4,
  brickColumnCount: 8,
  brickWidth: 50,
  brickHeight: 15,
  brickPadding: 8,
  brickOffsetTop: 30,
  brickOffsetLeft: 20,
};

// Game State
let canvas, ctx;
let score = 0;
let gameRunning = false;

// Player
let player = {
  x: CONFIG.canvasWidth / 2 - CONFIG.playerWidth / 2,
  y: CONFIG.canvasHeight - 30,
  width: CONFIG.playerWidth,
  height: CONFIG.playerHeight,
  dx: 0,
};

// Ball
let ball = {
  x: CONFIG.canvasWidth / 2,
  y: CONFIG.canvasHeight - 50,
  radius: CONFIG.ballRadius,
  dx: CONFIG.ballSpeed,
  dy: -CONFIG.ballSpeed,
};

// Bricks
let bricks = [];

function initBricks() {
  bricks = [];
  for (let c = 0; c < CONFIG.brickColumnCount; c++) {
    bricks[c] = [];
    for (let r = 0; r < CONFIG.brickRowCount; r++) {
      const hue = (c * 30 + r * 20) % 360;
      bricks[c][r] = {
        x: c * (CONFIG.brickWidth + CONFIG.brickPadding) + CONFIG.brickOffsetLeft,
        y: r * (CONFIG.brickHeight + CONFIG.brickPadding) + CONFIG.brickOffsetTop,
        status: 1,
        color: `hsl(${hue}, 80%, 60%)`,
      };
    }
  }
}

function drawPlayer() {
  ctx.fillStyle = '#0ff';
  ctx.shadowColor = '#0ff';
  ctx.shadowBlur = 10;
  ctx.fillRect(player.x, player.y, player.width, player.height);
  ctx.shadowBlur = 0;
}

function drawBall() {
  ctx.beginPath();
  ctx.arc(ball.x, ball.y, ball.radius, 0, Math.PI * 2);
  ctx.fillStyle = '#fff';
  ctx.shadowColor = '#fff';
  ctx.shadowBlur = 15;
  ctx.fill();
  ctx.closePath();
  ctx.shadowBlur = 0;
}

function drawBricks() {
  for (let c = 0; c < CONFIG.brickColumnCount; c++) {
    for (let r = 0; r < CONFIG.brickRowCount; r++) {
      if (bricks[c][r].status === 1) {
        const brick = bricks[c][r];
        ctx.fillStyle = brick.color;
        ctx.shadowColor = brick.color;
        ctx.shadowBlur = 5;
        ctx.fillRect(brick.x, brick.y, CONFIG.brickWidth, CONFIG.brickHeight);
        ctx.shadowBlur = 0;
      }
    }
  }
}

function collisionDetection() {
  for (let c = 0; c < CONFIG.brickColumnCount; c++) {
    for (let r = 0; r < CONFIG.brickRowCount; r++) {
      const brick = bricks[c][r];
      if (brick.status === 1) {
        if (
          ball.x > brick.x &&
          ball.x < brick.x + CONFIG.brickWidth &&
          ball.y > brick.y &&
          ball.y < brick.y + CONFIG.brickHeight
        ) {
          ball.dy = -ball.dy;
          brick.status = 0;
          score += 10;
          document.getElementById('score').textContent = score;

          // Check win
          if (score === CONFIG.brickRowCount * CONFIG.brickColumnCount * 10) {
            alert('おめでとうございます！クリアしました！');
            resetGame();
          }
        }
      }
    }
  }
}

function update() {
  // Move player
  player.x += player.dx;
  if (player.x < 0) player.x = 0;
  if (player.x + player.width > CONFIG.canvasWidth) {
    player.x = CONFIG.canvasWidth - player.width;
  }

  // Move ball
  ball.x += ball.dx;
  ball.y += ball.dy;

  // Ball wall collision
  if (ball.x + ball.radius > CONFIG.canvasWidth || ball.x - ball.radius < 0) {
    ball.dx = -ball.dx;
  }
  if (ball.y - ball.radius < 0) {
    ball.dy = -ball.dy;
  }

  // Ball player collision
  if (
    ball.y + ball.radius > player.y &&
    ball.x > player.x &&
    ball.x < player.x + player.width
  ) {
    ball.dy = -ball.dy;
    // Add angle based on hit position
    const hitPos = (ball.x - player.x) / player.width;
    ball.dx = CONFIG.ballSpeed * (hitPos - 0.5) * 2;
  }

  // Ball out of bounds
  if (ball.y + ball.radius > CONFIG.canvasHeight) {
    alert('ゲームオーバー！');
    resetGame();
  }

  collisionDetection();
}

function draw() {
  ctx.clearRect(0, 0, CONFIG.canvasWidth, CONFIG.canvasHeight);
  drawBricks();
  drawPlayer();
  drawBall();
}

function gameLoop() {
  if (!gameRunning) return;
  update();
  draw();
  requestAnimationFrame(gameLoop);
}

function resetGame() {
  gameRunning = false;
  score = 0;
  document.getElementById('score').textContent = score;
  player.x = CONFIG.canvasWidth / 2 - CONFIG.playerWidth / 2;
  ball.x = CONFIG.canvasWidth / 2;
  ball.y = CONFIG.canvasHeight - 50;
  ball.dx = CONFIG.ballSpeed;
  ball.dy = -CONFIG.ballSpeed;
  initBricks();
  draw();
}

function startGame() {
  if (gameRunning) return;
  gameRunning = true;
  gameLoop();
}

// Event Listeners
document.addEventListener('keydown', (e) => {
  if (e.key === 'ArrowLeft') player.dx = -CONFIG.playerSpeed;
  if (e.key === 'ArrowRight') player.dx = CONFIG.playerSpeed;
});

document.addEventListener('keyup', (e) => {
  if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') player.dx = 0;
});

// Initialize
document.addEventListener('DOMContentLoaded', () => {
  canvas = document.getElementById('gameCanvas');
  ctx = canvas.getContext('2d');

  document.getElementById('startBtn').addEventListener('click', startGame);
  document.getElementById('leftBtn').addEventListener('touchstart', () => (player.dx = -CONFIG.playerSpeed));
  document.getElementById('leftBtn').addEventListener('touchend', () => (player.dx = 0));
  document.getElementById('rightBtn').addEventListener('touchstart', () => (player.dx = CONFIG.playerSpeed));
  document.getElementById('rightBtn').addEventListener('touchend', () => (player.dx = 0));

  initBricks();
  draw();
});
