import { getDb, save } from './store.js';

/** Admin tanlaydigan banklar. */
export const BANKLAR = ['Uzum Bank', 'Click', 'Payme', 'Humo', 'UzCard', 'Boshqa'];

export function raqamTozala(value) {
  return String(value ?? '').replace(/\D/g, '');
}

export function oxirgi4(raqam) {
  return raqamTozala(raqam).slice(-4);
}

/** Mijozga faqat bank, egasi va oxirgi 4 raqam ko'rinadi — to'liq raqam hech qachon. */
export function publicCard(card) {
  return {
    id: card.id,
    bank: card.bank,
    ega: card.ega,
    oxirgi4: oxirgi4(card.raqam),
  };
}

export function listCards({ faolOnly = false } = {}) {
  const list = getDb().settings.cards || [];
  return faolOnly ? list.filter((c) => c.faol !== false) : list;
}

export function getCard(id) {
  return (getDb().settings.cards || []).find((c) => String(c.id) === String(id)) || null;
}

export function createCard(input) {
  const db = getDb();
  const bank = BANKLAR.includes(input.bank) ? input.bank : 'Boshqa';
  const ega = String(input.ega ?? '').trim();
  const raqam = raqamTozala(input.raqam);
  if (!ega) throw new Error('Karta egasi ismini kiriting');
  if (raqam.length < 12) throw new Error('Karta raqamini to‘liq kiriting');
  const card = {
    id: db.nextCard || 1,
    bank,
    ega,
    raqam,
    faol: input.faol !== false,
    created_at: new Date().toISOString(),
  };
  db.nextCard = card.id + 1;
  db.settings.cards.push(card);
  save();
  return card;
}

export function updateCard(id, patch) {
  const card = getCard(id);
  if (!card) return null;
  if (patch.bank !== undefined) card.bank = BANKLAR.includes(patch.bank) ? patch.bank : card.bank;
  if (patch.ega !== undefined) {
    const ega = String(patch.ega).trim();
    if (ega) card.ega = ega;
  }
  if (patch.raqam !== undefined) {
    const raqam = raqamTozala(patch.raqam);
    if (raqam.length >= 12) card.raqam = raqam;
  }
  if (patch.faol !== undefined) card.faol = patch.faol === true;
  save();
  return card;
}

export function deleteCard(id) {
  const db = getDb();
  const oldin = db.settings.cards.length;
  db.settings.cards = db.settings.cards.filter((c) => String(c.id) !== String(id));
  if (db.settings.cards.length === oldin) return false;
  save();
  return true;
}
