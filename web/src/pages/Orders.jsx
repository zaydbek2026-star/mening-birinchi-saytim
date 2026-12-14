import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useStore } from '../store/StoreContext.jsx';
import { api } from '../lib/api.js';
import { ORDER_STATUSES } from '../lib/categories.js';
import { faqatRaqam, sanaVaqt } from '../lib/format.js';
import { CheckIcon, ClockIcon, TelegramIcon, WhatsAppIcon } from '../components/Icons.jsx';
import Empty from '../components/Empty.jsx';

export function StatusTrack({ holat, tolov }) {
  if (holat === 'bekor_qilindi') return null;
  // Naqd to'lovda chek bosqichi ko'rsatilmaydi.
  const qadamlar = ORDER_STATUSES.filter(
    (s) => s.kalit !== 'bekor_qilindi' && !(s.kalit === 'tolov_kutilmoqda' && tolov !== 'karta'),
  );
  const index = Math.max(0, qadamlar.findIndex((s) => s.kalit === holat));
  return (
    <div className="track">
      {qadamlar.map((s, i) => (
        <div
          key={s.kalit}
          className={`track-step ${i < index ? 'done' : ''} ${i === index ? 'now' : ''}`}
        >
          <i />
          {s.nom}
        </div>
      ))}
    </div>
  );
}

export default function Orders() {
  const { telefon } = useStore();
  const [params] = useSearchParams();
  const yangi = params.get('yangi');
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [dokon, setDokon] = useState({ whatsapp: '', telegram_username: '' });

  useEffect(() => {
    api.get('/api/settings').then(setDokon).catch(() => {});
  }, []);

  useEffect(() => {
    if (!telefon) {
      setLoading(false);
      return undefined;
    }
    let active = true;
    const yukla = () =>
      api
        .get(`/api/orders?telefon=${encodeURIComponent(telefon)}`)
        .then((res) => {
          if (active) setOrders(res);
        })
        .catch(() => {
          if (active) setOrders([]);
        })
        .finally(() => {
          if (active) setLoading(false);
        });
    yukla();
    // Admin holatni o'zgartirsa, mijozda ham darhol ko'rinadi
    const t = setInterval(yukla, 5000);
    return () => {
      active = false;
      clearInterval(t);
    };
  }, [telefon]);

  const waRaqam = String(dokon.whatsapp || '').replace(/\D/g, '');
  const tgUser = String(dokon.telegram_username || '').replace(/^@/, '');
  const tgBot = tgUser || 'tezyetkaz_qoqon_bot';

  /** Botga o'tib, xabar matnida buyurtma raqami va summa tayyor turadi. */
  const chekHavola = (order) =>
    `https://t.me/${tgBot}?text=${encodeURIComponent(
      `Chek: buyurtma № ${order.raqam}, summa ${faqatRaqam(order.jami)} so'm`,
    )}`;

  const yangiOrder = orders.find((o) => o.raqam === yangi) || null;
  const chekKerak = yangiOrder
    ? yangiOrder.tolov === 'karta' && yangiOrder.holat === 'tolov_kutilmoqda'
    : params.get('karta') === '1';

  return (
    <div className="page">
      <div className="page-top">
        <div>
          <h1 className="page-title">Buyurtmalarim</h1>
          <p className="page-sub">Holatni shu yerda kuzatib boring</p>
        </div>
      </div>

      {yangi && (
        <div className="summary mt14">
          <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
            <span
              className="empty-ico"
              style={{ width: 46, height: 46, borderRadius: 15, marginBottom: 0 }}
            >
              <CheckIcon size={22} />
            </span>
            <div>
              <b style={{ fontSize: 15 }}>
                {chekKerak ? 'To‘lov kutilmoqda' : 'Buyurtmangiz qabul qilindi'}
              </b>
              <p className="small muted">
                Raqami: {yangi}.{' '}
                {chekKerak
                  ? 'Chekni Telegramga yuboring — admin tasdiqlagach buyurtma yo‘lga chiqadi.'
                  : 'Taxminan 30 daqiqada yetkazamiz.'}
              </p>
            </div>
          </div>
          {chekKerak && yangiOrder && (
            <a
              className="btn btn-primary btn-block mt14"
              href={chekHavola(yangiOrder)}
              target="_blank"
              rel="noreferrer"
            >
              <TelegramIcon size={16} /> Chekni Telegramga yuborish
            </a>
          )}
        </div>
      )}

      {loading && <div className="skel" style={{ height: 120, marginTop: 16 }} />}

      {!loading && !telefon && (
        <Empty
          icon={<ClockIcon size={32} />}
          title="Buyurtmalar yo’q"
          text="Buyurtma bergandan so’ng tarix shu yerda ko’rinadi. Profil bo’limida telefon raqamingizni saqlang."
          action="Katalogga"
          to="/katalog"
        />
      )}

      {!loading && telefon && orders.length === 0 && (
        <Empty
          icon={<ClockIcon size={32} />}
          title="Hozircha buyurtma yo’q"
          text="Birinchi buyurtmangizni bering — 30 daqiqada yetkazamiz."
          action="Xaridni boshlash"
          to="/katalog"
        />
      )}

      <div className="mt14">
        {orders.map((order) => (
          <article className="ocard" key={order.id}>
            <div className="ocard-top">
              <div>
                <div className="ocard-num">№ {order.raqam}</div>
                <div className="ocard-date">{sanaVaqt(order.created_at)}</div>
              </div>
              <div style={{ textAlign: 'right' }}>
                <span className={`status-pill ${order.holat}`}>
                  {ORDER_STATUSES.find((s) => s.kalit === order.holat)?.nom || order.holat}
                </span>
                <div className="ocard-date">{sanaVaqt(order.updated_at)}</div>
              </div>
            </div>

            <div className="ocard-items">
              {order.items.map((i) => `${i.nom} × ${i.qty}`).join(' · ')}
            </div>

            <div className="ocard-total">
              <span>
                {order.tolov === 'karta' ? 'Karta' : 'Naqd'} · yetkazish{' '}
                {faqatRaqam(order.yetkazish)} so’m
              </span>
              <b>{faqatRaqam(order.jami)} so’m</b>
            </div>

            <StatusTrack holat={order.holat} tolov={order.tolov} />

            {order.tolov === 'karta' &&
              ['qabul_qilindi', 'tayyorlanmoqda', 'yolda', 'yetkazildi'].includes(
                order.holat,
              ) && (
                <div className="row mt8">
                  <span className="tag green">✅ Chek qabul qilindi</span>
                </div>
              )}

            {order.tolov === 'karta' &&
              order.holat === 'tolov_kutilmoqda' &&
              order.raqam !== yangi && (
              <div className="mt8">
                <p className="hint" style={{ marginBottom: 8 }}>
                  To‘lovni amalga oshirib, chekni Telegramga yuboring.
                </p>
                <a
                  className="btn btn-primary btn-block"
                  href={chekHavola(order)}
                  target="_blank"
                  rel="noreferrer"
                >
                  <TelegramIcon size={16} /> Chekni Telegramga yuborish
                </a>
              </div>
            )}

            {(waRaqam || tgUser) && (
              <div className="row mt8" style={{ flexWrap: 'wrap' }}>
                {waRaqam && (
                  <a
                    className="wa-btn"
                    href={`https://wa.me/${waRaqam}?text=${encodeURIComponent(
                      `Salom! Buyurtma № ${order.raqam} (${faqatRaqam(order.jami)} so'm) bo'yicha yozyapman.`,
                    )}`}
                    target="_blank"
                    rel="noreferrer"
                  >
                    <WhatsAppIcon size={15} /> WhatsApp ga yozish
                  </a>
                )}
                {tgUser && (
                  <a
                    className="tg-btn"
                    href={`https://t.me/${tgUser}`}
                    target="_blank"
                    rel="noreferrer"
                  >
                    <TelegramIcon size={15} /> Telegram ga yozish
                  </a>
                )}
              </div>
            )}
          </article>
        ))}
      </div>

      {orders.length > 0 && (
        <Link to="/katalog" className="btn btn-soft btn-block mt14">
          Yana xarid qilish
        </Link>
      )}
    </div>
  );
}
