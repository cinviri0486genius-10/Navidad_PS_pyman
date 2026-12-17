// === EFECTO DE NIEVE CAYENDO ===
const snowCanvas = document.getElementById("snowCanvas");
const snowCtx = snowCanvas.getContext("2d");
let snowflakes = new Array();

function resizeSnow() {
    snowCanvas.width = window.innerWidth;
    snowCanvas.height = window.innerHeight;
}
window.addEventListener("resize", resizeSnow);
resizeSnow();

for (let i = 0; i < 85; i++) {
    snowflakes.push({
        x: Math.random() * snowCanvas.width,
        y: Math.random() * snowCanvas.height,
        r: Math.random() * 3.5 + 1.5,
        speedY: Math.random() * 1.2 + 0.5,
        speedX: Math.random() * 0.6 - 0.3
    });
}

function animateSnow() {
    snowCtx.clearRect(0, 0, snowCanvas.width, snowCanvas.height);
    snowCtx.fillStyle = "rgba(255, 255, 255, 0.85)";
    snowCtx.beginPath();
    snowflakes.forEach(f => {
        snowCtx.moveTo(f.x, f.y);
        snowCtx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
        f.y += f.speedY;
        f.x += f.speedX;
        if (f.y > snowCanvas.height) {
            f.y = -5;
            f.x = Math.random() * snowCanvas.width;
        }
    });
    snowCtx.fill();
    requestAnimationFrame(animateSnow);
}
animateSnow();

// === CONFIGURACIÓN DEL JUEGO PY-MAN NAVIDEÑO ===
const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

const TILE_SIZE = 30;
const COLS = 15;
const ROWS = 15;

// Preguntas rápidas de Python (los 7 temas con toque navideño)
const pythonQuestions = new Array(
    {
        topic: "Fundamentos de Python",
        q: "¿Qué función usamos para mostrar un saludo navideño en pantalla?",
        code: '___("¡Feliz Navidad!")',
        options: new Array("print()", "echo()", "show()"),
        answer: 0
    },
    {
        topic: "Indentación",
        q: "¿Qué error ocurre si falta espacio después de dos puntos (:)?",
        code: "if navidad:\nprint('Regalos')",
        options: new Array("IndentationError", "SnowError", "MathError"),
        answer: 0
    },
    {
        topic: "Condicionales",
        q: "¿Qué operador compara si dos valores son iguales?",
        code: "if galletas ___ 10:",
        options: new Array("=", "==", "!="),
        answer: 1
    },
    {
        topic: "While y For",
        q: "¿Cuántas veces se repite este ciclo de campanadas?",
        code: "for i in range(4):\n    print('¡Din don!')",
        options: new Array("3 veces", "4 veces", "5 veces"),
        answer: 1
    },
    {
        topic: "Anidación",
        q: "¿Qué es un 'if' anidado?",
        code: "if diciembre:\n    if nieve:\n        print('¡A jugar!')",
        options: new Array("Un 'if' dentro de otro 'if'", "Un error de código", "Un comentario"),
        answer: 0
    },
    {
        topic: "Turtle",
        q: "¿Qué comando gira la tortuga a la derecha para dibujar una estrella?",
        code: "t.___(144)",
        options: new Array("right", "turn", "spin"),
        answer: 0
    },
    {
        topic: "PyGame",
        q: "¿Qué instrucción inicia los módulos de PyGame?",
        code: "pygame.___()",
        options: new Array("init", "open", "play"),
        answer: 0
    }
);

// Mapa: 1 = Pared Pino, 0 = Galleta/Punto, 2 = Vacío, 3 = Regalo de Poder
const initialMap = new Array(
    new Array(1,1,1,1,1,1,1,1,1,1,1,1,1,1,1),
    new Array(1,3,0,0,0,0,0,1,0,0,0,0,0,3,1),
    new Array(1,0,1,1,0,1,0,1,0,1,0,1,1,0,1),
    new Array(1,0,1,0,0,0,0,0,0,0,0,0,1,0,1),
    new Array(1,0,0,0,1,1,0,1,0,1,1,0,0,0,1),
    new Array(1,0,1,0,0,0,0,0,0,0,0,0,1,0,1),
    new Array(1,0,1,0,1,0,1,2,1,0,1,0,1,0,1),
    new Array(1,0,0,0,1,0,2,2,2,0,1,0,0,0,1),
    new Array(1,0,1,0,1,0,1,1,1,0,1,0,1,0,1),
    new Array(1,0,1,0,0,0,0,0,0,0,0,0,1,0,1),
    new Array(1,0,0,0,1,1,0,1,0,1,1,0,0,0,1),
    new Array(1,0,1,0,0,0,0,0,0,0,0,0,1,0,1),
    new Array(1,0,1,1,0,1,0,1,0,1,0,1,1,0,1),
    new Array(1,3,0,0,0,0,0,2,0,0,0,0,0,3,1),
    new Array(1,1,1,1,1,1,1,1,1,1,1,1,1,1,1)
);

let map = new Array();
let score = 0;
let lives = 3;
let dotsRemaining = 0;
let powerMode = false;
let powerTimer = null;
let isPaused = false;
let gameLoopInterval = null;

let pacman = { x: 7, y: 13, dx: 0, dy: 0, nextDx: 0, nextDy: 0, mouthOpen: true };
let ghosts = new Array();

const scoreDisplay = document.getElementById("scoreDisplay");
const livesDisplay = document.getElementById("livesDisplay");
const modeDisplay = document.getElementById("modeDisplay");
const quizModal = document.getElementById("quizModal");
const modalTopic = document.getElementById("modalTopic");
const questionText = document.getElementById("questionText");
const codeSnippet = document.getElementById("codeSnippet");
const optionsContainer = document.getElementById("optionsContainer");
const feedbackText = document.getElementById("feedbackText");

const endModal = document.getElementById("endModal");
const endEmoji = document.getElementById("endEmoji");
const endTitle = document.getElementById("endTitle");
const endMessage = document.getElementById("endMessage");
function initGame() {
    clearInterval(gameLoopInterval);
    clearTimeout(powerTimer);

    map = new Array();
    dotsRemaining = 0;
    for (let r = 0; r < ROWS; r++) {
        const rowCopy = new Array(...initialMap[r]);
        for (let c = 0; c < COLS; c++) {
            if (rowCopy[c] === 0 || rowCopy[c] === 3) dotsRemaining++;
        }
        map.push(rowCopy);
    }

    score = 0;
    lives = 3;
    powerMode = false;
    isPaused = false;

    resetPositions();
    updateHUD();

    quizModal.style.display = "none";
    endModal.style.display = "none";

    draw();
    gameLoopInterval = setInterval(gameStep, 220);
}

function resetPositions() {
    pacman = { x: 7, y: 13, dx: 0, dy: 0, nextDx: 0, nextDy: 0, mouthOpen: true };
    ghosts = new Array(
        { x: 7, y: 7, dx: 1, dy: 0 },
        { x: 6, y: 7, dx: -1, dy: 0 },
        { x: 8, y: 7, dx: 0, dy: -1 }
    );
}

function updateHUD() {
    scoreDisplay.textContent = score;
    livesDisplay.textContent = lives;
    modeDisplay.textContent = powerMode ? "🎁 ¡Espíritu Navideño!" : "Normal";
    modeDisplay.style.color = powerMode ? "#76e39e" : "#fcbf49";
}

function setNextDirection(dx, dy) {
    pacman.nextDx = dx;
    pacman.nextDy = dy;
}

document.addEventListener("keydown", (e) => {
    if (e.key === "ArrowUp" || e.key === "w") { e.preventDefault(); setNextDirection(0, -1); }
    if (e.key === "ArrowDown" || e.key === "s") { e.preventDefault(); setNextDirection(0, 1); }
    if (e.key === "ArrowLeft" || e.key === "a") { e.preventDefault(); setNextDirection(-1, 0); }
    if (e.key === "ArrowRight" || e.key === "d") { e.preventDefault(); setNextDirection(1, 0); }
});

function canMove(x, y) {
    if (x < 0 || x >= COLS || y < 0 || y >= ROWS) return false;
    return map[y][x] !== 1;
}

function gameStep() {
    if (isPaused) return;

    if (canMove(pacman.x + pacman.nextDx, pacman.y + pacman.nextDy)) {
        pacman.dx = pacman.nextDx;
        pacman.dy = pacman.nextDy;
    }

    if (canMove(pacman.x + pacman.dx, pacman.y + pacman.dy)) {
        pacman.x += pacman.dx;
        pacman.y += pacman.dy;
        pacman.mouthOpen = !pacman.mouthOpen;
    }

    const cell = map[pacman.y][pacman.x];
    if (cell === 0) {
        map[pacman.y][pacman.x] = 2;
        score += 10;
        dotsRemaining--;
    } else if (cell === 3) {
        map[pacman.y][pacman.x] = 2;
        score += 50;
        dotsRemaining--;
        activatePowerMode();
    }

    updateHUD();

    if (dotsRemaining === 0) {
        endGame(true);
        return;
    }

    if (checkGhostCollision()) return;

    ghosts.forEach(g => {
        const dirs = new Array(
            { dx: 1, dy: 0 },
            { dx: -1, dy: 0 },
            { dx: 0, dy: 1 },
            { dx: 0, dy: -1 }
        );

        let validDirs = dirs.filter(d => canMove(g.x + d.dx, g.y + d.dy));
        let nonReverse = validDirs.filter(d => !(d.dx === -g.dx && d.dy === -g.dy));
        if (nonReverse.length > 0) validDirs = nonReverse;

        if (validDirs.length > 0) {
            const chosen = validDirs[Math.floor(Math.random() * validDirs.length)];
            g.dx = chosen.dx;
            g.dy = chosen.dy;
            g.x += g.dx;
            g.y += g.dy;
        }
    });

    checkGhostCollision();
    draw();
}
function activatePowerMode() {
    powerMode = true;
    updateHUD();
    clearTimeout(powerTimer);
    powerTimer = setTimeout(() => {
        powerMode = false;
        updateHUD();
    }, 7000);
}

function checkGhostCollision() {
    for (let i = 0; i < ghosts.length; i++) {
        const g = ghosts[i];
        if (g.x === pacman.x && g.y === pacman.y) {
            if (powerMode) {
                score += 100;
                g.x = 7;
                g.y = 7;
                updateHUD();
            } else {
                isPaused = true;
                draw();
                triggerPythonQuestion();
                return true;
            }
        }
    }
    return false;
}

function triggerPythonQuestion() {
    const q = pythonQuestions[Math.floor(Math.random() * pythonQuestions.length)];
    modalTopic.textContent = `Tema: ${q.topic}`;
    questionText.textContent = q.q;
    codeSnippet.textContent = q.code;
    feedbackText.textContent = "";

    optionsContainer.innerHTML = "";
    q.options.forEach((opt, idx) => {
        const btn = document.createElement("button");
        btn.className = "option-btn";
        btn.textContent = opt;
        btn.onclick = () => {
            const allBtns = optionsContainer.querySelectorAll("button");
            allBtns.forEach(b => b.disabled = true);

            if (idx === q.answer) {
                feedbackText.style.color = "#4caf50";
                feedbackText.textContent = "✅ ¡Bug navideño corregido! Conservas tu vida.";
                setTimeout(() => {
                    quizModal.style.display = "none";
                    resetPositions();
                    isPaused = false;
                }, 1000);
            } else {
                lives--;
                updateHUD();
                feedbackText.style.color = "#ff6b81";
                feedbackText.textContent = "❌ Error de sintaxis. Pierdes 1 vida.";
                setTimeout(() => {
                    quizModal.style.display = "none";
                    if (lives <= 0) {
                        endGame(false);
                    } else {
                        resetPositions();
                        isPaused = false;
                    }
                }, 1200);
            }
        };
        optionsContainer.appendChild(btn);
    });

    quizModal.style.display = "flex";
}

function endGame(won) {
    isPaused = true;
    clearInterval(gameLoopInterval);
    if (won) {
        endEmoji.textContent = "🎄 🏆 🎅";
        endTitle.textContent = "¡FELICES FIESTAS, GANASTE!";
        endMessage.textContent = `¡Recolectaste todas las galletas con ${score} puntos!`;
    } else {
        endEmoji.textContent = "👹 ❄️";
        endTitle.textContent = "¡GAME OVER!";
        endMessage.textContent = `Los bugs navideños ganaron esta vez. Puntuación final: ${score}`;
    }
    endModal.style.display = "flex";
}

function draw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    for (let r = 0; r < ROWS; r++) {
        for (let c = 0; c < COLS; c++) {
            const val = map[r][c];
            const px = c * TILE_SIZE;
            const py = r * TILE_SIZE;

            if (val === 1) {
                // Pared verde pino con borde dorado festivo
                ctx.fillStyle = "#1b4332";
                ctx.fillRect(px + 1, py + 1, TILE_SIZE - 2, TILE_SIZE - 2);
                ctx.strokeStyle = "#2d6a4f";
                ctx.strokeRect(px + 2, py + 2, TILE_SIZE - 4, TILE_SIZE - 4);
                // Pequeña esfera navideña decorativa en algunas paredes
                if ((r + c) % 4 === 0) {
                    ctx.fillStyle = (r % 2 === 0) ? "#d62828" : "#fcbf49";
                    ctx.beginPath();
                    ctx.arc(px + TILE_SIZE / 2, py + TILE_SIZE / 2, 3, 0, Math.PI * 2);
                    ctx.fill();
                }
            } else if (val === 0) {
                // Galleta navideña dorada
                ctx.fillStyle = "#fcbf49";
                ctx.beginPath();
                ctx.arc(px + TILE_SIZE / 2, py + TILE_SIZE / 2, 4, 0, Math.PI * 2);
                ctx.fill();
            } else if (val === 3) {
                // Regalo de poder
                ctx.font = "20px Arial";
                ctx.textAlign = "center";
                ctx.textBaseline = "middle";
                ctx.fillText("🎁", px + TILE_SIZE / 2, py + TILE_SIZE / 2);
            }
        }
    }

    // Dibujar Py-Man con gorrito de Santa
    const centerX = pacman.x * TILE_SIZE + TILE_SIZE / 2;
    const centerY = pacman.y * TILE_SIZE + TILE_SIZE / 2;
    ctx.fillStyle = "#fcbf49";
    ctx.beginPath();
    if (pacman.mouthOpen) {
        ctx.arc(centerX, centerY, 11, 0.2 * Math.PI, 1.8 * Math.PI);
        ctx.lineTo(centerX, centerY);
    } else {
        ctx.arc(centerX, centerY, 11, 0, Math.PI * 2);
    }
    ctx.fill();

    // Gorrito de Santa encima de Py-Man
    ctx.fillStyle = "#d62828";
    ctx.beginPath();
    ctx.moveTo(centerX - 9, centerY - 7);
    ctx.lineTo(centerX + 9, centerY - 7);
    ctx.lineTo(centerX, centerY - 17);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = "#ffffff";
    ctx.beginPath();
    ctx.arc(centerX, centerY - 17, 3, 0, Math.PI * 2);
    ctx.fill();

    // Dibujar Enemigos Navideños
    ghosts.forEach(g => {
        const gx = g.x * TILE_SIZE + TILE_SIZE / 2;
        const gy = g.y * TILE_SIZE + TILE_SIZE / 2;
        ctx.font = "22px Arial";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(powerMode ? "⛄" : "👹", gx, gy);
    });
}

initGame();
