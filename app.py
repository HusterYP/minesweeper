from flask import Flask, render_template, jsonify, request
import random

app = Flask(__name__)

class Minesweeper:
    def __init__(self, rows=10, cols=10, mines=10):
        self.rows = rows
        self.cols = cols
        self.mines = mines
        self.board = [[0 for _ in range(cols)] for _ in range(rows)]
        self.revealed = [[False for _ in range(cols)] for _ in range(rows)]
        self.flagged = [[False for _ in range(cols)] for _ in range(rows)]
        self.game_over = False
        self.game_won = False
        self.first_click = True

    def initialize_board(self, safe_row, safe_col):
        """在第一次点击后初始化棋盘"""
        # 放置地雷
        mines_placed = 0
        while mines_placed < self.mines:
            row = random.randint(0, self.rows - 1)
            col = random.randint(0, self.cols - 1)

            # 确保第一次点击的位置及其周围不是地雷
            if (abs(row - safe_row) <= 1 and abs(col - safe_col) <= 1):
                continue

            if self.board[row][col] != -1:
                self.board[row][col] = -1
                mines_placed += 1

        # 计算每个格子周围的地雷数量
        for row in range(self.rows):
            for col in range(self.cols):
                if self.board[row][col] != -1:
                    self.board[row][col] = self.count_adjacent_mines(row, col)

        self.first_click = False

    def count_adjacent_mines(self, row, col):
        """计算指定位置周围的地雷数量"""
        count = 0
        for dr in [-1, 0, 1]:
            for dc in [-1, 0, 1]:
                if dr == 0 and dc == 0:
                    continue
                new_row, new_col = row + dr, col + dc
                if (0 <= new_row < self.rows and 0 <= new_col < self.cols
                    and self.board[new_row][new_col] == -1):
                    count += 1
        return count

    def reveal(self, row, col):
        """揭示指定位置"""
        if self.game_over or self.game_won:
            return

        if self.first_click:
            self.initialize_board(row, col)

        if row < 0 or row >= self.rows or col < 0 or col >= self.cols:
            return

        if self.revealed[row][col] or self.flagged[row][col]:
            return

        self.revealed[row][col] = True

        # 踩到地雷
        if self.board[row][col] == -1:
            self.game_over = True
            return

        # 如果是空格（周围无地雷），递归揭示周围的格子
        if self.board[row][col] == 0:
            for dr in [-1, 0, 1]:
                for dc in [-1, 0, 1]:
                    if dr == 0 and dc == 0:
                        continue
                    self.reveal(row + dr, col + dc)

        # 检查是否获胜
        self.check_win()

    def toggle_flag(self, row, col):
        """切换旗帜状态"""
        if self.game_over or self.game_won:
            return

        if not self.revealed[row][col]:
            self.flagged[row][col] = not self.flagged[row][col]

    def check_win(self):
        """检查是否获胜"""
        for row in range(self.rows):
            for col in range(self.cols):
                if self.board[row][col] != -1 and not self.revealed[row][col]:
                    return
        self.game_won = True

    def get_state(self):
        """获取游戏状态"""
        return {
            'board': self.board,
            'revealed': self.revealed,
            'flagged': self.flagged,
            'game_over': self.game_over,
            'game_won': self.game_won,
            'rows': self.rows,
            'cols': self.cols,
            'mines': self.mines
        }

# 全局游戏实例
game = Minesweeper()

@app.route('/')
def index():
    return render_template('index.html')

@app.route('/new_game', methods=['POST'])
def new_game():
    global game
    data = request.json
    rows = data.get('rows', 10)
    cols = data.get('cols', 10)
    mines = data.get('mines', 10)
    game = Minesweeper(rows, cols, mines)
    return jsonify(game.get_state())

@app.route('/reveal', methods=['POST'])
def reveal():
    data = request.json
    row = data['row']
    col = data['col']
    game.reveal(row, col)
    return jsonify(game.get_state())

@app.route('/flag', methods=['POST'])
def flag():
    data = request.json
    row = data['row']
    col = data['col']
    game.toggle_flag(row, col)
    return jsonify(game.get_state())

@app.route('/state', methods=['GET'])
def state():
    return jsonify(game.get_state())

if __name__ == '__main__':
    app.run(debug=True, port=5000)
