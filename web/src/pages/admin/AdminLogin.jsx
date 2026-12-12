import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { adminApi, setAdminToken } from '../../lib/api.js';
import { ArrowLeftIcon } from '../../components/Icons.jsx';

export default function AdminLogin() {
  const navigate = useNavigate();
  const [parol, setParol] = useState('');
  const [xato, setXato] = useState('');
  const [busy, setBusy] = useState(false);

  const kirish = async (e) => {
    e.preventDefault();
    setBusy(true);
    setXato('');
    try {
      const res = await adminApi.post('/api/admin/login', { parol });
      setAdminToken(res.token);
      navigate('/admin');
    } catch (err) {
      setXato(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="adm" style={{ maxWidth: 460, paddingTop: 40 }}>
      <Link to="/" className="back" aria-label="Bosh sahifa">
        <ArrowLeftIcon size={20} />
      </Link>

      <div className="form" style={{ marginTop: 18 }}>
        <div className="center" style={{ marginBottom: 16 }}>
          <img src="/logo.svg" alt="TEZ BOZOR" width="52" height="52" style={{ margin: '0 auto 10px' }} />
          <h1 className="page-title">Admin panel</h1>
          <p className="page-sub">Faqat do’kon egasi uchun</p>
        </div>

        <form onSubmit={kirish}>
          <label className="field">
            <span>Parol</span>
            <input
              type="password"
              value={parol}
              onChange={(e) => setParol(e.target.value)}
              placeholder="••••••••"
              autoFocus
            />
          </label>
          {xato && <p className="hint" style={{ color: '#d33a3f' }}>{xato}</p>}
          <button type="submit" className="btn btn-primary btn-block mt14" disabled={busy}>
            {busy ? 'Kirilmoqda…' : 'Kirish'}
          </button>
        </form>
      </div>
    </div>
  );
}
