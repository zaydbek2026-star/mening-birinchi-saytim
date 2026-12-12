import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeftIcon } from '../components/Icons.jsx';
import ProductAdmin from './admin/ProductAdmin.jsx';
import AdminOrders from './admin/AdminOrders.jsx';
import AdminDashboard from './admin/AdminDashboard.jsx';
import AdminSettings from './admin/AdminSettings.jsx';

const TABS = [
  { kalit: 'mahsulotlar', nom: 'Mahsulotlar' },
  { kalit: 'buyurtmalar', nom: 'Buyurtmalar' },
  { kalit: 'hisobot', nom: 'Kunlik hisobot' },
  { kalit: 'sozlamalar', nom: 'Sozlamalar' },
];

export default function Admin() {
  const [tab, setTab] = useState('mahsulotlar');

  return (
    <div className="page">
      <div className="adm-top">
        <div className="adm-top-title">
          <h1 className="page-title">Admin panel</h1>
          <p className="page-sub">TEZ BOZOR boshqaruvi</p>
        </div>
        <div className="adm-top-actions">
          <Link to="/" className="btn btn-ghost adm-btn">
            <ArrowLeftIcon size={18} /> Bosh sahifaga qaytish
          </Link>
        </div>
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

      {tab === 'mahsulotlar' && <ProductAdmin />}
      {tab === 'buyurtmalar' && <AdminOrders />}
      {tab === 'hisobot' && <AdminDashboard />}
      {tab === 'sozlamalar' && <AdminSettings />}
    </div>
  );
}
