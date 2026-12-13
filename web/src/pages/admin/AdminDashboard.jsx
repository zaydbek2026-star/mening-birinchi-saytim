import { useEffect, useState } from 'react';
import { adminApi } from '../../lib/api.js';
import { ORDER_STATUSES } from '../../lib/categories.js';
import { faqatRaqam, sanaVaqt } from '../../lib/format.js';

export default function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [orders, setOrders] = useState([]);

  const yukla = () => {
    adminApi.get('/api/admin/stats').then(setStats).catch(() => setStats(null));
    adminApi
      .get('/api/admin/orders')
      .then((res) => setOrders(res.slice(0, 6)))
      .catch(() => setOrders([]));
  };

  useEffect(() => {
    yukla();
  }, []);

  return (
    <div>
      <div className="stat-grid">
        <div className="stat green">
          <small>Bugungi sotuv</small>
          <b>{stats ? `${faqatRaqam(stats.bugun_savdo)}` : '—'}</b>
          <small style={{ marginTop: 4 }}>so’m</small>
        </div>
        <div className="stat">
          <small>Bugun buyurtma</small>
          <b>{stats ? stats.bugun_buyurtma : '—'}</b>
          <small style={{ marginTop: 4 }}>ta</small>
        </div>
        <div className="stat orange">
          <small>Yangi buyurtma</small>
          <b>{stats ? stats.yangi_buyurtma : '—'}</b>
          <small style={{ marginTop: 4 }}>qabul qilindi</small>
        </div>
        <div className="stat">
          <small>Tugagan mahsulot</small>
          <b>{stats ? stats.tugagan_soni : '—'}</b>
          <small style={{ marginTop: 4 }}>ta</small>
        </div>
      </div>

      <div className="adm-card mt14">
        <div className="between">
          <b style={{ fontSize: 15 }}>Oxirgi buyurtmalar</b>
          <button type="button" className="mini-btn" onClick={yukla}>
            Yangilash
          </button>
        </div>
        {orders.length === 0 && <p className="hint mt8">Hozircha buyurtma yo’q.</p>}
        {orders.map((o) => (
          <div className="adm-row" key={o.id}>
            <div className="adm-main">
              <b>
                № {o.raqam} · {o.ism}
              </b>
              <small>
                {sanaVaqt(o.created_at)} · {ORDER_STATUSES.find((s) => s.kalit === o.holat)?.nom}
              </small>
            </div>
            <b style={{ fontSize: 14, color: 'var(--green-dark)' }}>{faqatRaqam(o.jami)}</b>
          </div>
        ))}
      </div>

      <div className="adm-card">
        <div className="between">
          <div>
            <b style={{ fontSize: 15 }}>Mahsulotlar bazasi</b>
            <p className="hint">
              {stats ? `${stats.mahsulot_soni} ta mahsulot · ${stats.chegirma_soni} ta chegirmada` : '…'}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
