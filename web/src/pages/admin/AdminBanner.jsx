import { useEffect, useState } from 'react';
import { adminApi } from '../../lib/api.js';
import { CATEGORIES } from '../../lib/categories.js';

function faylDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(new Error('Faylni o‘qib bo‘lmadi'));
    reader.readAsDataURL(file);
  });
}

/** Banner / Reklama boshqaruvi — bosh sahifadagi yuqori banner. */
export default function AdminBanner() {
  const [banner, setBanner] = useState(null);
  const [xabar, setXabar] = useState('');
  const [busy, setBusy] = useState(false);
  const [yuklanmoqda, setYuklanmoqda] = useState(false);

  useEffect(() => {
    adminApi
      .get('/api/admin/settings')
      .then((s) => setBanner(s.banner || {}))
      .catch((err) => setXabar(err.message));
  }, []);

  if (!banner) {
    return (
      <div className="adm-card">
        <p className="hint">{xabar || 'Yuklanmoqda…'}</p>
      </div>
    );
  }

  const saqla = async (patch) => {
    setBusy(true);
    setXabar('');
    try {
      await adminApi.patch('/api/admin/settings', { banner: patch });
      setBanner((b) => ({ ...b, ...patch }));
      setXabar('Saqlandi ✓ Bosh sahifada darhol ko‘rinadi');
    } catch (err) {
      setXabar(err.message);
    } finally {
      setBusy(false);
    }
  };

  const rasmTanla = async (e) => {
    const file = e.target.files?.[0];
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
      await saqla({ rasm: res.rasm });
    } catch (err) {
      setXabar(err.message);
    } finally {
      setYuklanmoqda(false);
      if (e.target) e.target.value = '';
    }
  };

  const faol = banner.faol !== false;

  return (
    <div>
      <div className="adm-card">
        <div className="between">
          <b style={{ fontSize: 15 }}>Banner / Reklama</b>
          <button
            type="button"
            className={`mini-btn ${faol ? 'green' : ''}`}
            onClick={() => saqla({ faol: !faol })}
            disabled={busy}
          >
            {faol ? 'Yoqilgan ✓' : 'O‘chirilgan'}
          </button>
        </div>
        <p className="hint" style={{ margin: '6px 0 10px' }}>
          Bosh sahifadagi yuqori banner shu yerdan boshqariladi. Banner o‘chirilsa, o‘rniga hech
          narsa chiqmaydi.
        </p>

        <label className="field">
          <span>Sarlavha</span>
          <input
            value={banner.sarlavha || ''}
            onChange={(e) => setBanner({ ...banner, sarlavha: e.target.value })}
            placeholder="Chegirma 30% gacha"
          />
        </label>
        <label className="field">
          <span>Matn</span>
          <input
            value={banner.matn || ''}
            onChange={(e) => setBanner({ ...banner, matn: e.target.value })}
            placeholder="Choy va kofe -30%"
          />
        </label>
        <label className="field">
          <span>Tugma matni</span>
          <input
            value={banner.tugma || ''}
            onChange={(e) => setBanner({ ...banner, tugma: e.target.value })}
            placeholder="Xarid qilish"
          />
        </label>
        <label className="field">
          <span>Link (bosganda o‘tadigan joy)</span>
          <input
            value={banner.link || ''}
            onChange={(e) => setBanner({ ...banner, link: e.target.value })}
            placeholder="/katalog/choy-kofe"
          />
        </label>
        <label className="field">
          <span>Kategoriya bo‘yicha link</span>
          <select
            value=""
            onChange={(e) => e.target.value && setBanner({ ...banner, link: e.target.value })}
          >
            <option value="">Tanlang…</option>
            {CATEGORIES.map((c) => (
              <option key={c.slug} value={`/katalog/${c.slug}`}>
                {c.nom}
              </option>
            ))}
          </select>
        </label>
        <label className="field">
          <span>Rasm (ixtiyoriy)</span>
          <input type="file" accept="image/png,image/jpeg,image/webp" onChange={rasmTanla} />
        </label>
        {yuklanmoqda && <p className="hint">Rasm yuklanmoqda…</p>}
        {banner.rasm && (
          <div className="img-preview">
            <img src={banner.rasm} alt="Banner rasmi" />
          </div>
        )}

        <div className="row mt8">
          <button type="button" className="btn btn-primary" disabled={busy} onClick={() => saqla(banner)}>
            {busy ? 'Saqlanmoqda…' : 'Bannerni saqlash'}
          </button>
          {banner.rasm && (
            <button type="button" className="mini-btn" onClick={() => saqla({ rasm: '' })}>
              Rasmni olib tashlash
            </button>
          )}
        </div>
        {xabar && <p className="hint adm-note">{xabar}</p>}
      </div>
    </div>
  );
}
