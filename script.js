const BOARD_SIZE = 10;
const MINE_COUNT = 10;

let board = [];
let revealed = [];
let flagged = [];
let mines = [];
let gameOver = false;
let timer = 0;
let timerInterval;

function initBoard() {
    board = Array(BOARD_SIZE).fill().map(() => Array(BOARD_SIZE).fill(0));
    revealed = Array(BOARD_SIZE).fill().map(() => Array(BOARD_SIZE).fill(false));
    flagged = Array(BOARD_SIZE).fill().map(() => Array(BOARD_SIZE).fill(false));
    mines = [];
    gameOver = false;
    timer = 0;
    clearInterval(timerInterval);
    document.getElementById('timer').textContent = '00:00';
    document.getElementById('mine-count').textContent = `Міни: ${MINE_COUNT - flagged.flat().filter(f => f).length}`;

    // Place mines
    while (mines.length < MINE_COUNT) {
        const x = Math.floor(Math.random() * BOARD_SIZE);
        const y = Math.floor(Math.random() * BOARD_SIZE);
        if (!mines.some(m => m.x === x && m.y === y)) {
            mines.push({ x, y });
            board[x][y] = -1;
        }
    }

    // Calculate numbers
    for (let x = 0; x < BOARD_SIZE; x++) {
        for (let y = 0; y < BOARD_SIZE; y++) {
            if (board[x][y] !== -1) {
                let count = 0;
                for (let dx = -1; dx <= 1; dx++) {
                    for (let dy = -1; dy <= 1; dy++) {
                        const nx = x + dx;
                        const ny = y + dy;
                        if (nx >= 0 && nx < BOARD_SIZE && ny >= 0 && ny < BOARD_SIZE && board[nx][ny] === -1) {
                            count++;
                        }
                    }
                }
                board[x][y] = count;
            }
        }
    }

    renderBoard();
    startTimer();
}

function renderBoard() {
    const boardElement = document.getElementById('board');
    boardElement.innerHTML = '';
    for (let x = 0; x < BOARD_SIZE; x++) {
        for (let y = 0; y < BOARD_SIZE; y++) {
            const cell = document.createElement('div');
            cell.className = 'cell';
            cell.dataset.x = x;
            cell.dataset.y = y;
            if (revealed[x][y]) {
                cell.classList.add('revealed');
                if (board[x][y] === -1) {
                    cell.textContent = '💣';
                    cell.classList.add('mine');
                } else if (board[x][y] > 0) {
                    cell.textContent = board[x][y];
                }
            } else if (flagged[x][y]) {
                cell.classList.add('flagged');
                cell.textContent = '🚩';
            }
            cell.addEventListener('click', () => revealCell(x, y));
            cell.addEventListener('contextmenu', (e) => {
                e.preventDefault();
                flagCell(x, y);
            });
            boardElement.appendChild(cell);
        }
    }
}

function revealCell(x, y) {
    if (gameOver || revealed[x][y] || flagged[x][y]) return;
    revealed[x][y] = true;
    if (board[x][y] === -1) {
        gameOver = true;
        revealAllMines();
        alert('Гра закінчена! Ви підірвалися на міні.');
        clearInterval(timerInterval);
        return;
    }
    if (board[x][y] === 0) {
        // Reveal adjacent cells
        for (let dx = -1; dx <= 1; dx++) {
            for (let dy = -1; dy <= 1; dy++) {
                const nx = x + dx;
                const ny = y + dy;
                if (nx >= 0 && nx < BOARD_SIZE && ny >= 0 && ny < BOARD_SIZE) {
                    revealCell(nx, ny);
                }
            }
        }
    }
    renderBoard();
    checkWin();
}

function flagCell(x, y) {
    if (gameOver || revealed[x][y]) return;
    flagged[x][y] = !flagged[x][y];
    document.getElementById('mine-count').textContent = `Міни: ${MINE_COUNT - flagged.flat().filter(f => f).length}`;
    renderBoard();
}

function revealAllMines() {
    mines.forEach(mine => {
        revealed[mine.x][mine.y] = true;
    });
    renderBoard();
}

function checkWin() {
    let revealedCount = revealed.flat().filter(r => r).length;
    if (revealedCount === BOARD_SIZE * BOARD_SIZE - MINE_COUNT) {
        gameOver = true;
        alert('Вітаємо! Ви виграли!');
        clearInterval(timerInterval);
    }
}

function startTimer() {
    timerInterval = setInterval(() => {
        timer++;
        const minutes = Math.floor(timer / 60);
        const seconds = timer % 60;
        document.getElementById('timer').textContent = `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
    }, 1000);
}

document.getElementById('reset-btn').addEventListener('click', initBoard);

initBoard();