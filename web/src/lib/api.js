const TOKEN_KEY = 'tezbozor_admin_token';

async function parse(res) {
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.xato || 'Xatolik yuz berdi');
  return data;
}

export const api = {
  get: (url) => fetch(url).then(parse),
  post: (url, body) =>
    fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body || {}),
    }).then(parse),
};

export function adminToken() {
  return localStorage.getItem(TOKEN_KEY) || '';
}

export function setAdminToken(token) {
  if (token) localStorage.setItem(TOKEN_KEY, token);
  else localStorage.removeItem(TOKEN_KEY);
}

async function adminFetch(url, options = {}) {
  const res = await fetch(url, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${adminToken()}`,
      ...(options.headers || {}),
    },
  });
  if (res.status === 401) {
    setAdminToken('');
    throw new Error('Sessiya tugadi, qaytadan kiring');
  }
  return parse(res);
}

export const adminApi = {
  get: (url) => adminFetch(url),
  post: (url, body) => adminFetch(url, { method: 'POST', body: JSON.stringify(body || {}) }),
  patch: (url, body) => adminFetch(url, { method: 'PATCH', body: JSON.stringify(body || {}) }),
  del: (url) => adminFetch(url, { method: 'DELETE' }),
};
