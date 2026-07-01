(function () {
  if (!localStorage.getItem('authToken')) {
    window.location.href = 'index.html';
    return;
  }
  const user = JSON.parse(localStorage.getItem('user') || '{}');
  document.getElementById('userName').textContent = user.username || '';

  document.getElementById('logoutLink').addEventListener('click', (e) => {
    e.preventDefault();
    localStorage.removeItem('authToken');
    localStorage.removeItem('user');
    window.location.href = 'index.html';
  });

  const gameMode = document.getElementById('gameMode');
  const engineStrengthGroup = document.getElementById('engineStrengthGroup');
  gameMode.addEventListener('change', () => {
    engineStrengthGroup.style.display = gameMode.value === 'single' ? 'block' : 'none';
  });
  engineStrengthGroup.style.display = gameMode.value === 'single' ? 'block' : 'none';

  const engineStrength = document.getElementById('engineStrength');
  const engineStrengthValue = document.getElementById('engineStrengthValue');
  engineStrength.addEventListener('input', () => { engineStrengthValue.textContent = engineStrength.value; });

  document.getElementById('gameSetupForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    var submitBtn = e.target.querySelector('button[type="submit"]');
    if (submitBtn) {
      submitBtn.disabled = true;
      submitBtn.textContent = 'Խաղը ստեղծվում է… (Stockfish)';
    }
    const mode = gameMode.value;
    const timeMinutes = parseInt(document.getElementById('gameTime').value, 10);
    const engineStrengthVal = parseInt(engineStrength.value, 10);
    try {
      const data = await fetchApi('/api/game/create', {
        method: 'POST',
        body: JSON.stringify({ mode, timeMinutes, engineStrength: engineStrengthVal })
      });
      sessionStorage.setItem('gameId', data.gameId);
      sessionStorage.setItem('fens', JSON.stringify(data.fens));
      sessionStorage.setItem('timePerPosition', String(data.timePerPosition));
      if (mode === 'multi' && data.inviteLink) {
        const base = window.location.origin + window.location.pathname.replace(/[^/]+$/, '');
        const fullLink = base + 'dashboard.html?join=' + data.gameId;
        document.getElementById('inviteLink').value = fullLink;
        document.getElementById('inviteBox').style.display = 'block';
        document.getElementById('copyInviteBtn').onclick = () => {
          navigator.clipboard.writeText(fullLink);
          document.getElementById('copyInviteBtn').textContent = 'Պատճենված';
        };
      }
      window.location.href = 'game.html';
    } catch (err) {
      const el = document.getElementById('errorMessage');
      el.textContent = err.message || 'Սխալ';
      el.style.display = 'block';
      if (submitBtn) { submitBtn.disabled = false; submitBtn.textContent = 'Սկսել խաղը'; }
    }
  });

  document.getElementById('joinGameBtn').addEventListener('click', async () => {
    const gameId = document.getElementById('joinGameId').value.trim();
    if (!gameId) return;
    try {
      const data = await fetchApi('/api/game/join/' + gameId);
      sessionStorage.setItem('gameId', gameId);
      sessionStorage.setItem('fens', JSON.stringify(data.fens));
      sessionStorage.setItem('timePerPosition', String(data.timePerPosition));
      window.location.href = 'game.html';
    } catch (err) {
      const el = document.getElementById('errorMessage');
      el.textContent = err.message || 'Խաղը չի գտնվել';
      el.style.display = 'block';
    }
  });

  const params = new URLSearchParams(window.location.search);
  const joinId = params.get('join');
  if (joinId) {
    document.getElementById('joinGameId').value = joinId;
  }
})();
