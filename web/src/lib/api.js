import { fallbackGet } from './fallback.js';

const TOKEN_KEY = 'tezbozor_admin_token';
const TIMEOUT_MS = 8000;

async function parse(res) {
  const turi = res.headers.get('content-type') || '';
  // Server HTML qaytarsa (masalan, Vercel xato sahifasi) JSON deb o'qib bo'lmaydi.
  if (!turi.includes('application/json')) {
    throw new Error(res.ok ? 'Server javobi noto‘g‘ri' : 'Xatolik yuz berdi');
  }
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.xato || 'Xatolik yuz berdi');
  return data;
}

/** O'qish so'rovi: javob kelmasa ham mahalliy katalog bilan do'kon ochiladi. */
async function getWithFallback(url) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
  try {
    const res = await fetch(url, { signal: controller.signal });
    return await parse(res);
  } catch (error) {
    const zaxira = fallbackGet(url);
    if (zaxira !== undefined) return zaxira;
    throw error;
  } finally {
    clearTimeout(timer);
  }
}

export const api = {
  get: (url) => getWithFallback(url),
  post: (url, body) =>
    fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body || {}),
    }).then(parse),
  patch: (url, body) =>
    fetch(url, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body || {}),
    }).then(parse),
};

/** Admin panel parolsiz ochiq — token yuborilmaydi. */
async function adminFetch(url, options = {}) {
  const res = await fetch(url, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    },
  });
  return parse(res);
}

export const adminApi = {
  get: (url) => adminFetch(url),
  post: (url, body) => adminFetch(url, { method: 'POST', body: JSON.stringify(body || {}) }),
  patch: (url, body) => adminFetch(url, { method: 'PATCH', body: JSON.stringify(body || {}) }),
  del: (url) => adminFetch(url, { method: 'DELETE' }),
};

export function adminToken() {
  return localStorage.getItem(TOKEN_KEY) || '';
}

export function setAdminToken(token) {
  if (token) localStorage.setItem(TOKEN_KEY, token);
  else localStorage.removeItem(TOKEN_KEY);
}
