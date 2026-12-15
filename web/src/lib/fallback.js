/**
 * Zaxira ma'lumot — API javob bermaganda (Vercel cold start, baza yo'qolgan holat va h.k.)
 * do'kon bo'sh qolmasligi uchun o'qish (GET) so'rovlariga mahalliy katalog qaytariladi.
 * Yozish so'rovlari (buyurtma, admin) bu yerga tushmaydi.
 */
import { FALLBACK_PRODUCTS } from '../data/fallback-products.js';
import { CATEGORIES, ORDER_STATUSES } from './categories.js';

const YETKAZISH_NARXI = 20000;

const DEFAULT_BANNERS = [
  {
    id: 1,
    sarlavha: 'Chegirma 30% gacha',
    matn: 'Choy, kofe va bakaleya mahsulotlariga',
    chegirma: '-30%',
    rasm: '',
    link: '/chegirmalar',
    faol: true,
    fon_rang: '#0AAD0A',
    yozuv_rang: 'oq',
    tartib: 1,
  },
];

function chegirma(p) {
  const eski = Number(p.eski_narx);
  const narx = Number(p.narx);
  if (!eski || !narx || eski <= narx) return 0;
  return Math.round((1 - narx / eski) * 100);
}

function mahsulotlar(params) {
  const kategoriya = params.get('kategoriya') || '';
  const q = (params.get('q') || '').trim().toLowerCase();
  const faqatChegirma = ['1', 'true'].includes(params.get('chegirma'));
  const faqatMashhur = ['1', 'true'].includes(params.get('mashhur'));

  return FALLBACK_PRODUCTS.filter((p) => {
    if (kategoriya && p.kategoriya !== kategoriya) return false;
    if (faqatMashhur && !p.mashhur) return false;
    if (faqatChegirma && chegirma(p) <= 0) return false;
    if (q && !`${p.nom} ${p.tavsif || ''}`.toLowerCase().includes(q)) return false;
    return true;
  });
}

function kategoriyalar() {
  return CATEGORIES.map((c) => ({
    ...c,
    soni: FALLBACK_PRODUCTS.filter((p) => p.kategoriya === c.slug).length,
  }));
}

function marquee() {
  const items = FALLBACK_PRODUCTS.filter((p) => chegirma(p) > 0)
    .slice(0, 8)
    .map((p, i) => ({
      id: i + 1,
      product_id: p.id,
      nom: p.nom,
      rasm: p.rasm,
      tavsif: p.tavsif,
      chegirma: chegirma(p),
      narx: Number(p.narx),
      eski_narx: Number(p.eski_narx),
      tartib: i + 1,
    }));
  return { faol: items.length > 0, items };
}

/** URL bo'yicha mahalliy javob; mos zaxira bo'lmasa `undefined`. */
export function fallbackGet(url) {
  const { pathname, searchParams } = new URL(url, 'http://mahalliy');

  if (pathname === '/api/products') return mahsulotlar(searchParams);

  const bitta = pathname.match(/^\/api\/products\/([^/]+)$/);
  if (bitta) return FALLBACK_PRODUCTS.find((p) => String(p.id) === String(bitta[1]));

  if (pathname === '/api/categories') return kategoriyalar();
  if (pathname === '/api/banners') return DEFAULT_BANNERS;
  if (pathname === '/api/marquee') return marquee();
  if (pathname === '/api/order-statuses') return ORDER_STATUSES;
  if (pathname === '/api/settings') {
    return {
      banner: DEFAULT_BANNERS[0],
      yetkazish_narxi: YETKAZISH_NARXI,
      whatsapp: '',
      telegram_username: '',
    };
  }
  if (pathname === '/api/cards') return [];
  if (pathname === '/api/couriers') return [];
  if (pathname === '/api/orders') return [];

  return undefined;
}
