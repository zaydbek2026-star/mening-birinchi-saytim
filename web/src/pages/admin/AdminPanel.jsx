import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { adminApi, adminToken, setAdminToken } from '../../lib/api.js';
import { ArrowLeftIcon } from '../../components/Icons.jsx';
import AdminDashboard from './AdminDashboard.jsx';
import AdminProducts from './AdminProducts.jsx';
import AdminOrders from './AdminOrders.jsx';
import AdminSettings from './AdminSettings.jsx';

const TABS = [
  { kalit: 'hisobot', nom: 'Kunlik hisobot' },
  { kalit: 'mahsulotlar', nom: 'Mahsulotlar' },
  { kalit: 'buyurtmalar', nom: 'Buyurtmalar' },
  { kalit: 'sozlamalar', nom: 'Sozlamalar' },
];

export default function AdminPanel() {
  const navigate = useNavigate();
  const [tab, setTab] = useState('hisobot');
  const [auth, setAuth] = useState(() => Boolean(adminToken()));

  useEffect(() => {
    if (!adminToken()) {
      setAuth(false);
      navigate('/admin/login', { replace: true });
    }
  }, [navigate]);

  if (!auth) return null;

  return (
    <div className="adm">
      <div className="adm-head">
        <Link to="/" className="back" aria-label="Do’konga qaytish">
          <ArrowLeftIcon size={20} />
        </Link>
        <div style={{ flex: 1 }}>
          <div className="page-title" style={{ fontSize: 18 }}>
            Admin panel
          </div>
          <p className="page-sub">TEZ BOZOR boshqaruvi</p>
        </div>
        <button
          type="button"
          className="mini-btn"
          onClick={() => {
            setAdminToken('');
            navigate('/admin/login', { replace: true });
          }}
        >
          Chiqish
        </button>
      </div>

      <div className="adm-tabs">
        {TABS.map((t) => (
          <button
            key={t.kalit}
            type="button"
            className={`chip ${tab === t.kalit ? 'on' : ''}`}
            onClick={() => setTab(t.kalit)}
          >
            {t.nom}
          </button>
        ))}
      </div>

      {tab === 'hisobot' && <AdminDashboard />}
      {tab === 'mahsulotlar' && <AdminProducts />}
      {tab === 'buyurtmalar' && <AdminOrders />}
      {tab === 'sozlamalar' && <AdminSettings />}
    </div>
  );
}
