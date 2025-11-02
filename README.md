# 扫雷游戏

一个使用Python Flask框架开发的Web扫雷游戏，可以在Chrome浏览器中运行。

## 功能特点

- 经典扫雷游戏玩法
- 可自定义棋盘大小和地雷数量
- 左键点击揭示格子
- 右键点击标记/取消标记地雷
- 美观的UI界面
- 响应式设计，支持移动端

## 安装步骤

1. 确保已安装Python 3.7或更高版本

2. 安装依赖包：
```bash
cd minesweeper
pip install -r requirements.txt
```

## 运行游戏

1. 启动Flask服务器：
```bash
python app.py
```

2. 打开Chrome浏览器，访问：
```
http://localhost:5000
```

3. 开始游戏！

## 游戏规则

1. 点击格子揭示内容
2. 数字表示周围8个格子中的地雷数量
3. 右键标记可能的地雷位置
4. 揭示所有非地雷格子即可获胜
5. 点击到地雷则游戏结束

## 自定义设置

- **行数**: 5-20（默认10）
- **列数**: 5-20（默认10）
- **地雷数**: 1-50（默认10）

调整设置后点击"新游戏"按钮开始。

## 项目结构

```
minesweeper/
├── app.py                 # Flask后端应用
├── requirements.txt       # Python依赖
├── templates/
│   └── index.html        # HTML模板
└── static/
    ├── css/
    │   └── style.css     # 样式文件
    └── js/
        └── game.js       # JavaScript游戏逻辑
```

## 技术栈

- **后端**: Python + Flask
- **前端**: HTML5 + CSS3 + JavaScript
- **样式**: 自定义CSS，带渐变背景和动画效果
