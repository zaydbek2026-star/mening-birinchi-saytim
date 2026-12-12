import { useEffect, useMemo, useState } from 'react';
import { adminApi, api } from '../../lib/api.js';
import { ORDER_STATUSES } from '../../lib/categories.js';
import { faqatRaqam, sanaVaqt } from '../../lib/format.js';
import { TelegramIcon, WhatsAppIcon } from '../../components/Icons.jsx';

function xabarMatni(order) {
  return [
    `TEZ BOZOR — buyurtma № ${order.raqam}`,
    `Mijoz: ${order.ism}`,
    `Telefon: ${order.telefon}`,
    `Manzil: ${order.manzil}`,
    `To’lov: ${order.tolov === 'karta' ? 'Karta' : 'Naqd'}`,
    ...order.items.map((i) => `• ${i.nom} × ${i.qty} = ${i.narx * i.qty} so’m`),
    `Jami: ${order.jami} so’m`,
  ].join('\n');
}

export default function AdminOrders() {
  const [orders, setOrders] = useState([]);
  const [filter, setFilter] = useState('hammasi');
  const [dokon, setDokon] = useState({ whatsapp: '', telegram_username: '' });
  const [xato, setXato] = useState('');

  const yukla = () => {
    adminApi
      .get('/api/admin/orders')
      .then((res) => {
        setOrders(res);
        setXato('');
      })
      .catch((err) => setXato(err.message));
  };

  useEffect(() => {
    yukla();
    api.get('/api/settings').then(setDokon).catch(() => {});
    const t = setInterval(yukla, 5000);
    return () => clearInterval(t);
  }, []);

  const setHolat = async (order, holat) => {
    if (order.holat === holat) return;
    try {
      const updated = await adminApi.patch(`/api/admin/orders/${order.id}`, { holat });
      setOrders((old) => old.map((o) => (o.id === updated.id ? updated : o)));
      setXato('');
    } catch (err) {
      setXato(err.message);
    }
  };

  const filtered = useMemo(
    () => (filter === 'hammasi' ? orders : orders.filter((o) => o.holat === filter)),
    [orders, filter],
  );

  const dokonRaqam = String(dokon.whatsapp || '').replace(/\D/g, '');

  return (
    <div>
      <div className="chips" style={{ marginBottom: 12 }}>
        <button
          type="button"
          className={`chip ${filter === 'hammasi' ? 'on' : ''}`}
          onClick={() => setFilter('hammasi')}
        >
          Hammasi ({orders.length})
        </button>
        {ORDER_STATUSES.map((s) => (
          <button
            key={s.kalit}
            type="button"
            className={`chip ${filter === s.kalit ? 'on' : ''}`}
            onClick={() => setFilter(s.kalit)}
          >
            {s.nom} ({orders.filter((o) => o.holat === s.kalit).length})
          </button>
        ))}
      </div>

      {xato && <div className="notice" style={{ marginBottom: 12 }}>{xato}</div>}

      {filtered.length === 0 && (
        <div className="adm-card">
          <p className="hint">Bu bo’limda buyurtma yo’q.</p>
        </div>
      )}

      {filtered.map((order) => (
        <article className="adm-card" key={order.id}>
          <div className="between">
            <div>
              <b style={{ fontSize: 15 }}>№ {order.raqam}</b>
              <p className="hint">{sanaVaqt(order.created_at)}</p>
            </div>
            <span className={`status-pill ${order.holat}`}>
              {ORDER_STATUSES.find((s) => s.kalit === order.holat)?.nom}
            </span>
          </div>

          <div className="mt8" style={{ fontSize: 13.5, lineHeight: 1.6 }}>
            <b>{order.ism}</b> · {order.telefon}
            <br />
            <span className="muted">{order.manzil}</span>
            <br />
            <span className="muted">
              To’lov: {order.tolov === 'karta' ? 'Karta' : 'Naqd'} · Yetkazish: 0 so’m
            </span>
          </div>

          <div className="ocard-items">
            {order.items.map((i) => `${i.nom} × ${i.qty}`).join(' · ')}
          </div>

          <div className="ocard-total">
            <span>Jami</span>
            <b>{faqatRaqam(order.jami)} so’m</b>
          </div>

          <div className="status-picker">
            {ORDER_STATUSES.map((s) => (
              <button
                key={s.kalit}
                type="button"
                className={order.holat === s.kalit ? 'on' : ''}
                onClick={() => setHolat(order, s.kalit)}
              >
                {s.nom}
              </button>
            ))}
          </div>

          <div className="row mt8" style={{ flexWrap: 'wrap' }}>
            <a
              className="wa-btn"
              href={`https://wa.me/${order.telefon.replace(/\D/g, '')}?text=${encodeURIComponent(
                xabarMatni(order),
              )}`}
              target="_blank"
              rel="noreferrer"
            >
              <WhatsAppIcon size={15} /> Mijozga
            </a>
            {dokonRaqam && (
              <a
                className="wa-btn"
                href={`https://wa.me/${dokonRaqam}?text=${encodeURIComponent(xabarMatni(order))}`}
                target="_blank"
                rel="noreferrer"
              >
                <WhatsAppIcon size={15} /> Adminga
              </a>
            )}
            <a
              className="tg-btn"
              href={`https://t.me/share/url?url=${encodeURIComponent('https://tezbozor.uz')}&text=${encodeURIComponent(
                xabarMatni(order),
              )}`}
              target="_blank"
              rel="noreferrer"
            >
              <TelegramIcon size={15} /> Telegram
            </a>
            <a className="mini-btn" href={`tel:${order.telefon}`}>
              Qo’ng’iroq
            </a>
          </div>
        </article>
      ))}
    </div>
  );
}
