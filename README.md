# Veritas Chess

A chess position evaluation game. Register/Login → Dashboard → Play (vs Computer or Another Player) → 10 Positions → Gaussian Scoring → Results.

## Project Structure

```text
VeritasChess/
├── server.js              # Entry point, serves static files from public/
├── server/
│   ├── routes/
│   │   ├── auth.js        # Registration, login, token verification
│   │   ├── translations.js
│   │   └── game.js        # Create game, join game, submit answers, results
│   ├── engine.js          # Stockfish UCI, evaluateFen; fallback stub
│   ├── gameLogic.js       # scoreGaussian (Gaussian scoring)
│   └── data/
│       └── positions.json # Pool of chess positions (FEN)
├── public/
│   ├── index.html         # Login / Registration
│   ├── dashboard.html     # User dashboard, game selection, join game
│   ├── game.html          # Game board, timer, evaluation input
│   ├── results.html       # Results page
│   ├── css/style.css
│   └── js/
│       ├── api.js         # fetchApi, getToken
│       ├── auth.js        # Login, registration, redirect → dashboard
│       ├── dashboard.js   # Create/Join game → game.html
│       ├── game.js        # FEN → board, timer, submit → results
        └── results.js     # GET results, display scores

```

## Getting Started

```bash
git clone https://github.com/aramasala/VeritasChess.git
cd VeritasChess
```


```bash
npm install
```

Start the server:

```bash
node server.js
```

Open your browser and navigate to:

```
http://localhost:3000
```

## Stockfish (Evaluation Engine)

The reference evaluation is calculated using **Stockfish**. Install Stockfish and, if necessary, specify its executable path.

###  Installation

- **Linux:** `sudo apt install stockfish` (Ubuntu/Debian) or download it from https://stockfish.dev
- **macOS:** `brew install stockfish`
- **Windows:** Download the Stockfish executable and either add it to your system `PATH` or specify the `STOCKFISH_PATH` environment variable.

###  Configuration (Optional)

Environment variables:

- `STOCKFISH_PATH` — Path to the Stockfish executable (default: `stockfish`)
- `STOCKFISH_DEPTH` — Search depth (default: `15`)

Example `.env`:

```env
STOCKFISH_PATH=/usr/bin/stockfish
STOCKFISH_DEPTH=15
```

