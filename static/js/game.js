class MinesweeperGame {
    constructor() {
        this.gameBoard = document.getElementById('game-board');
        this.newGameBtn = document.getElementById('new-game');
        this.minesCountEl = document.getElementById('mines-count');
        this.gameStatusEl = document.getElementById('game-status');
        this.rowsInput = document.getElementById('rows');
        this.colsInput = document.getElementById('cols');
        this.minesInput = document.getElementById('mines');

        this.init();
    }

    init() {
        this.newGameBtn.addEventListener('click', () => this.startNewGame());
        this.startNewGame();
    }

    async startNewGame() {
        const rows = parseInt(this.rowsInput.value);
        const cols = parseInt(this.colsInput.value);
        const mines = parseInt(this.minesInput.value);

        // 验证输入
        if (mines >= rows * cols) {
            alert('地雷数量必须小于格子总数！');
            return;
        }

        try {
            const response = await fetch('/new_game', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ rows, cols, mines })
            });

            const state = await response.json();
            this.renderBoard(state);
        } catch (error) {
            console.error('启动新游戏失败:', error);
        }
    }

    async revealCell(row, col) {
        try {
            const response = await fetch('/reveal', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ row, col })
            });

            const state = await response.json();
            this.renderBoard(state);
        } catch (error) {
            console.error('揭示格子失败:', error);
        }
    }

    async toggleFlag(row, col) {
        try {
            const response = await fetch('/flag', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ row, col })
            });

            const state = await response.json();
            this.renderBoard(state);
        } catch (error) {
            console.error('标记格子失败:', error);
        }
    }

    renderBoard(state) {
        const { board, revealed, flagged, game_over, game_won, rows, cols, mines } = state;

        // 清空棋盘
        this.gameBoard.innerHTML = '';

        // 创建网格容器
        const grid = document.createElement('div');
        grid.className = 'board-grid';
        grid.style.gridTemplateColumns = `repeat(${cols}, 35px)`;
        grid.style.gridTemplateRows = `repeat(${rows}, 35px)`;

        // 创建格子
        for (let row = 0; row < rows; row++) {
            for (let col = 0; col < cols; col++) {
                const cell = this.createCell(row, col, board, revealed, flagged, game_over);
                grid.appendChild(cell);
            }
        }

        this.gameBoard.appendChild(grid);

        // 更新游戏信息
        this.updateGameInfo(state);
    }

    createCell(row, col, board, revealed, flagged, game_over) {
        const cell = document.createElement('div');
        cell.className = 'cell';
        cell.dataset.row = row;
        cell.dataset.col = col;

        if (flagged[row][col]) {
            cell.classList.add('flagged');
        } else if (revealed[row][col]) {
            cell.classList.add('revealed');
            const value = board[row][col];

            if (value === -1) {
                cell.classList.add('mine');
            } else if (value > 0) {
                cell.textContent = value;
                cell.dataset.count = value;
            }
        }

        // 如果游戏结束，显示所有地雷
        if (game_over && board[row][col] === -1) {
            cell.classList.add('mine');
            cell.classList.add('revealed');
        }

        // 添加事件监听器
        cell.addEventListener('click', (e) => {
            e.preventDefault();
            if (!revealed[row][col] && !flagged[row][col]) {
                this.revealCell(row, col);
            }
        });

        cell.addEventListener('contextmenu', (e) => {
            e.preventDefault();
            if (!revealed[row][col]) {
                this.toggleFlag(row, col);
            }
        });

        return cell;
    }

    updateGameInfo(state) {
        const { flagged, mines, game_over, game_won } = state;

        // 计算已标记的地雷数
        let flaggedCount = 0;
        for (let row = 0; row < state.rows; row++) {
            for (let col = 0; col < state.cols; col++) {
                if (flagged[row][col]) {
                    flaggedCount++;
                }
            }
        }

        this.minesCountEl.textContent = mines - flaggedCount;

        // 更新游戏状态
        if (game_won) {
            this.gameStatusEl.textContent = '获胜！';
            this.gameStatusEl.style.color = '#28a745';
        } else if (game_over) {
            this.gameStatusEl.textContent = '游戏结束';
            this.gameStatusEl.style.color = '#dc3545';
        } else {
            this.gameStatusEl.textContent = '进行中';
            this.gameStatusEl.style.color = '#667eea';
        }
    }
}

// 页面加载完成后初始化游戏
document.addEventListener('DOMContentLoaded', () => {
    new MinesweeperGame();
});
