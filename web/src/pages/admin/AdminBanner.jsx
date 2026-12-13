import { useEffect, useState } from 'react';
import { adminApi } from '../../lib/api.js';
import { CATEGORIES } from '../../lib/categories.js';

const BOSH_BANNER = {
  sarlavha: '',
  matn: '',
  chegirma: '',
  link: '/chegirmalar',
  rasm: '',
  faol: true,
  fon_rang: '#0AAD0A',
  yozuv_rang: 'oq',
};

const YOZUV = { oq: '#ffffff', qora: '#1A1A1A', yashil: '#088A08' };

function faylDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(new Error('Faylni o‘qib bo‘lmadi'));
    reader.readAsDataURL(file);
  });
}

/** Banner / Reklama — bir nechta banner, ranglar, rasm va faollik boshqaruvi. */
export default function AdminBanner() {
  const [banners, setBanners] = useState([]);
  const [form, setForm] = useState(null);
  const [xabar, setXabar] = useState('');
  const [busy, setBusy] = useState(false);
  const [yuklanmoqda, setYuklanmoqda] = useState(false);

  const yukla = () =>
    adminApi
      .get('/api/admin/banners')
      .then((res) => setBanners(Array.isArray(res) ? res : []))
      .catch((err) => setXabar(err.message));

  useEffect(() => {
    yukla();
  }, []);

  const saqla = async (e) => {
    e.preventDefault();
    if (!form) return;
    setBusy(true);
    setXabar('');
    try {
      const body = { ...form };
      delete body.id;
      if (form.id) await adminApi.patch(`/api/admin/banners/${form.id}`, body);
      else await adminApi.post('/api/admin/banners', body);
      setXabar('Saqlandi ✓ Bosh sahifada darhol ko‘rinadi');
      setForm(null);
      yukla();
    } catch (err) {
      setXabar(err.message);
    } finally {
      setBusy(false);
    }
  };

  const faolAlmashtir = async (banner) => {
    try {
      await adminApi.patch(`/api/admin/banners/${banner.id}`, { faol: banner.faol === false });
      yukla();
    } catch (err) {
      setXabar(err.message);
    }
  };

  const ochir = async (banner) => {
    if (!window.confirm(`"${banner.sarlavha || 'Banner'}" o‘chirilsinmi?`)) return;
    try {
      await adminApi.del(`/api/admin/banners/${banner.id}`);
      setXabar('Banner o‘chirildi');
      yukla();
    } catch (err) {
      setXabar(err.message);
    }
  };

  const rasmTanla = async (file) => {
    if (!file) return;
    if (file.size > 6 * 1024 * 1024) {
      setXabar('Rasm 6 MB dan kichik bo‘lishi kerak');
      return;
    }
    setYuklanmoqda(true);
    setXabar('');
    try {
      const dataUrl = await faylDataUrl(file);
      const res = await adminApi.post('/api/admin/upload', { dataUrl });
      setForm((f) => (f ? { ...f, rasm: res.rasm } : f));
    } catch (err) {
      setXabar(err.message);
    } finally {
      setYuklanmoqda(false);
    }
  };

  return (
    <div>
      <div className="adm-card">
        <div className="between">
          <b style={{ fontSize: 15 }}>Bannerlar</b>
          <button
            type="button"
            className="btn btn-primary adm-btn"
            onClick={() => setForm({ ...BOSH_BANNER })}
          >
            + Banner qo‘shish
          </button>
        </div>
        <p className="hint" style={{ margin: '6px 0 10px' }}>
          Bir nechta banner qo‘shsangiz, bosh sahifada o‘zi almashib turadi. Faol bannerlar
          mijozga ko‘rinadi.
        </p>

        {banners.length === 0 && <p className="hint">Hozircha banner yo‘q.</p>}

        {banners.map((b) => (
          <div className="adm-row" key={b.id}>
            <span
              className="adm-thumb"
              style={{ background: b.fon_rang || '#0AAD0A', color: YOZUV[b.yozuv_rang] || '#fff' }}
            >
              {b.rasm ? <img src={b.rasm} alt="" loading="lazy" /> : 'Aa'}
            </span>
            <div className="adm-main">
              <b>{b.sarlavha || 'Sarlavhasiz banner'}</b>
              <small>
                {b.chegirma ? `${b.chegirma} · ` : ''}
                {b.link || '/chegirmalar'}
              </small>
            </div>
            <button
              type="button"
              className={`mini-btn ${b.faol !== false ? 'green' : 'danger'}`}
              onClick={() => faolAlmashtir(b)}
            >
              {b.faol !== false ? 'Faol ✓' : 'O‘chiq'}
            </button>
            <button type="button" className="mini-btn" onClick={() => setForm({ ...b })}>
              Tahrirlash
            </button>
            <button type="button" className="mini-btn danger" onClick={() => ochir(b)}>
              O‘chirish
            </button>
          </div>
        ))}

        {xabar && <p className="hint adm-note">{xabar}</p>}
      </div>

      {form && (
        <form className="adm-card" onSubmit={saqla}>
          <b style={{ fontSize: 15 }}>{form.id ? 'Bannerni tahrirlash' : 'Yangi banner'}</b>

          <label className="field">
            <span>Yozuv (sarlavha)</span>
            <input
              value={form.sarlavha || ''}
              onChange={(e) => setForm({ ...form, sarlavha: e.target.value })}
              placeholder="Chegirma 30% gacha"
            />
          </label>
          <label className="field">
            <span>Qo‘shimcha matn</span>
            <input
              value={form.matn || ''}
              onChange={(e) => setForm({ ...form, matn: e.target.value })}
              placeholder="Choy, kofe va bakaleya mahsulotlariga"
            />
          </label>
          <label className="field">
            <span>Chegirma yozuvi</span>
            <input
              value={form.chegirma || ''}
              onChange={(e) => setForm({ ...form, chegirma: e.target.value })}
              placeholder="-20%"
            />
          </label>

          <label className="field">
            <span>Qaysi kategoriyaga ochiladi</span>
            <select
              value={form.link || '/chegirmalar'}
              onChange={(e) => setForm({ ...form, link: e.target.value })}
            >
              <option value="/chegirmalar">Chegirmali mahsulotlar</option>
              {CATEGORIES.map((c) => (
                <option key={c.slug} value={`/katalog/${c.slug}`}>
                  {c.nom}
                </option>
              ))}
            </select>
          </label>

          <div className="row" style={{ flexWrap: 'wrap', marginBottom: 10 }}>
            <label className="field" style={{ marginBottom: 0 }}>
              <span>Fon rangi</span>
              <input
                type="color"
                value={form.fon_rang || '#0AAD0A'}
                onChange={(e) => setForm({ ...form, fon_rang: e.target.value })}
              />
            </label>
            <label className="field" style={{ marginBottom: 0 }}>
              <span>Yozuv rangi</span>
              <select
                value={form.yozuv_rang || 'oq'}
                onChange={(e) => setForm({ ...form, yozuv_rang: e.target.value })}
              >
                <option value="oq">Oq</option>
                <option value="qora">Qora</option>
                <option value="yashil">Yashil</option>
              </select>
            </label>
          </div>

          <label className="field">
            <span>Banner rasmi</span>
            <input
              type="file"
              accept="image/png,image/jpeg,image/webp"
              onChange={(e) => {
                rasmTanla(e.target.files?.[0]);
                e.target.value = '';
              }}
            />
          </label>
          {yuklanmoqda && <p className="hint">Rasm yuklanmoqda…</p>}
          {form.rasm && (
            <div className="img-preview">
              <img src={form.rasm} alt="Banner rasmi" />
              <button
                type="button"
                className="mini-btn danger"
                onClick={() => setForm({ ...form, rasm: '' })}
              >
                Rasmni olib tashlash
              </button>
            </div>
          )}

          <label className="row" style={{ margin: '4px 0 14px' }}>
            <input
              type="checkbox"
              checked={form.faol !== false}
              onChange={(e) => setForm({ ...form, faol: e.target.checked })}
            />
            <span className="small">Faol (mijozga ko‘rinadi)</span>
          </label>

          <div className="row">
            <button type="submit" className="btn btn-primary" disabled={busy}>
              {busy ? 'Saqlanmoqda…' : 'Saqlash'}
            </button>
            <button type="button" className="mini-btn" onClick={() => setForm(null)}>
              Bekor qilish
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
