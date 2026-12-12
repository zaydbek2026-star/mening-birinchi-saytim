import express from 'express';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import AdmZip from 'adm-zip';
import { getDb, save } from './store.js';
import { CATEGORIES, CATEGORY_SLUGS, ORDER_STATUSES } from './data/categories.js';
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

fs.mkdirSync(UPLOAD_DIR, { recursive: true });

const app = express();
// ZIP import uchun katta hajm kerak (102 ta rasm)
app.use(express.json({ limit: '120mb' }));

/* -------------------------------- xabarnoma ------------------------------- */

/** Bot tokeni Secrets dagi TELEGRAM_BOT_TOKEN dan olinadi; sozlamalardagi qiymat ustun turadi. */
const ADMIN_CHAT_ID = process.env.TELEGRAM_CHAT_ID || '7265050173';

function telegramConfig() {
  const t = getDb().settings.telegram || {};
  return {
    token: t.token || process.env.TELEGRAM_BOT_TOKEN || '',
    chatId: t.chatId || ADMIN_CHAT_ID,
    username: t.username || '',
  };
}

async function sendTelegram(chatId, text) {
  const { token } = telegramConfig();
  if (!token || !chatId) return false;
  try {
    const res = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ chat_id: chatId, text }),
    });
    if (!res.ok) console.warn('[telegram] javob kodi', res.status);
    return res.ok;
  } catch (error) {
    console.warn('[telegram] yuborilmadi:', error.message);
    return false;
  }
}

/** Admin WhatsApp raqamiga yuboriladigan matn tayyorlanadi (Business API ulanmagan). */
function notifyWhatsApp(matn) {
  const raqam = String(getDb().settings.whatsapp || '').replace(/\D/g, '');
  if (!raqam) return false;
  console.log(`[whatsapp] admin +${raqam} uchun xabar tayyor:\n${matn}`);
  return true;
}

function orderMatn(order) {
  return [
    `🛒 Yangi buyurtma ${order.raqam}`,
    `Summa: ${order.jami} so'm`,
    `Mijoz: ${order.ism}, ${order.telefon}`,
    `Manzil: ${order.manzil}`,
    '',
    ...order.items.map((i) => `• ${i.nom} × ${i.qty} = ${i.narx * i.qty} so'm`),
  ].join('\n');
}

const HOLAT_XABAR = {
  tayyorlanmoqda: 'Buyurtmangiz Tayyorlanmoqda, TEZ BOZOR',
  yolda: 'Kuryer yo‘lda, 30 daqiqada eshigingizda',
  yetkazildi: 'Buyurtmangiz Yetkazildi, rahmat!',
};

/** Mijozning Telegram chat ID si bo'lsa o'shanga, bo'lmasa admin chat ID siga yuboriladi. */
function holatXabarYubor(order) {
  const matn = HOLAT_XABAR[order.holat];
  if (!matn) return;
  const chatId = order.telegram_chat_id || telegramConfig().chatId;
  sendTelegram(chatId, matn).then((ok) => {
    if (ok) console.log(`[telegram] ${order.raqam} holati: ${order.holat}`);
  });
}

/* --------------------------------- public -------------------------------- */

app.get('/api/health', (_req, res) => res.json({ ok: true }));

app.get('/api/categories', (_req, res) => {
  const counts = categoryCounts();
  res.json(CATEGORIES.map((c) => ({ ...c, soni: counts[c.slug] || 0 })));
});

app.get('/api/settings', (_req, res) => {
  const { banner, yetkazish_narxi, whatsapp, telegram } = getDb().settings;
  res.json({
    banner,
    yetkazish_narxi: yetkazish_narxi || 0,
    whatsapp: whatsapp || '',
    telegram_username: telegram?.username || '',
  });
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

app.post('/api/orders', (req, res) => {
  try {
    const order = createOrder(req.body || {});
    res.status(201).json(order);
    const matn = orderMatn(order);
    notifyWhatsApp(matn);
    sendTelegram(telegramConfig().chatId, matn).then((ok) => {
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
/* Admin panel parolsiz ochiq (do'kon egasi tanlovi). */

app.get('/api/admin/stats', (_req, res) => {
  const products = getDb().products;
  res.json({
    ...dailyReport(),
    mahsulot_soni: products.length,
    tugagan_soni: products.filter((p) => p.bor_yoqligi === false).length,
    chegirma_soni: products.filter((p) => Number(p.eski_narx) > Number(p.narx)).length,
  });
});

app.get('/api/admin/orders', (_req, res) => res.json(listOrders({})));

app.patch('/api/admin/orders/:id', (req, res) => {
  try {
    const order = updateOrderStatus(req.params.id, req.body?.holat);
    if (!order) return res.status(404).json({ xato: 'Buyurtma topilmadi' });
    holatXabarYubor(order);
    return res.json(order);
  } catch (error) {
    return res.status(400).json({ xato: error.message });
  }
});

app.post('/api/admin/products', (req, res) => {
  try {
    res.status(201).json(createProduct(req.body || {}));
  } catch (error) {
    res.status(400).json({ xato: error.message });
  }
});

app.patch('/api/admin/products/:id', (req, res) => {
  const product = updateProduct(req.params.id, req.body || {});
  if (!product) return res.status(404).json({ xato: 'Mahsulot topilmadi' });
  return res.json(product);
});

app.delete('/api/admin/products/:id', (req, res) => {
  const ok = deleteProduct(req.params.id);
  if (!ok) return res.status(404).json({ xato: 'Mahsulot topilmadi' });
  return res.json({ ok: true });
});

/** ZIP ichidagi har bir rasm nomidan mahsulot yasaydi: JACOBS_Monarch_95g.jpg -> "JACOBS Monarch 95g". */
app.post('/api/admin/products/zip', (req, res) => {
  const dataUrl = String(req.body?.dataUrl ?? '');
  const slug = CATEGORY_SLUGS.includes(req.body?.kategoriya)
    ? req.body.kategoriya
    : CATEGORY_SLUGS[0];
  const match = dataUrl.match(/^data:[^;]*;base64,(.+)$/);
  if (!match) return res.status(400).json({ xato: 'ZIP fayl yuborilmadi' });

  let entries;
  try {
    const zip = new AdmZip(Buffer.from(match[1], 'base64'));
    entries = zip.getEntries().filter((e) => {
      if (e.isDirectory) return false;
      const fayl = e.entryName.split('/').pop() || '';
      if (fayl.startsWith('._') || e.entryName.includes('__MACOSX')) return false;
      return /\.(jpe?g|png|webp)$/i.test(fayl);
    });
  } catch {
    return res.status(400).json({ xato: 'ZIP faylni o‘qib bo‘lmadi' });
  }
  if (!entries.length) return res.status(400).json({ xato: 'ZIP ichida rasm topilmadi' });

  const mavjud = new Set(getDb().products.map((p) => `${p.kategoriya}|${p.nom.toLowerCase()}`));
  const qoshildi = [];
  let otkazildi = 0;

  for (const entry of entries) {
    const fayl = entry.entryName.split('/').pop();
    const nom = fayl
      .replace(/\.[^.]+$/, '')
      .replace(/_+/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
    if (!nom) {
      otkazildi += 1;
      continue;
    }
    const kalit = `${slug}|${nom.toLowerCase()}`;
    if (mavjud.has(kalit)) {
      otkazildi += 1;
      continue;
    }
    const ext = (fayl.match(/\.([^.]+)$/)?.[1] || 'jpg').toLowerCase().replace('jpeg', 'jpg');
    const saqlanadigan = `z-${Date.now()}-${crypto.randomBytes(3).toString('hex')}.${ext}`;
    fs.writeFileSync(path.join(UPLOAD_DIR, saqlanadigan), entry.getData());
    qoshildi.push(
      createProduct({ nom, kategoriya: slug, narx: 0, rasm: `/api/uploads/${saqlanadigan}` }),
    );
    mavjud.add(kalit);
  }

  return res.json({ qoshildi: qoshildi.length, otkazildi, mahsulotlar: qoshildi });
});

app.patch('/api/admin/settings', (req, res) => {
  const db = getDb();
  const body = req.body || {};
  if (body.banner) db.settings.banner = { ...db.settings.banner, ...body.banner };
  if (body.telegram) {
    const t = { ...(db.settings.telegram || {}) };
    if (body.telegram.token) t.token = String(body.telegram.token).trim();
    if (body.telegram.chatId !== undefined) t.chatId = String(body.telegram.chatId).trim();
    if (body.telegram.username !== undefined) {
      t.username = String(body.telegram.username).trim().replace(/^@/, '');
    }
    t.enabled = Boolean(t.token && t.chatId);
    db.settings.telegram = t;
  }
  if (body.whatsapp !== undefined) db.settings.whatsapp = String(body.whatsapp || '').trim();
  save();
  res.json({ ok: true });
});

app.get('/api/admin/settings', (_req, res) => {
  const s = getDb().settings;
  res.json({
    banner: s.banner,
    whatsapp: s.whatsapp || '',
    yetkazish_narxi: s.yetkazish_narxi || 0,
    telegram: {
      enabled: Boolean(telegramConfig().token),
      chatId: s.telegram?.chatId || ADMIN_CHAT_ID,
      username: s.telegram?.username || '',
      token: '',
      token_belirlangan: Boolean(s.telegram?.token || process.env.TELEGRAM_BOT_TOKEN),
    },
  });
});

app.post('/api/admin/telegram-test', async (_req, res) => {
  const { chatId, token } = telegramConfig();
  if (!token || !chatId) {
    return res.status(400).json({ xato: 'Telegram token va chat ID kiriting' });
  }
  const ok = await sendTelegram(chatId, 'TEZ BOZOR: test xabar ✅');
  if (!ok) return res.status(400).json({ xato: 'Telegram xabar yuborilmadi' });
  return res.json({ ok: true });
});

app.post('/api/admin/upload', (req, res) => {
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
