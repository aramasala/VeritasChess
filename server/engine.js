
const path = require('path');
const fs = require('fs');
const { spawn } = require('child_process');

const STOCKFISH_PATH = process.env.STOCKFISH_PATH || 'stockfish';
const EVAL_DEPTH = parseInt(process.env.STOCKFISH_DEPTH, 10) || 15;
const EVAL_TIMEOUT_MS = 5000;

let positionsCache = null;
let engineProcess = null;
let engineReady = false;
let engineApi = null;

function loadPositions() {
  if (positionsCache) return positionsCache;
  const p = path.join(__dirname, 'data', 'positions.json');
  const raw = fs.readFileSync(p, 'utf8');
  positionsCache = JSON.parse(raw);
  return positionsCache;
}

function getRandomPositions(n = 10) {
  const pool = loadPositions();
  if (pool.length <= n) return [...pool];
  const result = [];
  const indices = new Set();
  while (indices.size < n) {
    indices.add(Math.floor(Math.random() * pool.length));
  }
  indices.forEach(i => result.push(pool[i]));
  return result;
}

/**
 * 
 * @returns {Promise<{ write: (string) => void, readUntil: (reg) => Promise<string[]>, clearBuffer: () => void }>}
 */
function startEngine() {
  if (engineProcess && engineReady && engineApi) {
    return Promise.resolve(engineApi);
  }
  return new Promise((resolve, reject) => {
    try {
      engineProcess = spawn(STOCKFISH_PATH, [], { stdio: ['pipe', 'pipe', 'pipe'] });
    } catch (e) {
      return reject(e);
    }
    let buffer = '';
    engineProcess.stdout.setEncoding('utf8');
    engineProcess.stdout.on('data', (chunk) => { buffer += chunk; });
    engineProcess.stderr.on('data', () => {});
    engineProcess.on('error', (err) => reject(err));
    engineProcess.on('close', () => {
      engineReady = false;
      engineProcess = null;
      engineApi = null;
    });

    function write(line) {
      if (engineProcess && engineProcess.stdin.writable) engineProcess.stdin.write(line + '\n');
    }

    function clearBuffer() { buffer = ''; }

    function readUntil(regex) {
      return new Promise((res, rej) => {
        const timeout = setTimeout(() => rej(new Error('Stockfish timeout')), EVAL_TIMEOUT_MS);
        function check() {
          const match = buffer.match(regex);
          if (match) {
            clearTimeout(timeout);
            res(match);
            return;
          }
          if (!engineProcess || engineProcess.killed) {
            clearTimeout(timeout);
            rej(new Error('Engine closed'));
            return;
          }
          setImmediate(check);
        }
        setImmediate(check);
      });
    }

    write('uci');
    readUntil(/^uciok/m).then(() => {
      write('isready');
      return readUntil(/^readyok/m);
    }).then(() => {
      engineReady = true;
      engineApi = { write, readUntil, clearBuffer };
      resolve(engineApi);
    }).catch(reject);
  });
}


function evaluateFenSync(fen) {
  let hash = 0;
  for (let i = 0; i < fen.length; i++) {
    hash = ((hash << 5) - hash) + fen.charCodeAt(i);
    hash = hash & hash;
  }
  const normalized = (hash % 2000) / 1000 - 1;
  return Math.round(normalized * 100) / 100;
}


async function evaluateFen(fen, depth) {
  const dep = typeof depth === 'number' && depth >= 1 ? Math.min(25, depth) : EVAL_DEPTH;
  const fenPart = (fen && typeof fen === 'string') ? fen.trim().split(/\s+/)[0] : '';
  if (!fenPart || fenPart.split('/').length !== 8) return evaluateFenSync(fen || '');

  try {
    const { write, readUntil, clearBuffer } = await startEngine();
    clearBuffer();
    write('position fen ' + fen);
    write('go depth ' + dep);

    const line = await readUntil(/\bscore\s+(?:cp\s+(-?\d+)|mate\s+(-?\d+))/);
    const cp = line[1];
    const mate = line[2];
    write('stop');

    if (mate !== undefined && mate !== '') {
      const m = parseInt(mate, 10);
      return m > 0 ? 10 : -10;
    }
    if (cp !== undefined && cp !== '') {
      const centipawns = parseInt(cp, 10);
      return Math.round((centipawns / 100) * 100) / 100;
    }
  } catch (e) {
    console.warn('Stockfish eval failed, using stub:', e.message);
  }
  const stub = evaluateFenSync(fen);
  return typeof stub === 'number' && !isNaN(stub) ? stub : 0;
}

module.exports = { loadPositions, getRandomPositions, evaluateFen, evaluateFenSync };
