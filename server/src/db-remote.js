/**
 * Masofaviy baza (Upstash Redis REST yoki Vercel KV).
 *
 * Vercel'da fayl tizimi vaqtinchalik (/tmp), shuning uchun baza shu yerda
 * saqlanadi. Muhit o'zgaruvchilari bo'lmasa (lokal ishlab chiqishda) hech
 * narsa qilinmaydi — baza /data/db.json faylida qoladi.
 */

const URL_BASE = (
  process.env.UPSTASH_REDIS_REST_URL ||
  process.env.KV_REST_API_URL ||
  ''
).replace(/\/+$/, '');

const TOKEN = process.env.UPSTASH_REDIS_REST_TOKEN || process.env.KV_REST_API_TOKEN || '';

/** Baza uchun bitta kalit — butun db.json shu yerda saqlanadi. */
const KEY = 'tezbozor:db';

export const remoteBormi = Boolean(URL_BASE && TOKEN);

function sarlavha() {
  return { Authorization: `Bearer ${TOKEN}` };
}

/** Masofaviy bazani o'qiydi; kalit bo'sh bo'lsa null qaytaradi. */
export async function remoteGet() {
  if (!remoteBormi) return null;
  const res = await fetch(`${URL_BASE}/get/${KEY}`, {
    headers: sarlavha(),
    cache: 'no-store',
  });
  if (!res.ok) throw new Error(`masofaviy baza o'qilmadi (${res.status})`);
  const data = await res.json().catch(() => ({}));
  return typeof data.result === 'string' && data.result ? data.result : null;
}

/** Butun bazani masofaviy kalitga yozadi. */
export async function remoteSet(json) {
  if (!remoteBormi) return;
  const res = await fetch(`${URL_BASE}/set/${KEY}`, {
    method: 'POST',
    headers: { ...sarlavha(), 'Content-Type': 'text/plain' },
    body: json,
  });
  if (!res.ok) throw new Error(`masofaviy baza yozilmadi (${res.status})`);
}
