/**
 * TEZ BOZOR — 8 ta kategoriya. Tartib o'zgarmas: Choy-Kofe har doim birinchi.
 */
export const CATEGORIES = [
  { slug: 'choy-kofe', nom: 'Choy-Kofe' },
  { slug: 'gozallik-gigiyena', nom: "Go'zallik va Gigiyena" },
  { slug: 'bakaleya', nom: 'Bakaleya' },
  { slug: 'zakuski-sneki', nom: 'Zakuski va Sneki' },
  { slug: 'gosht', nom: "Go'sht va Go'sht mahsulotlari" },
  { slug: 'suv-ichimliklar', nom: 'Suv va Ichimliklar' },
  { slug: 'souslar-ziravorlar', nom: 'Souslar va Ziravorlar' },
  { slug: 'yarim-tayyor', nom: 'Yarim tayyor mahsulotlar' },
];

export const CATEGORY_SLUGS = CATEGORIES.map((c) => c.slug);

export const ORDER_STATUSES = [
  { kalit: 'qabul_qilindi', nom: 'Qabul qilindi' },
  { kalit: 'tayyorlanmoqda', nom: 'Tayyorlanmoqda' },
  { kalit: 'yolda', nom: "Yo'lda" },
  { kalit: 'yetkazildi', nom: 'Yetkazildi' },
];
