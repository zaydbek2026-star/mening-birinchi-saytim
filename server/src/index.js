import express from 'express';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { getDb, save } from './store.js';
import { CATEGORIES, ORDER_STATUSES } from './data/categories.js';
import {
  listProducts,
  getProduct,
  createProduct,
  updateProduct,
  deleteProduct,
  categoryCounts,
} from './products.js';
import { createOrder, listOrders, updateOrderStatus, dailyReport } from './orders.js';

const PORT = Number(process.env.PORT) || 4000;
const DATA_DIR = process.env.DATA_DIR || '/data';
const UPLOAD_DIR = path.join(DATA_DIR, 'uploads');
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || 'tezbozor';
const SESSION_SECRET = process.env.SESSION_SECRET || 'tezbozor-dev-session';
const TOKEN_TTL = 1000 * 60 * 60 * 24 * 7;

fs.mkdirSync(UPLOAD_DIR, { recursive: true });

const app = express();
app.use(express.json({ limit: '12mb' }));

/* ----------------------------- admin sessiya ----------------------------- */

const b64 = (buf) => Buffer.from(buf).toString('base64url');

function createToken() {
  const payload = b64(JSON.stringify({ exp: Date.now() + TOKEN_TTL }));
  const sig = crypto.createHmac('sha256', SESSION_SECRET).update(payload).digest('base64url');
  return `${payload}.${sig}`;
}

function verifyToken(token) {
  if (typeof token !== 'string' || !token.includes('.')) return false;
  const [payload, sig] = token.split('.');
  const expected = crypto.createHmac('sha256', SESSION_SECRET).update(payload).digest('base64url');
  if (sig.length !== expected.length) return false;
  if (!crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(expected))) return false;
  try {
    return JSON.parse(Buffer.from(payload, 'base64url').toString()).exp > Date.now();
  } catch {
    return false;
  }
}

function adminOnly(req, res, next) {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : '';
  if (!verifyToken(token)) return res.status(401).json({ xato: 'Avtorizatsiya kerak' });
  return next();
}

/* -------------------------------- telegram ------------------------------- */

async function notifyTelegram(order) {
  const { telegram } = getDb().settings;
  if (!telegram?.enabled || !telegram?.token || !telegram?.chatId) return false;
  const lines = [
    '🛒 Yangi buyurtma — TEZ BOZOR',
    `№ ${order.raqam}`,
    `Mijoz: ${order.ism}`,
    `Telefon: ${order.telefon}`,
    `Manzil: ${order.manzil}`,
    `To'lov: ${order.tolov === 'karta' ? 'Karta' : 'Naqd'}`,
    '',
    ...order.items.map((i) => `• ${i.nom} × ${i.qty} = ${i.narx * i.qty} so'm`),
    '',
    `Jami: ${order.jami} so'm`,
  ];
  try {
    const res = await fetch(`https://api.telegram.org/bot${telegram.token}/sendMessage`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ chat_id: telegram.chatId, text: lines.join('\n') }),
    });
    return res.ok;
  } catch (error) {
    console.warn('[telegram] yuborilmadi:', error.message);
    return false;
  }
}

/* --------------------------------- public -------------------------------- */

app.get('/api/health', (_req, res) => res.json({ ok: true }));

app.get('/api/categories', (_req, res) => {
  const counts = categoryCounts();
  res.json(CATEGORIES.map((c) => ({ ...c, soni: counts[c.slug] || 0 })));
});

app.get('/api/settings', (_req, res) => {
  const { banner, yetkazish_narxi, whatsapp } = getDb().settings;
  res.json({ banner, yetkazish_narxi: yetkazish_narxi || 0, whatsapp: whatsapp || '' });
});

app.get('/api/products', (req, res) => {
  const { kategoriya, q, chegirma, mashhur } = req.query;
  res.json(
    listProducts({
      kategoriya,
      q,
      chegirma: chegirma === '1' || chegirma === 'true',
      mashhur: mashhur === '1' || mashhur === 'true',
    }),
  );
});

app.get('/api/products/:id', (req, res) => {
  const product = getProduct(req.params.id);
  if (!product) return res.status(404).json({ xato: 'Mahsulot topilmadi' });
  return res.json(product);
});

app.post('/api/orders', async (req, res) => {
  try {
    const order = createOrder(req.body || {});
    res.status(201).json(order);
    notifyTelegram(order).then((ok) => {
      if (ok) console.log(`[telegram] ${order.raqam} yuborildi`);
    });
  } catch (error) {
    res.status(400).json({ xato: error.message });
  }
});

app.get('/api/orders', (req, res) => {
  res.json(listOrders({ telefon: req.query.telefon }));
});

app.get('/api/order-statuses', (_req, res) => res.json(ORDER_STATUSES));

/* ---------------------------------- admin -------------------------------- */

app.post('/api/admin/login', (req, res) => {
  const parol = String(req.body?.parol ?? '');
  const a = Buffer.from(parol);
  const b = Buffer.from(ADMIN_PASSWORD);
  const ok = a.length === b.length && crypto.timingSafeEqual(a, b);
  if (!ok) return res.status(401).json({ xato: 'Parol noto‘g‘ri' });
  return res.json({ token: createToken() });
});

app.get('/api/admin/stats', adminOnly, (_req, res) => {
  const products = getDb().products;
  res.json({
    ...dailyReport(),
    mahsulot_soni: products.length,
    tugagan_soni: products.filter((p) => p.bor_yoqligi === false).length,
    chegirma_soni: products.filter((p) => Number(p.eski_narx) > Number(p.narx)).length,
  });
});

app.get('/api/admin/orders', adminOnly, (_req, res) => res.json(listOrders({})));

app.patch('/api/admin/orders/:id', adminOnly, (req, res) => {
  try {
    const order = updateOrderStatus(req.params.id, req.body?.holat);
    if (!order) return res.status(404).json({ xato: 'Buyurtma topilmadi' });
    return res.json(order);
  } catch (error) {
    return res.status(400).json({ xato: error.message });
  }
});

app.post('/api/admin/products', adminOnly, (req, res) => {
  try {
    res.status(201).json(createProduct(req.body || {}));
  } catch (error) {
    res.status(400).json({ xato: error.message });
  }
});

app.patch('/api/admin/products/:id', adminOnly, (req, res) => {
  const product = updateProduct(req.params.id, req.body || {});
  if (!product) return res.status(404).json({ xato: 'Mahsulot topilmadi' });
  return res.json(product);
});

app.delete('/api/admin/products/:id', adminOnly, (req, res) => {
  const ok = deleteProduct(req.params.id);
  if (!ok) return res.status(404).json({ xato: 'Mahsulot topilmadi' });
  return res.json({ ok: true });
});

app.patch('/api/admin/settings', adminOnly, (req, res) => {
  const db = getDb();
  const body = req.body || {};
  if (body.banner) db.settings.banner = { ...db.settings.banner, ...body.banner };
  if (body.telegram) db.settings.telegram = { ...db.settings.telegram, ...body.telegram };
  if (body.whatsapp !== undefined) db.settings.whatsapp = String(body.whatsapp || '');
  save();
  res.json(db.settings);
});

app.get('/api/admin/settings', adminOnly, (_req, res) => res.json(getDb().settings));

app.post('/api/admin/telegram-test', adminOnly, async (_req, res) => {
  const { telegram } = getDb().settings;
  if (!telegram?.token || !telegram?.chatId) {
    return res.status(400).json({ xato: 'Telegram token va chat ID kiriting' });
  }
  try {
    const r = await fetch(`https://api.telegram.org/bot${telegram.token}/sendMessage`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ chat_id: telegram.chatId, text: 'TEZ BOZOR: test xabar ✅' }),
    });
    if (!r.ok) return res.status(400).json({ xato: 'Telegram xabar yuborilmadi' });
    return res.json({ ok: true });
  } catch {
    return res.status(400).json({ xato: 'Telegram bilan aloqa yo‘q' });
  }
});

app.post('/api/admin/upload', adminOnly, (req, res) => {
  const dataUrl = String(req.body?.dataUrl ?? '');
  const match = dataUrl.match(/^data:image\/(png|jpeg|jpg|webp);base64,(.+)$/);
  if (!match) return res.status(400).json({ xato: 'Faqat rasm yuklash mumkin' });
  const ext = match[1] === 'jpeg' ? 'jpg' : match[1];
  const name = `p-${Date.now()}-${Math.random().toString(36).slice(2, 7)}.${ext}`;
  fs.writeFileSync(path.join(UPLOAD_DIR, name), Buffer.from(match[2], 'base64'));
  return res.json({ rasm: `/api/uploads/${name}` });
});

app.use('/api/uploads', express.static(UPLOAD_DIR, { maxAge: '7d' }));

app.use((_req, res) => res.status(404).json({ xato: 'Topilmadi' }));

app.listen(PORT, '0.0.0.0', () => {
  console.log(`TEZ BOZOR API ${PORT}-portda ishga tushdi`);
});
