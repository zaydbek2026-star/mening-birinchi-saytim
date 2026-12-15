/**
 * Admin panelda qo'shilgan doimiy ma'lumotlar.
 *
 * Vercel kabi muhitlarda baza har sovuq startda /tmp da yangidan yaratiladi,
 * shuning uchun admin panelda kiritilgan mahsulot va kartalar o'chib ketadi.
 * Doimiy bo'lishi kerak bo'lganlari shu faylga yoziladi — kod bilan birga
 * deploy bo'ladi va har yangi bazada qaytadan seed qilinadi.
 *
 * Mahsulot id lari seed-products.js dagi id lardan keyin davom etadi.
 * Rasm repo ichida bo'lishi kerak: web/public/products/... -> "/products/...".
 */

export const ADMIN_PRODUCTS = [
  // { id: 103, nom: '...', kategoriya: 'bakaleya', narx: 0, eski_narx: null, rasm: '/products/....webp' },
];

export const ADMIN_CARDS = [
 { id: 1, bank: 'Uzum Bank', ega: 'Rustam Abdullayev', raqam: '**** 9535', faol: true },
];
 
