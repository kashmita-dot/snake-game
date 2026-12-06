const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const CELLS = 20;
const SIZE = canvas.width / CELLS;
const BEST_KEY = 'snake-best';

const scoreEl = document.getElementById('score');
const bestEl = document.getElementById('best');
const overlay = document.getElementById('overlay');
const overlayTitle = document.getElementById('overlayTitle');
const overlayText = document.getElementById('overlayText');
const actionBtn = document.getElementById('action');

let snake, dir, queue, food, score, best, speed;
let status = 'ready'; // ready | playing | paused | over
let lastTick = 0;

best = loadBest();
bestEl.textContent = best;

function loadBest() {
    try { return Number(localStorage.getItem(BEST_KEY)) || 0; } catch (e) { return 0; }
}
function saveBest() {
    try { localStorage.setItem(BEST_KEY, String(best)); } catch (e) {}
}

function reset() {
    snake = [{ x: 10, y: 10 }, { x: 9, y: 10 }, { x: 8, y: 10 }];
    dir = { x: 1, y: 0 };
    queue = [];
    score = 0;
    speed = 140;
    scoreEl.textContent = score;
    placeFood();
}

function placeFood() {
    do {
        food = { x: Math.floor(Math.random() * CELLS), y: Math.floor(Math.random() * CELLS) };
    } while (snake.some(s => s.x === food.x && s.y === food.y));
}

function turn(dx, dy) {
    const last = queue.length ? queue[queue.length - 1] : dir;
    if (dx === -last.x && dy === -last.y) return; // no 180-degree turns
    if (dx === last.x && dy === last.y) return;
    if (queue.length < 2) queue.push({ x: dx, y: dy });
}

function step() {
    if (queue.length) dir = queue.shift();
    const head = { x: snake[0].x + dir.x, y: snake[0].y + dir.y };
    const eating = head.x === food.x && head.y === food.y;

    const hitWall = head.x < 0 || head.y < 0 || head.x >= CELLS || head.y >= CELLS;
    const body = eating ? snake : snake.slice(0, -1);
    const hitSelf = body.some(s => s.x === head.x && s.y === head.y);
    if (hitWall || hitSelf) return gameOver();

    snake.unshift(head);
    if (eating) {
        score++;
        speed = Math.max(60, speed - 3);
        scoreEl.textContent = score;
        placeFood();
    } else {
        snake.pop();
    }
}

function gameOver() {
    status = 'over';
    if (score > best) { best = score; bestEl.textContent = best; saveBest(); }
    showOverlay('Game over', `You scored ${score}. Press Space to play again.`);
    actionBtn.textContent = 'Play again';
}

function showOverlay(title, text) {
    overlayTitle.textContent = title;
    overlayText.textContent = text;
    overlay.classList.remove('hidden');
}

function start() {
    reset();
    status = 'playing';
    overlay.classList.add('hidden');
    actionBtn.textContent = 'Pause';
}

function togglePause() {
    if (status === 'playing') {
        status = 'paused';
        showOverlay('Paused', 'Press Space to resume.');
        actionBtn.textContent = 'Resume';
    } else if (status === 'paused') {
        status = 'playing';
        overlay.classList.add('hidden');
        actionBtn.textContent = 'Pause';
    }
}

function primaryAction() {
    if (status === 'ready' || status === 'over') start();
    else togglePause();
}

/* ---------- drawing ---------- */
function colors() {
    const s = getComputedStyle(document.documentElement);
    const get = name => s.getPropertyValue(name).trim();
    return {
        board: get('--board'), grid: get('--grid'),
        snake: get('--snake'), head: get('--snake-head'), food: get('--food')
    };
}

function roundRect(x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
    ctx.fill();
}

function draw() {
    const c = colors();
    ctx.fillStyle = c.board;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.strokeStyle = c.grid;
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (let i = 1; i < CELLS; i++) {
        ctx.moveTo(i * SIZE, 0); ctx.lineTo(i * SIZE, canvas.height);
        ctx.moveTo(0, i * SIZE); ctx.lineTo(canvas.width, i * SIZE);
    }
    ctx.stroke();

    if (!snake) return;

    ctx.fillStyle = c.food;
    ctx.beginPath();
    ctx.arc(food.x * SIZE + SIZE / 2, food.y * SIZE + SIZE / 2, SIZE / 2 - 3, 0, Math.PI * 2);
    ctx.fill();

    snake.forEach((seg, i) => {
        ctx.fillStyle = i === 0 ? c.head : c.snake;
        roundRect(seg.x * SIZE + 1, seg.y * SIZE + 1, SIZE - 2, SIZE - 2, 6);
    });
}

/* ---------- main loop ---------- */
function loop(ts) {
    if (status === 'playing' && ts - lastTick >= speed) {
        lastTick = ts;
        step();
    }
    draw();
    requestAnimationFrame(loop);
}

/* ---------- input ---------- */
const KEYS = {
    ArrowUp: [0, -1], w: [0, -1], W: [0, -1],
    ArrowDown: [0, 1], s: [0, 1], S: [0, 1],
    ArrowLeft: [-1, 0], a: [-1, 0], A: [-1, 0],
    ArrowRight: [1, 0], d: [1, 0], D: [1, 0]
};

document.addEventListener('keydown', e => {
    if (e.key === ' ') { e.preventDefault(); primaryAction(); return; }
    const move = KEYS[e.key];
    if (move) {
        e.preventDefault();
        if (status === 'playing') turn(move[0], move[1]);
    }
});

const DIRS = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] };
document.querySelectorAll('.dpad button').forEach(btn => {
    btn.addEventListener('click', () => {
        const [dx, dy] = DIRS[btn.dataset.dir];
        if (status === 'playing') turn(dx, dy);
    });
});

let touchStart = null;
canvas.addEventListener('touchstart', e => {
    const t = e.touches[0];
    touchStart = { x: t.clientX, y: t.clientY };
}, { passive: true });
canvas.addEventListener('touchend', e => {
    if (!touchStart || status !== 'playing') return;
    const t = e.changedTouches[0];
    const dx = t.clientX - touchStart.x;
    const dy = t.clientY - touchStart.y;
    if (Math.max(Math.abs(dx), Math.abs(dy)) < 20) return;
    if (Math.abs(dx) > Math.abs(dy)) turn(dx > 0 ? 1 : -1, 0);
    else turn(0, dy > 0 ? 1 : -1);
    touchStart = null;
});

actionBtn.addEventListener('click', () => { primaryAction(); actionBtn.blur(); });

document.getElementById('theme').addEventListener('click', () => {
    const root = document.documentElement;
    const dark = root.dataset.theme
        ? root.dataset.theme === 'dark'
        : matchMedia('(prefers-color-scheme: dark)').matches;
    root.dataset.theme = dark ? 'light' : 'dark';
});

reset();
requestAnimationFrame(loop);