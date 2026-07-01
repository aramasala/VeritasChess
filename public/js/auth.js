(function() {
  if (window.location.search.indexOf('session=expired') !== -1) {
    window.history.replaceState({}, '', 'index.html');
    setTimeout(function() {
      var el = document.getElementById('errorMessage');
      if (el) { el.textContent = 'Սեսիան ավարտված է. Խնդրում ենք նորից մուտք գործել'; el.style.display = 'block'; el.classList.remove('success-message'); el.classList.add('error-message-global'); setTimeout(function() { el.style.display = 'none'; }, 5000); }
    }, 100);
  }
  var translations = {
    hy: { LOGIN_SUCCESS: 'Մուտքը հաջող էր', REGISTER_SUCCESS: 'Գրանցումը ավարտված է', INVALID_CREDENTIALS: 'Սխալ օգտանուն կամ գաղտնաբառ', USER_EXISTS: 'Օգտանունը կամ էլ. փոստը արդեն գոյություն ունի', SERVER_ERROR: 'Սերվերի սխալ', USERNAME_TOO_SHORT: 'Օգտանունը առնվազն 3 նիշ', PASSWORD_TOO_SHORT: 'Գաղտնաբառը առնվազն 6 նիշ', INVALID_EMAIL: 'Նշված էլ. փոստը վավեր չէ' },
    en: { LOGIN_SUCCESS: 'Login successful', REGISTER_SUCCESS: 'Registration completed', INVALID_CREDENTIALS: 'Invalid username or password', USER_EXISTS: 'Username or email already exists', SERVER_ERROR: 'Server error', USERNAME_TOO_SHORT: 'Username at least 3 characters', PASSWORD_TOO_SHORT: 'Password at least 6 characters', INVALID_EMAIL: 'Invalid email' },
    ru: { LOGIN_SUCCESS: 'Вход выполнен', REGISTER_SUCCESS: 'Регистрация завершена', INVALID_CREDENTIALS: 'Неверный логин или пароль', USER_EXISTS: 'Имя или email уже существуют', SERVER_ERROR: 'Ошибка сервера', USERNAME_TOO_SHORT: 'Имя не менее 3 символов', PASSWORD_TOO_SHORT: 'Пароль не менее 6 символов', INVALID_EMAIL: 'Неверный email' }
  };
  function lang() { return localStorage.getItem('preferredLanguage') || 'hy'; }
  function t(key) { var L = translations[lang()] || translations.hy; return L[key] || key; }
  function showSuccess(msg) {
    var el = document.getElementById('successMessage');
    if (el) { el.textContent = msg; el.style.display = 'block'; setTimeout(function() { el.style.display = 'none'; }, 3000); }
  }
  function showError(msg) {
    var el = document.getElementById('errorMessage');
    if (el) { el.textContent = msg; el.style.display = 'block'; setTimeout(function() { el.style.display = 'none'; }, 4000); }
  }
  function showForm(type) {
    var login = document.getElementById('loginContainer');
    var reg = document.getElementById('registerContainer');
    if (type === 'register') { if (login) login.classList.remove('active'); if (reg) reg.classList.add('active'); }
    else { if (reg) reg.classList.remove('active'); if (login) login.classList.add('active'); }
  }
  document.getElementById('showRegister').addEventListener('click', function(e) { e.preventDefault(); showForm('register'); });
  document.getElementById('showLogin').addEventListener('click', function(e) { e.preventDefault(); showForm('login'); });
  document.getElementById('loginForm').addEventListener('submit', async function(e) {
    e.preventDefault();
    var username = document.getElementById('loginUsername').value.trim();
    var password = document.getElementById('loginPassword').value.trim();
    if (username.length < 3) { showError(t('USERNAME_TOO_SHORT')); return; }
    if (password.length < 6) { showError(t('PASSWORD_TOO_SHORT')); return; }
    try {
      var data = await fetchApi('/api/auth/login', { method: 'POST', body: JSON.stringify({ username: username, password: password }) });
      localStorage.setItem('authToken', data.token);
      localStorage.setItem('user', JSON.stringify(data.user));
      showSuccess(t('LOGIN_SUCCESS'));
      setTimeout(function() { window.location.href = 'dashboard.html'; }, 800);
    } catch (err) {
      showError(t('INVALID_CREDENTIALS'));
    }
  });
  document.getElementById('registerForm').addEventListener('submit', async function(e) {
    e.preventDefault();
    var username = document.getElementById('regUsername').value.trim();
    var email = document.getElementById('regEmail').value.trim();
    var password = document.getElementById('regPassword').value.trim();
    var preferredLanguage = document.getElementById('regLanguage').value;
    if (username.length < 3) { showError(t('USERNAME_TOO_SHORT')); return; }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { showError(t('INVALID_EMAIL')); return; }
    if (password.length < 6) { showError(t('PASSWORD_TOO_SHORT')); return; }
    try {
      var data = await fetchApi('/api/auth/register', { method: 'POST', body: JSON.stringify({ username: username, email: email, password: password, preferredLanguage: preferredLanguage }) });
      localStorage.setItem('authToken', data.token);
      localStorage.setItem('user', JSON.stringify(data.user));
      showSuccess(t('REGISTER_SUCCESS'));
      showForm('login');
      document.getElementById('registerForm').reset();
    } catch (err) {
      showError(t('USER_EXISTS'));
    }
  });
  document.getElementById('languageSelect').addEventListener('change', function(e) { localStorage.setItem('preferredLanguage', e.target.value); });
  document.getElementById('languageSelect').value = lang();
})();
