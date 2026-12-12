import { useEffect, useMemo, useState } from 'react';
import { adminApi, api } from '../../lib/api.js';
import { CATEGORIES } from '../../lib/categories.js';
import { faqatRaqam } from '../../lib/format.js';
import { PlusIcon, SearchIcon, TrashIcon } from '../../components/Icons.jsx';

function ProductRow({ product, onChanged, onDeleted }) {
  const [narx, setNarx] = useState(String(product.narx ?? ''));
  const [eski, setEski] = useState(String(product.eski_narx ?? ''));
  const [busy, setBusy] = useState(false);

  const saqla = async (patch) => {
    setBusy(true);
    try {
      const updated = await adminApi.patch(`/api/admin/products/${product.id}`, patch);
      onChanged(updated);
      setNarx(String(updated.narx ?? ''));
      setEski(String(updated.eski_narx ?? ''));
    } catch {
      /* xato toast bilan ko'rsatilmaydi, qiymat qaytadi */
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="adm-row">
      <span className="adm-thumb">
        {product.rasm ? <img src={product.rasm} alt="" loading="lazy" /> : null}
      </span>
      <div className="adm-main">
        <b>{product.nom}</b>
        <small>
          #{product.id} · {product.bor_yoqligi === false ? 'Tugadi' : 'Mavjud'}
        </small>
      </div>

      <input
        className="mini-input"
        value={narx}
        inputMode="numeric"
        onChange={(e) => setNarx(e.target.value)}
        onBlur={() => {
          if (String(product.narx) !== narx) saqla({ narx });
        }}
        aria-label="Narx"
        title="Narx"
      />
      <input
        className="mini-input"
        value={eski}
        inputMode="numeric"
        placeholder="Eski narx"
        onChange={(e) => setEski(e.target.value)}
        onBlur={() => {
          if (String(product.eski_narx ?? '') !== eski) saqla({ eski_narx: eski || 0 });
        }}
        aria-label="Eski narx"
        title="Eski narx (chegirma uchun)"
      />
      <select
        className="mini-select"
        value={product.kategoriya}
        onChange={(e) => saqla({ kategoriya: e.target.value })}
        aria-label="Kategoriya"
      >
        {CATEGORIES.map((c) => (
          <option key={c.slug} value={c.slug}>
            {c.nom}
          </option>
        ))}
      </select>
      <button
        type="button"
        className={`toggle ${product.bor_yoqligi === false ? 'off' : ''}`}
        disabled={busy}
        onClick={() => saqla({ bor_yoqligi: product.bor_yoqligi === false })}
      >
        {product.bor_yoqligi === false ? 'Tugadi' : 'Bor'}
      </button>
      <button
        type="button"
        className="mini-btn danger"
        onClick={() => {
          if (window.confirm(`${product.nom} o’chirilsinmi?`)) {
            adminApi.del(`/api/admin/products/${product.id}`).then(() => onDeleted(product.id));
          }
        }}
        aria-label="O’chirish"
      >
        <TrashIcon size={15} />
      </button>
    </div>
  );
}

function AddForm({ onCreated }) {
  const [nom, setNom] = useState('');
  const [kategoriya, setKategoriya] = useState(CATEGORIES[0].slug);
  const [narx, setNarx] = useState('');
  const [eski, setEski] = useState('');
  const [tavsif, setTavsif] = useState('');
  const [rasm, setRasm] = useState('');
  const [xato, setXato] = useState('');
  const [busy, setBusy] = useState(false);

  const faylTanla = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 4 * 1024 * 1024) {
      setXato('Rasm 4 MB dan kichik bo’lishi kerak');
      return;
    }
    const dataUrl = await new Promise((resolve) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result);
      reader.readAsDataURL(file);
    });
    try {
      const res = await adminApi.post('/api/admin/upload', { dataUrl });
      setRasm(res.rasm);
      setXato('');
    } catch (err) {
      setXato(err.message);
    }
  };

  const qosh = async (e) => {
    e.preventDefault();
    if (!nom.trim()) return setXato('Nom kiriting');
    if (!narx) return setXato('Narx kiriting');
    setBusy(true);
    setXato('');
    try {
      const created = await adminApi.post('/api/admin/products', {
        nom,
        kategoriya,
        narx,
        eski_narx: eski,
        rasm,
        tavsif,
      });
      onCreated(created);
      setNom('');
      setNarx('');
      setEski('');
      setTavsif('');
      setRasm('');
      e.target.reset();
    } catch (err) {
      setXato(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <form className="adm-card" onSubmit={qosh}>
      <b style={{ fontSize: 15 }}>Yangi mahsulot</b>
      <div className="mt8">
        <label className="field">
          <span>Nomi</span>
          <input value={nom} onChange={(e) => setNom(e.target.value)} placeholder="Masalan: JACOBS Monarch 95g" />
        </label>
        <div className="row" style={{ alignItems: 'flex-start' }}>
          <label className="field" style={{ flex: 1 }}>
            <span>Narx (so’m)</span>
            <input value={narx} onChange={(e) => setNarx(e.target.value)} inputMode="numeric" placeholder="25000" />
          </label>
          <label className="field" style={{ flex: 1 }}>
            <span>Eski narx (ixtiyoriy)</span>
            <input value={eski} onChange={(e) => setEski(e.target.value)} inputMode="numeric" placeholder="32000" />
          </label>
        </div>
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
          <span>Tavsif</span>
          <input value={tavsif} onChange={(e) => setTavsif(e.target.value)} placeholder="Qisqa tavsif" />
        </label>
        <label className="field">
          <span>Rasm</span>
          <input type="file" accept="image/png,image/jpeg,image/webp" onChange={faylTanla} />
        </label>
        {rasm && (
          <div className="adm-thumb" style={{ width: 64, height: 64, marginBottom: 10 }}>
            <img src={rasm} alt="" />
          </div>
        )}
        {xato && <p className="hint" style={{ color: '#d33a3f' }}>{xato}</p>}
        <button type="submit" className="btn btn-primary btn-block mt8" disabled={busy}>
          <PlusIcon size={18} /> {busy ? 'Saqlanmoqda…' : 'Mahsulot qo’shish'}
        </button>
      </div>
    </form>
  );
}

export default function AdminProducts() {
  const [products, setProducts] = useState([]);
  const [q, setQ] = useState('');
  const [ochiq, setOchiq] = useState(false);

  useEffect(() => {
    api.get('/api/products').then(setProducts).catch(() => setProducts([]));
  }, []);

  const filtered = useMemo(() => {
    const s = q.trim().toLowerCase();
    const list = s ? products.filter((p) => p.nom.toLowerCase().includes(s)) : products;
    return list.slice(0, 120);
  }, [products, q]);

  return (
    <div>
      <div className="between">
        <b style={{ fontSize: 15 }}>{products.length} ta mahsulot</b>
        <button type="button" className="mini-btn green" onClick={() => setOchiq((v) => !v)}>
          {ochiq ? 'Yopish' : '+ Mahsulot qo’shish'}
        </button>
      </div>

      {ochiq && (
        <div className="mt14">
          <AddForm onCreated={(p) => setProducts((old) => [...old, p])} />
        </div>
      )}

      <div className="search mt14">
        <SearchIcon size={18} />
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Mahsulot nomi bo’yicha qidirish"
          aria-label="Mahsulot qidirish"
        />
      </div>

      <div className="adm-card mt14">
        <p className="hint" style={{ marginBottom: 8 }}>
          Narx yoki eski narxni o’zgartirib, maydondan chiqing — darhol saqlanadi. “Eski narx”
          to’ldirilsa chegirma sifatida chizilgan holda ko’rinadi.
        </p>
        {filtered.map((p) => (
          <ProductRow
            key={p.id}
            product={p}
            onChanged={(updated) =>
              setProducts((old) => old.map((x) => (String(x.id) === String(updated.id) ? updated : x)))
            }
            onDeleted={(id) => setProducts((old) => old.filter((x) => String(x.id) !== String(id)))}
          />
        ))}
        {filtered.length === 0 && <p className="hint">Mahsulot topilmadi.</p>}
      </div>

      <p className="hint center">
        Jami: {products.length} ta · narxlar so’mda ({faqatRaqam(products[0]?.narx || 0)} kabi)
      </p>
    </div>
  );
}
