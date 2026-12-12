import { useEffect, useRef, useState } from 'react';
import { adminApi, api } from '../../lib/api.js';
import { CATEGORIES, kategoriyaNom } from '../../lib/categories.js';
import { faqatRaqam } from '../../lib/format.js';
import { EditIcon, PlusIcon, TrashIcon } from '../../components/Icons.jsx';

function faylDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(new Error('Faylni o‘qib bo‘lmadi'));
    reader.readAsDataURL(file);
  });
}

/* ------------------------------- forma ---------------------------------- */

function MahsulotForma({ boshlangich, onSaqlash, onBekor }) {
  const tahrir = Boolean(boshlangich?.id);
  const [nom, setNom] = useState(boshlangich?.nom || '');
  const [narx, setNarx] = useState(boshlangich?.narx ? String(boshlangich.narx) : '');
  const [kategoriya, setKategoriya] = useState(boshlangich?.kategoriya || CATEGORIES[0].slug);
  const [sklad, setSklad] = useState(
    boshlangich?.sklad !== undefined && boshlangich?.sklad !== null ? String(boshlangich.sklad) : '20',
  );
  const [rasm, setRasm] = useState(boshlangich?.rasm || '');
  const [korinish, setKorinish] = useState(boshlangich?.rasm || '');
  const [yuklanmoqda, setYuklanmoqda] = useState(false);
  const [xato, setXato] = useState('');
  const [busy, setBusy] = useState(false);

  const rasmTanla = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 6 * 1024 * 1024) {
      setXato('Rasm 6 MB dan kichik bo‘lishi kerak');
      return;
    }
    setXato('');
    setYuklanmoqda(true);
    try {
      const dataUrl = await faylDataUrl(file);
      setKorinish(dataUrl);
      const res = await adminApi.post('/api/admin/upload', { dataUrl });
      setRasm(res.rasm);
      setKorinish(res.rasm);
    } catch (err) {
      setXato(err.message);
    } finally {
      setYuklanmoqda(false);
    }
  };

  const saqla = async (e) => {
    e.preventDefault();
    if (!nom.trim()) return setXato('Nom kiriting');
    if (!String(narx).trim()) return setXato('Narx kiriting');
    setBusy(true);
    setXato('');
    try {
      const payload = { nom: nom.trim(), narx, kategoriya, rasm, sklad: Number(sklad) || 0 };
      const saved = tahrir
        ? await adminApi.patch(`/api/admin/products/${boshlangich.id}`, payload)
        : await adminApi.post('/api/admin/products', payload);
      onSaqlash(saved, tahrir);
    } catch (err) {
      setXato(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <form className="adm-card" onSubmit={saqla}>
      <div className="between">
        <b style={{ fontSize: 15 }}>{tahrir ? 'Mahsulotni tahrirlash' : 'Yangi mahsulot'}</b>
        <button type="button" className="mini-btn" onClick={onBekor}>
          Yopish
        </button>
      </div>

      <div className="mt8">
        <label className="field">
          <span>Nom</span>
          <input
            value={nom}
            onChange={(e) => setNom(e.target.value)}
            placeholder="Masalan: JACOBS Monarch 95g"
          />
        </label>

        <div className="row" style={{ alignItems: 'flex-start' }}>
          <label className="field" style={{ flex: 1 }}>
            <span>Narx (so’m)</span>
            <input
              value={narx}
              onChange={(e) => setNarx(e.target.value)}
              inputMode="numeric"
              placeholder="45000"
            />
          </label>
          <label className="field" style={{ flex: 1 }}>
            <span>Kategoriya</span>
            <select value={kategoriya} onChange={(e) => setKategoriya(e.target.value)}>
              {CATEGORIES.map((c) => (
                <option key={c.slug} value={c.slug}>
                  {c.nom}
                </option>
              ))}
            </select>
          </label>
        </div>

        <label className="field">
          <span>Sklad soni</span>
          <input
            value={sklad}
            onChange={(e) => setSklad(e.target.value)}
            inputMode="numeric"
            placeholder="20"
          />
        </label>

        <label className="field">
          <span>Rasm</span>
          <input
            type="file"
            accept="image/png,image/jpeg,image/webp"
            onChange={rasmTanla}
          />
        </label>

        {korinish && (
          <div className="img-preview">
            <img src={korinish} alt="Tanlangan rasm" />
            {yuklanmoqda && <span>Yuklanmoqda…</span>}
          </div>
        )}

        {xato && <p className="hint" style={{ color: '#d33a3f' }}>{xato}</p>}

        <button type="submit" className="btn btn-primary btn-block mt8" disabled={busy || yuklanmoqda}>
          <PlusIcon size={18} />{' '}
          {busy ? 'Saqlanmoqda…' : tahrir ? 'O‘zgarishlarni saqlash' : 'Mahsulot qo‘shish'}
        </button>
      </div>
    </form>
  );
}

/* ------------------------------- ZIP import ------------------------------ */

function ZipYuklash({ onTugadi }) {
  const inputRef = useRef(null);
  const [kategoriya, setKategoriya] = useState(CATEGORIES[0].slug);
  const [busy, setBusy] = useState(false);
  const [natija, setNatija] = useState('');

  const yukla = async () => {
    const file = inputRef.current?.files?.[0];
    if (!file) {
      setNatija('Avval ZIP fayl tanlang');
      return;
    }
    setBusy(true);
    setNatija('');
    try {
      const dataUrl = await faylDataUrl(file);
      const res = await adminApi.post('/api/admin/products/zip', { dataUrl, kategoriya });
      setNatija(
        `${res.qoshildi} ta mahsulot qo‘shildi${
          res.otkazildi ? `, ${res.otkazildi} ta o‘tkazib yuborildi (allaqachon bor)` : ''
        }. Narxni jadvalda to‘ldiring.`,
      );
      if (inputRef.current) inputRef.current.value = '';
      onTugadi();
    } catch (err) {
      setNatija(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="adm-card zip-box">
      <b style={{ fontSize: 15 }}>ZIP bilan birga yuklash</b>
      <p className="hint" style={{ margin: '6px 0 10px' }}>
        Har bir rasmning nomi mahsulot nomi bo‘ladi: <code>JACOBS_Monarch_95g.jpg</code> →{' '}
        <b>JACOBS Monarch 95g</b>. Narx 0 bo‘lib qo‘shiladi — keyin tahrirlab to‘ldirasiz.
      </p>
      <label className="field">
        <span>Kategoriya</span>
        <select value={kategoriya} onChange={(e) => setKategoriya(e.target.value)}>
          {CATEGORIES.map((c) => (
            <option key={c.slug} value={c.slug}>
              {c.nom}
            </option>
          ))}
        </select>
      </label>
      <label className="field">
        <span>ZIP fayl</span>
        <input ref={inputRef} type="file" accept=".zip,application/zip,application/x-zip-compressed" />
      </label>
      <button type="button" className="btn btn-soft btn-block" disabled={busy} onClick={yukla}>
        {busy ? 'Yuklanmoqda…' : '102 ta rasmni birga yuklash'}
      </button>
      {natija && <p className="hint mt8">{natija}</p>}
    </div>
  );
}

/* ------------------------------- jadval ---------------------------------- */

export default function ProductAdmin() {
  const [products, setProducts] = useState([]);
  const [holat, setHolat] = useState('yuklanmoqda');
  const [xato, setXato] = useState('');
  const [forma, setForma] = useState(null);
  const [zip, setZip] = useState(false);
  const [xabar, setXabar] = useState('');
  const [ochirishId, setOchirishId] = useState(null);

  const yukla = () => {
    setHolat('yuklanmoqda');
    setXato('');
    api
      .get('/api/products')
      .then((list) => {
        setProducts(Array.isArray(list) ? list : []);
        setHolat('tayyor');
      })
      .catch((err) => {
        setXato(err.message);
        setHolat('xato');
      });
  };

  useEffect(yukla, []);

  const saqlandi = (saved, tahrir) => {
    setProducts((old) => {
      const bor = old.some((p) => String(p.id) === String(saved.id));
      return bor ? old.map((p) => (String(p.id) === String(saved.id) ? saved : p)) : [...old, saved];
    });
    setForma(null);
    setXabar(tahrir ? 'Mahsulot yangilandi ✓' : 'Mahsulot qo‘shildi ✓');
  };

  const ochir = async (product) => {
    try {
      await adminApi.del(`/api/admin/products/${product.id}`);
      setProducts((old) => old.filter((p) => String(p.id) !== String(product.id)));
      setXabar(`${product.nom} o‘chirildi ✓`);
    } catch (err) {
      setXabar(err.message);
    } finally {
      setOchirishId(null);
    }
  };

  return (
    <div>
      <div className="adm-toolbar">
        <b style={{ fontSize: 15 }}>
          {holat === 'tayyor' ? `${products.length} ta mahsulot` : 'Mahsulotlar'}
        </b>
        <div className="adm-top-actions">
          <button
            type="button"
            className="btn btn-primary adm-btn"
            onClick={() => {
              setZip(false);
              setForma({});
            }}
          >
            <PlusIcon size={18} /> Mahsulot qo‘shish
          </button>
          <button type="button" className="btn btn-ghost adm-btn" onClick={() => { setForma(null); setZip((v) => !v); }}>
            ZIP yuklash
          </button>
        </div>
      </div>

      {forma && (
        <div className="mt14">
          <MahsulotForma
            boshlangich={forma}
            onSaqlash={saqlandi}
            onBekor={() => setForma(null)}
          />
        </div>
      )}

      {zip && (
        <div className="mt14">
          <ZipYuklash onTugadi={yukla} />
        </div>
      )}

      {xabar && <p className="hint adm-note">{xabar}</p>}

      <div className="adm-card mt14">
        {holat === 'yuklanmoqda' && <p className="hint">Mahsulotlar yuklanmoqda…</p>}

        {holat === 'xato' && (
          <div className="center">
            <p className="hint">Ma’lumot yuklanmadi: {xato}</p>
            <button type="button" className="btn btn-soft mt8" onClick={yukla}>
              Qayta urinish
            </button>
          </div>
        )}

        {holat === 'tayyor' && (
          <div className="adm-table-wrap">
            <table className="adm-table">
              <thead>
                <tr>
                  <th>Mahsulot nomi</th>
                  <th>Narx</th>
                  <th>Kategoriya</th>
                  <th>Holat</th>
                  <th>Amallar</th>
                </tr>
              </thead>
              <tbody>
                {products.map((p) => (
                  <tr key={p.id}>
                    <td>
                      <div className="adm-name">
                        <span className="adm-thumb">
                          {p.rasm ? <img src={p.rasm} alt="" loading="lazy" /> : null}
                        </span>
                        <b>{p.nom}</b>
                      </div>
                    </td>
                    <td>
                      <span className="adm-price">
                        {Number(p.narx) > 0 ? faqatRaqam(p.narx) : '—'}
                      </span>
                    </td>
                    <td>{kategoriyaNom(p.kategoriya)}</td>
                    <td>
                      <span
                        className={`tag ${
                          p.bor_yoqligi === false || Number(p.sklad) <= 0 ? 'red' : 'green'
                        }`}
                      >
                        {p.bor_yoqligi === false || Number(p.sklad) <= 0
                          ? 'Tugadi'
                          : `Bor · ${Number(p.sklad) || 0} dona`}
                      </span>
                    </td>
                    <td>
                      <div className="adm-acts">
                        <button type="button" onClick={() => { setZip(false); setForma(p); }}>
                          <EditIcon size={13} /> Tahrirlash
                        </button>
                        {String(ochirishId) === String(p.id) ? (
                          <>
                            <button type="button" className="del" onClick={() => ochir(p)}>
                              <TrashIcon size={13} /> Tasdiqlash
                            </button>
                            <button type="button" onClick={() => setOchirishId(null)}>
                              Bekor
                            </button>
                          </>
                        ) : (
                          <button type="button" className="del" onClick={() => setOchirishId(p.id)}>
                            <TrashIcon size={13} /> O‘chirish
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
                {products.length === 0 && (
                  <tr>
                    <td colSpan={5}>
                      <p className="hint">Mahsulot topilmadi.</p>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
