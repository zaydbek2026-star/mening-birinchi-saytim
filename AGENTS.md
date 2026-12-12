# TEZ BOZOR

O'zbekcha supermarket / tez yetkazib berish ilovasi. Variant B: bitta do'kon, solishtirishsiz.

- **Shior:** 30 daqiqada eshigingda
- **Ranglar:** oq `#FFFFFF`, yashil `#0AAD0A`, chegirma sariq `#FF9500`, matn `#1A1A1A`

## Tuzilma

```
server/                 Express API + JSON baza (/data/db.json)
  src/index.js          HTTP yo'llari, admin auth, Telegram xabarnoma
  src/products.js       mahsulotlar (id, nom, rasm, narx, eski_narx, kategoriya, bor_yoqligi)
  src/orders.js         buyurtmalar va kunlik hisobot
  src/store.js          JSON fayl saqlash + birinchi seed
  src/data/seed-products.js   102 ta mahsulot (rasm fayl nomidan olingan)
web/                    React + Vite mijoz ilovasi va admin panel
  public/products/      ZIP dan kesib olingan 3D mahsulot rasmlari (WebP, shaffof fon)
```

## Ishga tushirish (sandbox)

```bash
docker compose -f docker-compose.base44.yml up -d --build
```

- Mijoz ilovasi: host 3000-port (`web` servisi, Vite dev server)
- API: faqat ichki tarmoqda `http://api:4000` (Vite `/api` proxy orqali)
- Ma'lumotlar: `tezbozor_data` nomli volume, `/data/db.json`

## Admin panel

`/admin` — mijoz menyusida havola yo'q, faqat manzil orqali ochiladi va PIN so'raydi: `1234`.
PIN to'g'ri bo'lsa sessiya davomida (sessionStorage) jadval ochiladi.

Admin imkoniyatlari: mahsulot qo'shish/o'chirish, narx va eski narx (chegirma),
kategoriya o'zgartirish, "Tugadi" tugmasi, buyurtmalar va holat, kunlik hisobot, banner.

## Muhim qoidalar

- Mahsulot **nomi va grami faqat rasm fayl nomidan** olinadi:
  `JACOBS_Monarch_95g.jpg` → `JACOBS Monarch 95g`. Seed faylini qo'lda o'zgartirmang.
- Choy-Kofe — 1-kategoriya, 102 ta mahsulot. Qolgan 7 kategoriya bo'sh: admin panel orqali
  to'ldiriladi (katalogda "hozircha mahsulot yo'q" holati ko'rsatiladi).
- Buyurtma summasi serverda qayta hisoblanadi (mijoz yuborgan narxga ishonilmaydi).
- Telegram bot: `@tezyetkaz_qoqon_bot`. Token Secrets dagi `TELEGRAM_BOT_TOKEN` dan (yoki
  admin > Sozlamalar dagi qiymatdan) olinadi, kodda ochiq yozilmaydi. Yangi buyurtma admin
  chat ID siga (`TELEGRAM_CHAT_ID`, standart `7265050173`), holat o'zgarishi mijozning chat
  ID siga yuboriladi; token yo'q bo'lsa hech narsa yuborilmaydi.

## Rasm tayyorlash

ZIP dagi 102 ta JPG oq fonda edi. Ular chetdan flood-fill bilan kesilib, shaffof WebP ga
aylantirildi (`web/public/products/*.webp`, jami ~7 MB) — shu sababli mahsulot kartadan
tashqariga chiqib turadi. Yangi rasm qo'shilsa, xuddi shu usulda kesish tavsiya etiladi.
