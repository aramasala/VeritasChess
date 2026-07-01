(function() {
  
  var PIECE_UNICODE = {
    P: { w: '\u2659', b: '\u265F' },  // Pawn   ♙ ♟
    R: { w: '\u2656', b: '\u265C' },  // Rook   ♖ ♜
    N: { w: '\u2658', b: '\u265E' },  // Knight ♘ ♞
    B: { w: '\u2657', b: '\u265D' },  // Bishop ♗ ♝
    Q: { w: '\u2655', b: '\u265B' },  // Queen  ♕ ♛
    K: { w: '\u2654', b: '\u265A' }   // King   ♔ ♚
  };
  var FEN_TO_PIECE = {
    P: 'P', p: 'p', R: 'R', r: 'r', N: 'N', n: 'n', B: 'B', b: 'b', Q: 'Q', q: 'q', K: 'K', k: 'k'
  };

  
  function parseFen(fen) {
    var part = (fen && typeof fen === 'string') ? fen.trim().split(/\s+/)[0] : '';
    if (!part) return null;
    var ranks = part.split('/');
    if (ranks.length !== 8) return null;
    var board = [];
    for (var r = 0; r < 8; r++) {
      var row = [];
      var str = ranks[r];
      for (var i = 0; i < str.length && row.length < 8; i++) {
        var ch = str[i];
        if (ch >= '1' && ch <= '8') {
          var empty = Math.min(parseInt(ch, 10), 8 - row.length);
          for (var e = 0; e < empty; e++) row.push(null);
        } else if (FEN_TO_PIECE[ch]) {
          var type = FEN_TO_PIECE[ch].toUpperCase();
          var color = ch === ch.toUpperCase() ? 'w' : 'b';
          row.push(PIECE_UNICODE[type][color]);
        }
      }
      while (row.length < 8) row.push(null);
      board.push(row.slice(0, 8));
    }
    return board;
  }

  
  function renderBoard(container, fen) {
    var board = parseFen(fen);
    container.innerHTML = '';
    if (!board) {
      container.textContent = 'Դիրքը բեռնվում է...';
      return;
    }
    for (var r = 0; r < 8; r++) {
      for (var c = 0; c < 8; c++) {
        var sq = document.createElement('div');
        sq.className = 'square' + ((r + c) % 2 === 1 ? ' dark' : '');
        var piece = board[r][c];
        sq.textContent = piece || '';
        if (piece) sq.classList.add('has-piece');
        container.appendChild(sq);
      }
    }
  }

  if (!localStorage.getItem('authToken')) {
    window.location.href = 'index.html';
    return;
  }

  var gameId = sessionStorage.getItem('gameId');
  var fensJson = sessionStorage.getItem('fens');
  var timePerPosition = parseInt(sessionStorage.getItem('timePerPosition'), 10) || 18;

  if (!gameId || !fensJson) {
    window.location.href = 'dashboard.html';
    return;
  }

  var fens = JSON.parse(fensJson);
  var total = fens.length;
  var currentIndex = 0;
  var timerId = null;
  var timerEl = document.getElementById('timer');
  var counterEl = document.getElementById('positionCounter');
  var totalEl = document.getElementById('positionTotal');
  var boardEl = document.getElementById('chessBoard');
  var evalInput = document.getElementById('evalInput');
  var submitBtn = document.getElementById('submitEvalBtn');

  totalEl.textContent = total;

  function showError(msg) {
    var el = document.getElementById('errorMessage');
    el.textContent = msg;
    el.style.display = 'block';
    setTimeout(function() { el.style.display = 'none'; }, 4000);
  }

  function stopTimer() {
    if (timerId) { clearInterval(timerId); timerId = null; }
  }

  function sendAnswer(value, cb) {
    fetchApi('/api/game/' + gameId + '/answer', {
      method: 'POST',
      body: JSON.stringify({ positionIndex: currentIndex, value: value })
    }).then(cb).catch(function(err) { showError(err.message); });
  }

  function nextPosition() {
    stopTimer();
    currentIndex++;
    if (currentIndex >= total) {
      window.location.href = 'results.html?gameId=' + encodeURIComponent(gameId);
      return;
    }
    showPosition();
    startTimer();
  }

  function showPosition() {
    counterEl.textContent = currentIndex + 1;
    renderBoard(boardEl, fens[currentIndex]);
    evalInput.value = '';
    evalInput.focus();
    timerEl.textContent = timePerPosition;
  }

  function startTimer() {
    var left = timePerPosition;
    timerEl.textContent = left;
    timerId = setInterval(function() {
      left--;
      timerEl.textContent = left;
      if (left <= 0) {
        sendAnswer(null, function() { nextPosition(); });
      }
    }, 1000);
  }

  submitBtn.addEventListener('click', function() {
    var raw = evalInput.value.trim().replace(',', '.');
    var value = null;
    if (raw !== '') {
      var num = parseFloat(raw);
      if (!isNaN(num)) value = num;
    }
    submitBtn.disabled = true;
    sendAnswer(value, function() {
      submitBtn.disabled = false;
      nextPosition();
    });
  });

  evalInput.addEventListener('keydown', function(e) {
    if (e.key === 'Enter') submitBtn.click();
  });

  showPosition();
  startTimer();
})();
