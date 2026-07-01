const express = require('express');
const router = express.Router();
const { getRandomPositions, evaluateFen } = require('../engine');
const { scoreGaussian } = require('../gameLogic');

const POSITIONS_PER_GAME = 10;
const TIME_PER_POSITION = { 3: 18, 5: 30 };
const games = new Map();
let gameIdCounter = 1;

const jwt = require('jsonwebtoken');
const JWT_SECRET = process.env.JWT_SECRET || 'your_fallback_secret_key';

function authMiddleware(req, res, next) {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];
  if (!token) return res.status(401).json({ error: 'Token required' });
  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    req.userId = decoded.userId;
    req.username = decoded.username;
    next();
  } catch (e) {
    if (e.name === 'TokenExpiredError') {
      return res.status(401).json({ error: 'Token expired' });
    }
    return res.status(401).json({ error: 'Invalid token' });
  }
}

router.use(authMiddleware);


router.post('/create', async (req, res) => {
  try {
    const { mode, timeMinutes = 3, engineStrength = 5 } = req.body;
    const timePerPosition = TIME_PER_POSITION[timeMinutes] || 18;
    const fens = getRandomPositions(POSITIONS_PER_GAME);
    const strength = Math.max(1, Math.min(10, Number(engineStrength) || 5));
    const etalons = [];
    for (const fen of fens) {
      etalons.push(await evaluateFen(fen));
    }
    let computerAnswers = null;
    if (mode === 'single') {
      const computerDepth = Math.max(2, Math.min(12, strength + 2));
      computerAnswers = [];
      for (const fen of fens) {
        computerAnswers.push(await evaluateFen(fen, computerDepth));
      }
    }
    const gameId = String(gameIdCounter++);
    games.set(gameId, {
      mode,
      timeMinutes: Number(timeMinutes),
      timePerPosition,
      engineStrength: strength,
      fens,
      etalons,
      computerAnswers,
      player1Id: req.userId,
      player1Username: req.username,
      player2Id: null,
      player2Username: null,
      answers1: [],
      answers2: [],
      createdAt: Date.now()
    });
    res.json({
      gameId,
      fens,
      timePerPosition,
      inviteLink: mode === 'multi' ? `/dashboard.html?join=${gameId}` : undefined
    });
  } catch (err) {
    console.error('Game create error:', err);
    res.status(500).json({ error: 'Failed to create game' });
  }
});

/**
 * GET /api/game/join/:gameId
 * Join existing multi game. Returns game info or 404.
 */
router.get('/join/:gameId', (req, res) => {
  const game = games.get(req.params.gameId);
  if (!game) return res.status(404).json({ error: 'Game not found' });
  if (game.mode !== 'multi') return res.status(400).json({ error: 'Not a multiplayer game' });
  if (game.player2Id && game.player2Id !== req.userId) return res.status(400).json({ error: 'Game full' });
  if (!game.player2Id) {
    game.player2Id = req.userId;
    game.player2Username = req.username;
  }
  res.json({
    gameId: req.params.gameId,
    fens: game.fens,
    timePerPosition: game.timePerPosition,
    youAre: 'player2'
  });
});

/**
 * GET /api/game/:gameId
 * Get current game state (for resuming / polling)
 */
router.get('/:gameId', (req, res) => {
  const game = games.get(req.params.gameId);
  if (!game) return res.status(404).json({ error: 'Game not found' });
  const isP1 = game.player1Id === req.userId;
  const isP2 = game.player2Id === req.userId;
  if (!isP1 && !isP2) return res.status(403).json({ error: 'Not your game' });
  res.json({
    gameId: req.params.gameId,
    mode: game.mode,
    timePerPosition: game.timePerPosition,
    fens: game.fens,
    currentIndex: Math.min(game.answers1.length, game.fens.length),
    totalPositions: game.fens.length,
    etalons: undefined,
    answers: isP1 ? game.answers1 : game.answers2
  });
});

/**
 * POST /api/game/:gameId/answer
 * Body: { positionIndex: 0..9, value: number | null }
 * value null = timeout / no answer → 0 points
 */
router.post('/:gameId/answer', (req, res) => {
  const game = games.get(req.params.gameId);
  if (!game) return res.status(404).json({ error: 'Game not found' });
  const isP1 = game.player1Id === req.userId;
  const isP2 = game.player2Id === req.userId;
  if (!isP1 && !isP2) return res.status(403).json({ error: 'Not your game' });
  const { positionIndex, value } = req.body;
  const idx = Number(positionIndex);
  if (idx < 0 || idx >= game.fens.length) return res.status(400).json({ error: 'Invalid position' });
  const answers = isP1 ? game.answers1 : game.answers2;
  if (answers.length !== idx) return res.status(400).json({ error: 'Answer out of order' });
  const etalon = game.etalons[idx];
  const numEtalon = typeof etalon === 'number' && !isNaN(etalon) ? etalon : 0;
  const score = value === null || value === undefined ? 0 : scoreGaussian(numEtalon, value);
  const numScore = typeof score === 'number' && !isNaN(score) ? score : 0;
  answers.push({ value: value == null ? null : Number(value), score: numScore, etalon: numEtalon });
  res.json({ ok: true, score: numScore, etalon: numEtalon, nextIndex: idx + 1 });
});

/**
 * GET /api/game/:gameId/results
 * After all 10 answers, return full results
 */
router.get('/:gameId/results', (req, res) => {
  const game = games.get(req.params.gameId);
  if (!game) return res.status(404).json({ error: 'Game not found' });
  const isP1 = game.player1Id === req.userId;
  const isP2 = game.player2Id === req.userId;
  if (!isP1 && !isP2) return res.status(403).json({ error: 'Not your game' });
  const answers = isP1 ? game.answers1 : game.answers2;
  if (answers.length < game.fens.length) {
    return res.json({ finished: false, answers, totalScore: answers.reduce((s, a) => s + a.score, 0) });
  }
  const totalScore = answers.reduce((s, a) => s + a.score, 0);
  let winner = null;
  if (game.mode === 'multi' && game.answers1.length === game.fens.length && game.answers2.length === game.fens.length) {
    const total1 = game.answers1.reduce((s, a) => s + a.score, 0);
    const total2 = game.answers2.reduce((s, a) => s + a.score, 0);
    if (total1 > total2) winner = game.player1Username;
    else if (total2 > total1) winner = game.player2Username;
  }
  let computerAnswers = null;
  let computerScores = null;
  let computerTotal = null;
  if (game.mode === 'single' && game.computerAnswers && game.computerAnswers.length === game.etalons.length) {
    computerAnswers = game.computerAnswers;
    computerScores = game.etalons.map((e, i) => {
      const sc = scoreGaussian(e, computerAnswers[i]);
      return typeof sc === 'number' && !isNaN(sc) ? sc : 0;
    });
    computerTotal = computerScores.reduce((s, x) => s + x, 0);
  }
  res.json({
    finished: true,
    answers,
    totalScore,
    etalons: game.etalons,
    winner,
    mode: game.mode,
    engineStrength: game.engineStrength,
    computerAnswers,
    computerScores,
    computerTotal
  });
});

module.exports = router;
