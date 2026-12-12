/**
 * Kategoriyalar — serverdagi tartib bilan bir xil. Choy-Kofe har doim birinchi.
 * Ikonkalar Icons.jsx dagi komponentlarga bog'lanadi.
 */
export const CATEGORIES = [
  { slug: 'choy-kofe', nom: 'Choy-Kofe', icon: 'cup' },
  { slug: 'gozallik-gigiyena', nom: "Go'zallik va Gigiyena", icon: 'beauty' },
  { slug: 'bakaleya', nom: 'Bakaleya', icon: 'jar' },
  { slug: 'zakuski-sneki', nom: 'Zakuski va Sneki', icon: 'chips' },
  { slug: 'gosht', nom: "Go'sht va Go'sht mahsulotlari", icon: 'meat' },
  { slug: 'suv-ichimliklar', nom: 'Suv va Ichimliklar', icon: 'water' },
  { slug: 'souslar-ziravorlar', nom: 'Souslar va Ziravorlar', icon: 'sauce' },
  { slug: 'yarim-tayyor', nom: 'Yarim tayyor mahsulotlar', icon: 'dumpling' },
];

export const ORDER_STATUSES = [
  { kalit: 'qabul_qilindi', nom: 'Qabul qilindi' },
  { kalit: 'tayyorlanmoqda', nom: 'Tayyorlanmoqda' },
  { kalit: 'yolda', nom: "Yo'lda" },
  { kalit: 'yetkazildi', nom: 'Yetkazildi' },
];

export function kategoriyaNom(slug) {
  return CATEGORIES.find((c) => c.slug === slug)?.nom || slug;
}
