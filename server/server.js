require('dotenv').config();
const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const cors = require('cors');

const app = express();
const server = http.createServer(app);
const CLIENT_URL = process.env.CLIENT_URL || 'http://localhost:5173';
const PORT = process.env.PORT || 5000;

const io = new Server(server, { cors: { origin: CLIENT_URL, methods: ['GET', 'POST'] } });
app.use(cors({ origin: CLIENT_URL }));
app.use(express.json());
app.get('/api/health', (req, res) => res.json({ status: 'ok', rooms: rooms.size }));

const rooms = new Map();
const MAX_SCORE = 1000;

const DEFAULT_SETTINGS = { timeLimit: 30, difficulty: 'medium', mode: 'quick', questionCount: 10 };

// ─── Question Generator ───────────────────────────────────────────────────────
function generateQuestion(difficulty = 'medium') {
  let op, a, b, answer;

  if (difficulty === 'easy') {
    const ops = ['+', '-'];
    op = ops[Math.floor(Math.random() * ops.length)];
    a = Math.floor(Math.random() * 20) + 1;
    b = Math.floor(Math.random() * 20) + 1;
    if (op === '-' && b > a) [a, b] = [b, a];
    answer = op === '+' ? a + b : a - b;

  } else if (difficulty === 'hard') {
    const ops = ['+', '-', '×', '÷'];
    op = ops[Math.floor(Math.random() * ops.length)];
    if (op === '+') {
      a = Math.floor(Math.random() * 500) + 100;
      b = Math.floor(Math.random() * 500) + 100;
      answer = a + b;
    } else if (op === '-') {
      a = Math.floor(Math.random() * 500) + 200;
      b = Math.floor(Math.random() * 199) + 1;
      answer = a - b;
    } else if (op === '×') {
      a = Math.floor(Math.random() * 20) + 5;
      b = Math.floor(Math.random() * 20) + 5;
      answer = a * b;
    } else {
      b = Math.floor(Math.random() * 19) + 2;
      answer = Math.floor(Math.random() * 20) + 2;
      a = b * answer;
    }

  } else { // medium
    const ops = ['+', '-', '×', '÷'];
    op = ops[Math.floor(Math.random() * ops.length)];
    if (op === '+') { a = Math.floor(Math.random() * 50) + 1; b = Math.floor(Math.random() * 50) + 1; answer = a + b; }
    else if (op === '-') { a = Math.floor(Math.random() * 80) + 20; b = Math.floor(Math.random() * (a - 1)) + 1; answer = a - b; }
    else if (op === '×') { a = Math.floor(Math.random() * 12) + 1; b = Math.floor(Math.random() * 12) + 1; answer = a * b; }
    else { b = Math.floor(Math.random() * 11) + 2; answer = Math.floor(Math.random() * 10) + 1; a = b * answer; }
  }

  const wrongSet = new Set();
  let attempts = 0;
  while (wrongSet.size < 3 && attempts < 50) {
    attempts++;
    let offset = Math.floor(Math.random() * (difficulty === 'hard' ? 50 : 15)) + 1;
    if (Math.random() < 0.5) offset = -offset;
    const wrong = answer + offset;
    if (wrong !== answer && wrong > 0) wrongSet.add(wrong);
  }

  const choices = [...wrongSet, answer];
  for (let i = choices.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [choices[i], choices[j]] = [choices[j], choices[i]];
  }

  return { question: `${a} ${op} ${b} = ?`, choices, correctIndex: choices.indexOf(answer), answer };
}

function generateRoomCode() {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let code = '';
  for (let i = 0; i < 6; i++) code += chars[Math.floor(Math.random() * chars.length)];
  return rooms.has(code) ? generateRoomCode() : code;
}

function broadcastPlayerList(roomCode) {
  const room = rooms.get(roomCode);
  if (!room) return;
  io.to(roomCode).emit('playerList', {
    players: room.players.map(p => ({ id: p.id, username: p.username, score: p.score })),
    hostId: room.host,
    settings: room.settings,
  });
}

function startQuestion(roomCode) {
  const room = rooms.get(roomCode);
  if (!room) return;
  const q = room.questions[room.currentQuestion];
  room.answeredCount = 0;
  room.players.forEach(p => p.answered = false);
  room.questionStartTime = Date.now();
  if (room.timer) clearTimeout(room.timer);

  io.to(roomCode).emit('question', {
    index: room.currentQuestion,
    total: room.settings.questionCount,
    question: q.question,
    choices: q.choices,
    timeLimit: room.settings.timeLimit,
  });

  room.timer = setTimeout(() => endQuestion(roomCode), room.settings.timeLimit * 1000 + 500);
}

function endQuestion(roomCode) {
  const room = rooms.get(roomCode);
  if (!room) return;
  if (room.timer) clearTimeout(room.timer);
  const q = room.questions[room.currentQuestion];

  io.to(roomCode).emit('questionEnd', {
    correctIndex: q.correctIndex,
    answer: q.answer,
    scores: room.players.map(p => ({ username: p.username, score: p.score })).sort((a, b) => b.score - a.score),
  });

  room.currentQuestion++;
  if (room.currentQuestion >= room.settings.questionCount) {
    room.timer = setTimeout(() => endGame(roomCode), 3500);
  } else {
    room.timer = setTimeout(() => startQuestion(roomCode), 3500);
  }
}

function endGame(roomCode) {
  const room = rooms.get(roomCode);
  if (!room) return;
  room.status = 'finished';
  io.to(roomCode).emit('gameEnd', {
    finalScores: room.players.map(p => ({ username: p.username, score: p.score })).sort((a, b) => b.score - a.score),
  });
}

function removePlayer(socket) {
  const roomCode = socket.roomCode;
  if (!roomCode) return;
  const room = rooms.get(roomCode);
  if (!room) return;

  room.players = room.players.filter(p => p.id !== socket.id);

  if (room.players.length === 0) {
    if (room.timer) clearTimeout(room.timer);
    rooms.delete(roomCode);
    return;
  }
  if (room.host === socket.id) {
    room.host = room.players[0].id;
    io.to(room.host).emit('hostAssigned');
  }
  broadcastPlayerList(roomCode);
}

// ─── Socket Events ────────────────────────────────────────────────────────────
io.on('connection', (socket) => {

  socket.on('createRoom', ({ username }) => {
    const code = generateRoomCode();
    rooms.set(code, {
      code, host: socket.id,
      players: [{ id: socket.id, username, score: 0, answered: false }],
      status: 'waiting', currentQuestion: 0, questions: [],
      answeredCount: 0, timer: null, questionStartTime: null,
      settings: { ...DEFAULT_SETTINGS },
    });
    socket.join(code);
    socket.roomCode = code;
    socket.username = username;
    socket.emit('roomCreated', { roomCode: code });
    broadcastPlayerList(code);
  });

  socket.on('joinRoom', ({ username, roomCode }) => {
    const code = roomCode.toUpperCase().trim();
    const room = rooms.get(code);
    if (!room) return socket.emit('error', { message: 'Room not found. Check the code.' });
    if (room.status !== 'waiting') return socket.emit('error', { message: 'Game already in progress.' });
    if (room.players.length >= 8) return socket.emit('error', { message: 'Room is full (max 8 players).' });

    room.players.push({ id: socket.id, username, score: 0, answered: false });
    socket.join(code);
    socket.roomCode = code;
    socket.username = username;
    socket.emit('joinedRoom', { roomCode: code, isHost: false });
    broadcastPlayerList(code);
  });

  socket.on('updateSettings', ({ roomCode, settings }) => {
    const room = rooms.get(roomCode);
    if (!room || room.host !== socket.id) return;
    room.settings = { ...DEFAULT_SETTINGS, ...settings };
    broadcastPlayerList(roomCode); // settings included in broadcast
  });

  socket.on('startGame', ({ roomCode, settings }) => {
    const room = rooms.get(roomCode);
    if (!room || room.host !== socket.id) return;
    if (settings) room.settings = { ...DEFAULT_SETTINGS, ...settings };

    room.status = 'playing';
    room.currentQuestion = 0;
    room.questions = Array.from({ length: room.settings.questionCount }, () => generateQuestion(room.settings.difficulty));
    room.players.forEach(p => { p.score = 0; p.answered = false; });

    io.to(roomCode).emit('gameStarted', { settings: room.settings });
    setTimeout(() => startQuestion(roomCode), 1200);
  });

  socket.on('submitAnswer', ({ roomCode, answerIndex }) => {
    const room = rooms.get(roomCode);
    if (!room || room.status !== 'playing') return;
    const player = room.players.find(p => p.id === socket.id);
    if (!player || player.answered) return;

    player.answered = true;
    room.answeredCount++;

    const q = room.questions[room.currentQuestion];
    const timeTaken = (Date.now() - room.questionStartTime) / 1000;
    const isCorrect = answerIndex === q.correctIndex;
    let points = 0;
    if (isCorrect) {
      const timeBonus = Math.max(0, 1 - timeTaken / room.settings.timeLimit);
      points = Math.round(MAX_SCORE * (0.5 + 0.5 * timeBonus));
    }
    player.score += points;

    socket.emit('answerResult', { correct: isCorrect, points, correctIndex: q.correctIndex, totalScore: player.score });
    io.to(roomCode).emit('leaderboardUpdate', {
      scores: room.players.map(p => ({ username: p.username, score: p.score })).sort((a, b) => b.score - a.score),
    });

    if (room.answeredCount >= room.players.length) {
      clearTimeout(room.timer);
      setTimeout(() => endQuestion(roomCode), 1200);
    }
  });

  socket.on('leaveRoom', () => {
    removePlayer(socket);
    socket.roomCode = null;
    socket.emit('leftRoom');
  });

  socket.on('playAgain', ({ roomCode }) => {
    const room = rooms.get(roomCode);
    if (!room || room.host !== socket.id) return;
    room.status = 'waiting';
    room.currentQuestion = 0;
    room.players.forEach(p => { p.score = 0; p.answered = false; });
    io.to(roomCode).emit('returnToLobby');
    broadcastPlayerList(roomCode);
  });

  socket.on('disconnect', () => {
    removePlayer(socket);
  });
});

server.listen(PORT, () => console.log(`✓ Server on port ${PORT} — CLIENT: ${CLIENT_URL}`));
