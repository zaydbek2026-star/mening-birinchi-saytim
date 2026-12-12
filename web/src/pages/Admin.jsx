import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../lib/api.js';
import { CATEGORIES, kategoriyaNom } from '../lib/categories.js';
import { faqatRaqam } from '../lib/format.js';
import { ArrowLeftIcon, PlusIcon } from '../components/Icons.jsx';

const KORINISH = "Hozircha faqat ko'rinish rejimi — o'zgarishlar saqlanmaydi.";

function QoshishForma() {
  const [nom, setNom] = useState('');
  const [narx, setNarx] = useState('');
  const [kategoriya, setKategoriya] = useState(CATEGORIES[0].slug);
  const [rasm, setRasm] = useState('');
  const [xabar, setXabar] = useState('');

  return (
    <form
      className="adm-card"
      onSubmit={(e) => {
        e.preventDefault();
        setXabar(KORINISH);
      }}
    >
      <b style={{ fontSize: 15 }}>Yangi mahsulot</b>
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
          <span>Rasm</span>
          <input
            type="file"
            accept="image/png,image/jpeg,image/webp"
            onChange={(e) => setRasm(e.target.files?.[0]?.name || '')}
          />
        </label>
        {rasm && <p className="hint">Tanlandi: {rasm}</p>}
        {xabar && <p className="hint adm-note">{xabar}</p>}
        <button type="submit" className="btn btn-primary btn-block mt8">
          <PlusIcon size={18} /> Mahsulot qo’shish
        </button>
      </div>
    </form>
  );
}

export default function Admin() {
  const [products, setProducts] = useState([]);
  const [holat, setHolat] = useState('yuklanmoqda');
  const [xato, setXato] = useState('');
  const [forma, setForma] = useState(false);
  const [eslatma, setEslatma] = useState('');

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

  return (
    <div className="page">
      <div className="adm-top">
        <div className="adm-top-title">
          <h1 className="page-title">Admin panel</h1>
          <p className="page-sub">
            {holat === 'tayyor' ? `${products.length} ta mahsulot` : 'Mahsulotlar jadvali'}
          </p>
        </div>
        <div className="adm-top-actions">
          <button
            type="button"
            className="btn btn-primary adm-btn"
            onClick={() => setForma((v) => !v)}
          >
            <PlusIcon size={18} /> Mahsulot qo’shish
          </button>
          <Link to="/" className="btn btn-ghost adm-btn">
            <ArrowLeftIcon size={18} /> Bosh sahifaga qaytish
          </Link>
        </div>
      </div>

      {forma && (
        <div className="mt14">
          <QoshishForma />
        </div>
      )}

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
                      <span className="adm-price">{faqatRaqam(p.narx)}</span>
                    </td>
                    <td>{kategoriyaNom(p.kategoriya)}</td>
                    <td>
                      <span className={`tag ${p.bor_yoqligi === false ? 'red' : 'green'}`}>
                        {p.bor_yoqligi === false ? 'Tugadi' : 'Bor'}
                      </span>
                    </td>
                    <td>
                      <div className="adm-acts">
                        <button
                          type="button"
                          onClick={() => setEslatma(`${p.nom}: tahrirlash — ${KORINISH}`)}
                        >
                          Tahrirlash
                        </button>
                        <button
                          type="button"
                          className="del"
                          onClick={() => setEslatma(`${p.nom}: o’chirish — ${KORINISH}`)}
                        >
                          O’chirish
                        </button>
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

        {eslatma && <p className="hint adm-note">{eslatma}</p>}
      </div>
    </div>
  );
}
