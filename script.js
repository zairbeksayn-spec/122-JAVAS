const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
const healthEl = document.getElementById('health');
const scoreEl = document.getElementById('score');
const enemiesEl = document.getElementById('enemies');

const state = {
    width: canvas.width,
    height: canvas.height,
    mouseX: canvas.width / 2,
    mouseY: canvas.height / 2,
    keys: {},
    health: 5,
    score: 0,
    enemies: [],
    bullets: [],
    spawnTimer: 0,
};

const player = {
    x: state.width / 2,
    y: state.height / 2,
    radius: 20,
    speed: 3.4,
    color: '#4cabff',
};

function spawnEnemy() {
    const side = Math.floor(Math.random() * 4);
    let x = 0;
    let y = 0;
    if (side === 0) { x = -30; y = Math.random() * state.height; }
    if (side === 1) { x = state.width + 30; y = Math.random() * state.height; }
    if (side === 2) { x = Math.random() * state.width; y = -30; }
    if (side === 3) { x = Math.random() * state.width; y = state.height + 30; }

    state.enemies.push({
        x,
        y,
        radius: 16,
        speed: 1.2 + Math.random() * 0.9,
        color: '#ff5d5d',
    });
}

function updateHUD() {
    healthEl.textContent = state.health;
    scoreEl.textContent = state.score;
    enemiesEl.textContent = state.enemies.length;
}

function clamp(value, min, max) {
    return Math.max(min, Math.min(max, value));
}

function getDistance(a, b) {
    return Math.hypot(a.x - b.x, a.y - b.y);
}

function fireBullet() {
    const dx = state.mouseX - player.x;
    const dy = state.mouseY - player.y;
    const mag = Math.hypot(dx, dy) || 1;

    state.bullets.push({
        x: player.x,
        y: player.y,
        vx: (dx / mag) * 9,
        vy: (dy / mag) * 9,
        radius: 5,
        color: '#fff',
    });
}

function updatePlayer() {
    let dx = 0;
    let dy = 0;
    if (state.keys.KeyW || state.keys.ArrowUp) dy -= 1;
    if (state.keys.KeyS || state.keys.ArrowDown) dy += 1;
    if (state.keys.KeyA || state.keys.ArrowLeft) dx -= 1;
    if (state.keys.KeyD || state.keys.ArrowRight) dx += 1;

    if (dx || dy) {
        const mag = Math.hypot(dx, dy);
        player.x += (dx / mag) * player.speed;
        player.y += (dy / mag) * player.speed;
    }

    player.x = clamp(player.x, player.radius, state.width - player.radius);
    player.y = clamp(player.y, player.radius, state.height - player.radius);
}

function updateBullets() {
    state.bullets = state.bullets.filter(bullet => {
        bullet.x += bullet.vx;
        bullet.y += bullet.vy;
        return bullet.x > -20 && bullet.x < state.width + 20 && bullet.y > -20 && bullet.y < state.height + 20;
    });
}

function updateEnemies() {
    state.enemies.forEach(enemy => {
        const dx = player.x - enemy.x;
        const dy = player.y - enemy.y;
        const dist = Math.hypot(dx, dy) || 1;
        enemy.x += (dx / dist) * enemy.speed;
        enemy.y += (dy / dist) * enemy.speed;
    });

    state.enemies = state.enemies.filter(enemy => {
        if (getDistance(enemy, player) < enemy.radius + player.radius - 4) {
            state.health -= 1;
            return false;
        }
        return true;
    });
}

function collideBullets() {
    state.bullets.forEach(bullet => {
        state.enemies.forEach(enemy => {
            if (!enemy.dead && getDistance(bullet, enemy) < bullet.radius + enemy.radius) {
                enemy.dead = true;
                bullet.dead = true;
                state.score += 10;
            }
        });
    });

    state.enemies = state.enemies.filter(enemy => !enemy.dead);
    state.bullets = state.bullets.filter(bullet => !bullet.dead);
}

function drawCircle(entity) {
    ctx.beginPath();
    ctx.arc(entity.x, entity.y, entity.radius, 0, Math.PI * 2);
    ctx.fillStyle = entity.color;
    ctx.fill();
}

function drawPlayer() {
    ctx.save();
    ctx.translate(player.x, player.y);
    const angle = Math.atan2(state.mouseY - player.y, state.mouseX - player.x);
    ctx.rotate(angle);

    ctx.fillStyle = player.color;
    ctx.beginPath();
    ctx.arc(0, 0, player.radius, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#fff';
    ctx.fillRect(0, -5, player.radius + 6, 10);
    ctx.restore();
}

function drawScene() {
    ctx.clearRect(0, 0, state.width, state.height);
    ctx.fillStyle = '#121826';
    ctx.fillRect(0, 0, state.width, state.height);

    state.enemies.forEach(drawCircle);
    state.bullets.forEach(drawCircle);
    drawPlayer();
}

function gameOver() {
    ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
    ctx.fillRect(0, 0, state.width, state.height);
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 36px Arial';
    ctx.textAlign = 'center';
    ctx.fillText('Игра окончена', state.width / 2, state.height / 2 - 20);
    ctx.font = '20px Arial';
    ctx.fillText(`Счет: ${state.score}`, state.width / 2, state.height / 2 + 20);
}

function loop() {
    if (state.health <= 0) {
        gameOver();
        return;
    }

    if (state.spawnTimer <= 0) {
        spawnEnemy();
        state.spawnTimer = 80;
    }
    state.spawnTimer -= 1;

    updatePlayer();
    updateBullets();
    updateEnemies();
    collideBullets();
    drawScene();
    updateHUD();

    requestAnimationFrame(loop);
}

canvas.addEventListener('mousemove', event => {
    const rect = canvas.getBoundingClientRect();
    state.mouseX = event.clientX - rect.left;
    state.mouseY = event.clientY - rect.top;
});

canvas.addEventListener('click', fireBullet);
window.addEventListener('keydown', event => { state.keys[event.code] = true; });
window.addEventListener('keyup', event => { state.keys[event.code] = false; });

loop();
