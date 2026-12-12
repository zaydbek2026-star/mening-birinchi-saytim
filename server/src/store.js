import fs from 'node:fs';
import path from 'node:path';
import { SEED_PRODUCTS } from './data/seed-products.js';

const DATA_DIR = process.env.DATA_DIR || '/data';
const DB_FILE = path.join(DATA_DIR, 'db.json');

export const DEFAULT_SETTINGS = {
  banner: {
    sarlavha: 'Chegirma 30% gacha',
    matn: 'Choy, kofe va bakaleya mahsulotlariga',
    tugma: 'Xarid qilish',
    faol: true,
  },
  telegram: { enabled: false, token: '', chatId: '', username: '' },
  whatsapp: '',
  yetkazish_narxi: 0,
};

let db = null;

function freshDb() {
  return {
    products: SEED_PRODUCTS.map((p) => ({ ...p })),
    orders: [],
    settings: JSON.parse(JSON.stringify(DEFAULT_SETTINGS)),
    nextOrder: 1041,
  };
}

function load() {
  try {
    const raw = fs.readFileSync(DB_FILE, 'utf8');
    const parsed = JSON.parse(raw);
    db = {
      products: Array.isArray(parsed.products) ? parsed.products : [],
      orders: Array.isArray(parsed.orders) ? parsed.orders : [],
      settings: { ...DEFAULT_SETTINGS, ...(parsed.settings || {}) },
      nextOrder: Number(parsed.nextOrder) || 1041,
    };
  } catch {
    db = freshDb();
    save();
  }
  return db;
}

export function getDb() {
  return db || load();
}

export function save() {
  fs.mkdirSync(DATA_DIR, { recursive: true });
  const tmp = `${DB_FILE}.tmp`;
  fs.writeFileSync(tmp, JSON.stringify(db, null, 1));
  fs.renameSync(tmp, DB_FILE);
}

export function nextProductId() {
  const products = getDb().products;
  return products.reduce((max, p) => Math.max(max, Number(p.id) || 0), 0) + 1;
}
