const express = require('express');
const path = require('path');

const app = express();
app.use(express.static(path.join(__dirname, 'public')));
app.use(express.json());

// 数独生成器
function generateSudoku(difficulty = 'medium') {
  // 生成一个完整的数独解
  const board = Array(9).fill(null).map(() => Array(9).fill(0));
  
  // 填充对角线的3个3x3方块（它们互不影响）
  for (let i = 0; i < 9; i += 3) {
    fillBox(board, i, i);
  }
  
  // 用回溯法填充剩余格子
  solveSudoku(board);
  
  // 复制解作为答案
  const solution = board.map(row => [...row]);
  
  // 根据难度移除数字
  const removeCount = {
    'easy': 30,
    'medium': 40,
    'hard': 50
  };
  
  const puzzle = board.map(row => [...row]);
  let removed = 0;
  const target = removeCount[difficulty] || 40;
  
  while (removed < target) {
    const row = Math.floor(Math.random() * 9);
    const col = Math.floor(Math.random() * 9);
    if (puzzle[row][col] !== 0) {
      puzzle[row][col] = 0;
      removed++;
    }
  }
  
  return { puzzle, solution };
}

function fillBox(board, startRow, startCol) {
  const nums = [1,2,3,4,5,6,7,8,9];
  shuffle(nums);
  let idx = 0;
  for (let i = 0; i < 3; i++) {
    for (let j = 0; j < 3; j++) {
      board[startRow + i][startCol + j] = nums[idx++];
    }
  }
}

function shuffle(arr) {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
}

function isValid(board, row, col, num) {
  // 检查行
  for (let x = 0; x < 9; x++) {
    if (board[row][x] === num) return false;
  }
  
  // 检查列
  for (let x = 0; x < 9; x++) {
    if (board[x][col] === num) return false;
  }
  
  // 检查3x3方块
  const startRow = row - row % 3;
  const startCol = col - col % 3;
  for (let i = 0; i < 3; i++) {
    for (let j = 0; j < 3; j++) {
      if (board[startRow + i][startCol + j] === num) return false;
    }
  }
  
  return true;
}

function solveSudoku(board) {
  for (let row = 0; row < 9; row++) {
    for (let col = 0; col < 9; col++) {
      if (board[row][col] === 0) {
        for (let num = 1; num <= 9; num++) {
          if (isValid(board, row, col, num)) {
            board[row][col] = num;
            if (solveSudoku(board)) return true;
            board[row][col] = 0;
          }
        }
        return false;
      }
    }
  }
  return true;
}

// API: 获取新游戏
app.get('/api/new', (req, res) => {
  const difficulty = req.query.difficulty || 'medium';
  const game = generateSudoku(difficulty);
  res.json({
    puzzle: game.puzzle,
    solution: game.solution,
    difficulty
  });
});

// API: 验证答案
app.post('/api/check', (req, res) => {
  const { board, solution } = req.body;
  let correct = 0;
  let wrong = 0;
  let empty = 0;
  
  for (let i = 0; i < 9; i++) {
    for (let j = 0; j < 9; j++) {
      if (board[i][j] === 0) empty++;
      else if (board[i][j] === solution[i][j]) correct++;
      else wrong++;
    }
  }
  
  res.json({
    complete: empty === 0 && wrong === 0,
    correct,
    wrong,
    empty
  });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`🧩 Sudoku game running on port ${PORT}`);
});