const API_BASE = '';

function getToken() {
  return localStorage.getItem('authToken');
}

function getAuthHeaders() {
  const token = getToken();
  return {
    'Content-Type': 'application/json',
    ...(token ? { 'Authorization': 'Bearer ' + token } : {})
  };
}

async function fetchApi(path, options) {
  options = options || {};
  const url = path.startsWith('http') ? path : API_BASE + path;
  const res = await fetch(url, {
    ...options,
    headers: { ...getAuthHeaders(), ...(options.headers || {}) }
  });
  const data = res.ok ? await res.json().catch(function() { return {}; }) : await res.json().catch(function() { return { error: res.statusText }; });
  if (!res.ok) {
    if (res.status === 401) {
      localStorage.removeItem('authToken');
      localStorage.removeItem('user');
      if (!window.location.pathname.includes('index.html') && window.location.pathname.indexOf('index') === -1) {
        window.location.href = 'index.html?session=expired';
        return Promise.reject(new Error(data.error || data.message || 'Session expired'));
      }
    }
    return Promise.reject(new Error(data.error || data.message || data.details || 'Request failed'));
  }
  return data;
}
