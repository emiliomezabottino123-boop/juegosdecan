const canvas = document.getElementById('game-canvas');
const ctx = canvas.getContext('2d');
const scoreEl = document.getElementById('score');
const bestEl = document.getElementById('best');
const overlay = document.getElementById('overlay');
const overlayTitle = document.getElementById('overlay-title');
const overlaySub = document.getElementById('overlay-sub');
const startBtn = document.getElementById('start-btn');

const GRID = 20;
const CELL = canvas.width / GRID;

let snake, dir, nextDir, food, score, best, running, paused, animId;

best = Number(localStorage.getItem('snake-best') ?? 0);
bestEl.textContent = best;

startBtn.addEventListener('click', startGame);

document.addEventListener('keydown', (e) => {
  switch (e.key) {
    case 'ArrowUp':    e.preventDefault(); setDir('UP');    break;
    case 'ArrowDown':  e.preventDefault(); setDir('DOWN');  break;
    case 'ArrowLeft':  e.preventDefault(); setDir('LEFT');  break;
    case 'ArrowRight': e.preventDefault(); setDir('RIGHT'); break;
    case 'p': case 'P':
      if (running) togglePause();
      break;
  }
});

document.querySelectorAll('.touch-btn').forEach((btn) => {
  btn.addEventListener('click', () => setDir(btn.dataset.dir));
});

function setDir(d) {
  const opposite = { UP: 'DOWN', DOWN: 'UP', LEFT: 'RIGHT', RIGHT: 'LEFT' };
  if (d !== opposite[dir]) nextDir = d;
}

function startGame() {
  snake = [{ x: 10, y: 10 }];
  dir = 'RIGHT';
  nextDir = 'RIGHT';
  score = 0;
  running = true;
  paused = false;
  scoreEl.textContent = 0;
  overlay.classList.add('hidden');
  placeFood();
  cancelAnimationFrame(animId);
  loop();
}

function togglePause() {
  paused = !paused;
  if (!paused) loop();
}

let lastTime = 0;
const SPEED = 180;

function loop(ts = 0) {
  if (!running || paused) return;
  animId = requestAnimationFrame(loop);
  if (ts - lastTime < SPEED) return;
  lastTime = ts;
  update();
  draw();
}

function update() {
  dir = nextDir;

  const head = { ...snake[0] };
  if (dir === 'UP')    head.y--;
  if (dir === 'DOWN')  head.y++;
  if (dir === 'LEFT')  head.x--;
  if (dir === 'RIGHT') head.x++;

  // colisión con paredes
  if (head.x < 0 || head.x >= GRID || head.y < 0 || head.y >= GRID) {
    return endGame();
  }
  // colisión consigo mismo
  if (snake.some((s) => s.x === head.x && s.y === head.y)) {
    return endGame();
  }

  snake.unshift(head);

  if (head.x === food.x && head.y === food.y) {
    score++;
    scoreEl.textContent = score;
    if (score > best) {
      best = score;
      bestEl.textContent = best;
      localStorage.setItem('snake-best', best);
    }
    placeFood();
  } else {
    snake.pop();
  }
}

function draw() {
  ctx.fillStyle = '#0a0a0a';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  drawGrid();
  drawFood();
  drawSnake();
}

function drawGrid() {
  ctx.strokeStyle = '#161616';
  ctx.lineWidth = 0.5;
  for (let i = 0; i <= GRID; i++) {
    ctx.beginPath();
    ctx.moveTo(i * CELL, 0);
    ctx.lineTo(i * CELL, canvas.height);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, i * CELL);
    ctx.lineTo(canvas.width, i * CELL);
    ctx.stroke();
  }
}

function drawSnake() {
  snake.forEach((seg, i) => {
    const alpha = 1 - (i / snake.length) * 0.5;
    ctx.fillStyle = i === 0
      ? `rgba(74, 222, 128, ${alpha})`
      : `rgba(34, 197, 94, ${alpha})`;
    ctx.beginPath();
    ctx.roundRect(
      seg.x * CELL + 1,
      seg.y * CELL + 1,
      CELL - 2,
      CELL - 2,
      4
    );
    ctx.fill();
  });
}

function drawFood() {
  const cx = food.x * CELL + CELL / 2;
  const cy = food.y * CELL + CELL / 2;
  const r = CELL / 2 - 3;

  const grad = ctx.createRadialGradient(cx - r * 0.3, cy - r * 0.3, 1, cx, cy, r);
  grad.addColorStop(0, '#ff6b6b');
  grad.addColorStop(1, '#c0392b');

  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.fillStyle = grad;
  ctx.fill();
}

function placeFood() {
  let pos;
  do {
    pos = {
      x: Math.floor(Math.random() * GRID),
      y: Math.floor(Math.random() * GRID),
    };
  } while (snake.some((s) => s.x === pos.x && s.y === pos.y));
  food = pos;
}

function endGame() {
  running = false;
  cancelAnimationFrame(animId);

  overlayTitle.textContent = 'Game Over';
  overlaySub.textContent = `Puntaje: ${score}${score === best && score > 0 ? ' 🏆 ¡Nuevo récord!' : ''}`;
  startBtn.textContent = 'Jugar de nuevo';
  overlay.classList.remove('hidden');
}
