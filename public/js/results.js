(function() {
  if (!localStorage.getItem('authToken')) {
    window.location.href = 'index.html';
    return;
  }
  var params = new URLSearchParams(window.location.search);
  var gameId = params.get('gameId') || sessionStorage.getItem('gameId');
  if (!gameId) {
    window.location.href = 'dashboard.html';
    return;
  }

  var totalScoreEl = document.getElementById('totalScore');
  var resultsListEl = document.getElementById('resultsList');

  var computerTotalSpan = document.getElementById('computerTotalSpan');
  fetchApi('/api/game/' + gameId + '/results').then(function(data) {
    if (!data) return;
    var total = data.totalScore != null ? data.totalScore : (data.answers || []).reduce(function(s, a) { return s + (a.score != null ? a.score : 0); }, 0);
    totalScoreEl.textContent = typeof total === 'number' && !isNaN(total) ? total.toFixed(2) : '0';
    if (data.computerTotal != null && computerTotalSpan) {
      computerTotalSpan.textContent = ' · Համակարգիչ (ուժ ' + (data.engineStrength || '?') + '): ' + (typeof data.computerTotal === 'number' ? data.computerTotal.toFixed(2) : data.computerTotal);
    }
    if (data.answers && data.answers.length) {
      resultsListEl.innerHTML = '';
      data.answers.forEach(function(a, i) {
        var val = a.value != null ? a.value : '—';
        var et = (a.etalon != null ? a.etalon : (data.etalons && data.etalons[i] != null ? data.etalons[i] : null));
        var etStr = et != null ? et : '—';
        var sc = a.score != null && !isNaN(a.score) ? a.score.toFixed(2) : '0';
        var compAns = data.computerAnswers && data.computerAnswers[i] != null ? data.computerAnswers[i] : null;
        var compSc = data.computerScores && data.computerScores[i] != null && !isNaN(data.computerScores[i]) ? data.computerScores[i].toFixed(2) : '—';
        var compStr = compAns != null ? 'Համակարգիչ <strong>' + compAns + '</strong> (' + compSc + ')' : '';
        var row = document.createElement('div');
        row.className = 'result-row';
        row.innerHTML = '<span>Դիրք ' + (i + 1) + ': Էտալոն <strong>' + etStr + '</strong> · Ձեր պատասխան <strong>' + val + '</strong> (' + sc + ')' + (compStr ? ' · ' + compStr : '') + '</span>';
        resultsListEl.appendChild(row);
      });
    }
    if (data.winner) {
      var p = document.createElement('p');
      p.className = 'winner-msg';
      p.style.color = '#BFA4E5';
      p.textContent = 'Հաղթող: ' + data.winner;
      resultsListEl.appendChild(p);
    }
  }).catch(function(err) {
    if (totalScoreEl) totalScoreEl.textContent = '—';
    if (resultsListEl) {
      resultsListEl.innerHTML = '';
      var msg = document.createElement('p');
      msg.className = 'error-message';
      msg.style.marginTop = '1rem';
      msg.textContent = err && err.message ? err.message : 'Խաղի արդյունքները բեռնել չհաջողվեց.';
      resultsListEl.appendChild(msg);
    }
  });
})();
