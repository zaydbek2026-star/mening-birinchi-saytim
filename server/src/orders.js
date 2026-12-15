import { getDb, save } from './store.js';
import { getProduct } from './products.js';
import { ORDER_STATUSES } from './data/categories.js';
import { getCard, oxirgi4 } from './cards.js';
import { getCourier } from './couriers.js';

const STATUS_KEYS = ORDER_STATUSES.map((s) => s.kalit);

function cleanPhone(value) {
  return String(value ?? '').replace(/[^\d+]/g, '');
}

/** Savatdagi id/qty dan buyurtma yasaydi. Narx serverdagi mahsulotdan olinadi. */
export function createOrder(input) {
  const db = getDb();
  const ism = String(input.ism ?? '').trim();
  const telefon = cleanPhone(input.telefon);
  const manzil = String(input.manzil ?? '').trim();
  const tolov = input.tolov === 'karta' ? 'karta' : 'naqd';
  const items = Array.isArray(input.items) ? input.items : [];

  if (!ism) throw new Error('Ismingizni kiriting');
  if (!telefon.replace(/\D/g, '')) throw new Error('Telefon raqamingizni yozing');
  if (telefon.replace(/\D/g, '').length < 9) throw new Error('Telefon raqamini to‘g‘ri kiriting');
  if (!manzil) throw new Error('Manzilni kiriting');
  if (!items.length) throw new Error('Savat bo‘sh');

  let karta = null;
  if (tolov === 'karta') {
    karta = getCard(input.karta_id);
    if (!karta || karta.faol === false) throw new Error('To‘lov kartasini tanlang');
  }

  const qatorlar = [];
  for (const item of items) {
    const product = getProduct(item.id);
    const qty = Math.max(1, Math.min(99, Number(item.qty) || 1));
    if (!product || product.bor_yoqligi === false) continue;
    const sklad = Math.max(0, Number(product.sklad) || 0);
    if (sklad <= 0) throw new Error(`${product.nom} tugadi — skladni to‘ldiring`);
    if (qty > sklad) throw new Error(`${product.nom} — skladda faqat ${sklad} ta qoldi`);
    qatorlar.push({
      id: product.id,
      nom: product.nom,
      rasm: product.rasm,
      narx: Number(product.narx),
      qty,
    });
  }
  if (!qatorlar.length) throw new Error('Savatdagi mahsulotlar tugagan');

  const summa = qatorlar.reduce((total, row) => total + row.narx * row.qty, 0);
  const yetkazish = Math.max(0, Number(db.settings.yetkazish_narxi) || 0);
  const now = new Date().toISOString();
  const order = {
    id: db.nextOrder,
    raqam: `TB-${db.nextOrder}`,
    ism,
    telefon,
    manzil,
    tolov,
    tolov_holati: tolov === 'karta' ? 'tekshirish_kerak' : 'naqd',
    tolov_karta: karta
      ? { id: karta.id, bank: karta.bank, ega: karta.ega, oxirgi4: oxirgi4(karta.raqam) }
      : null,
    telegram_chat_id: String(input.telegram_chat_id ?? '').trim(),
    kuryer_id: null,
    kuryer_ism: '',
    kuryer_telefon: '',
    items: qatorlar,
    summa,
    yetkazish,
    jami: summa + yetkazish,
    // Karta orqali to'lovda buyurtma admin chekni tasdiqlaguncha «to'lov kutilmoqda» holatida turadi.
    holat: tolov === 'karta' ? 'tolov_kutilmoqda' : 'qabul_qilindi',
    created_at: now,
    updated_at: now,
  };
  db.nextOrder += 1;
  db.orders.unshift(order);
  // Buyurtma tasdiqlandi — sklad shu yerda kamayadi.
  for (const row of qatorlar) {
    const product = getProduct(row.id);
    if (product) product.sklad = Math.max(0, (Number(product.sklad) || 0) - row.qty);
  }
  save();
  return order;
}

export function listOrders({ telefon, kuryer_id } = {}) {
  let orders = getDb().orders;
  if (kuryer_id !== undefined && kuryer_id !== null && kuryer_id !== '') {
    orders = orders.filter((o) => String(o.kuryer_id) === String(kuryer_id));
  }
  if (!telefon) return orders;
  const target = cleanPhone(telefon);
  return orders.filter((o) => cleanPhone(o.telefon) === target);
}

export function getOrder(id) {
  return getDb().orders.find((o) => String(o.id) === String(id)) || null;
}

export function updateOrderStatus(id, holat) {
  if (!STATUS_KEYS.includes(holat)) throw new Error('Holat noto‘g‘ri');
  const order = getOrder(id);
  if (!order) return null;
  order.holat = holat;
  order.updated_at = new Date().toISOString();
  save();
  return order;
}

export function assignCourier(id, kuryerId) {
  const order = getOrder(id);
  if (!order) return null;
  if (!kuryerId) {
    order.kuryer_id = null;
    order.kuryer_ism = '';
    order.kuryer_telefon = '';
  } else {
    const courier = getCourier(kuryerId);
    if (!courier) throw new Error('Kuryer topilmadi');
    order.kuryer_id = courier.id;
    order.kuryer_ism = courier.ism;
    order.kuryer_telefon = courier.telefon;
  }
  order.updated_at = new Date().toISOString();
  save();
  return order;
}

function isToday(iso) {
  const d = new Date(iso);
  const now = new Date();
  return (
    d.getFullYear() === now.getFullYear() &&
    d.getMonth() === now.getMonth() &&
    d.getDate() === now.getDate()
  );
}

export function dailyReport() {
  const orders = getDb().orders;
  const today = orders.filter((o) => isToday(o.created_at));
  const yetkazilgan = today.filter((o) => o.holat === 'yetkazildi');
  return {
    bugun_buyurtma: today.length,
    bugun_savdo: today.reduce((sum, o) => sum + Number(o.jami || 0), 0),
    bugun_yetkazilgan: yetkazilgan.length,
    jami_buyurtma: orders.length,
    yangi_buyurtma: orders.filter((o) => o.holat === 'qabul_qilindi').length,
  };
}
