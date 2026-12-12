import { useEffect, useMemo, useState } from 'react';
import { api, adminApi } from '../../lib/api.js';

const QADAMLAR = [10, 20, 50];

function holat(p) {
  const sklad = Number(p.sklad) || 0;
  if (sklad <= 0) return { nom: 'Tugadi', cls: 'red' };
  if (sklad <= 10) return { nom: `Faqat ${sklad} ta qoldi`, cls: 'orange' };
  return { nom: 'Skladda bor', cls: 'green' };
}

export default function AdminSklad() {
  const [products, setProducts] = useState([]);
  const [holati, setHolati] = useState('yuklanmoqda');
  const [xabar, setXabar] = useState('');
  const [q, setQ] = useState('');

  const yukla = () => {
    setHolati('yuklanmoqda');
    api
      .get('/api/products')
      .then((list) => {
        setProducts(Array.isArray(list) ? list : []);
        setHolati('tayyor');
      })
      .catch((err) => {
        setXabar(err.message);
        setHolati('xato');
      });
  };

  useEffect(yukla, []);

  const toldir = async (product, delta) => {
    const yangi = Math.max(0, (Number(product.sklad) || 0) + delta);
    try {
      const saved = await adminApi.patch(`/api/admin/products/${product.id}`, { sklad: yangi });
      setProducts((old) => old.map((p) => (String(p.id) === String(saved.id) ? saved : p)));
      setXabar(`${product.nom}: skladda ${yangi} ta ✓`);
    } catch (err) {
      setXabar(err.message);
    }
  };

  const list = useMemo(() => {
    const query = q.trim().toLowerCase();
    const filtered = query
      ? products.filter((p) => String(p.nom).toLowerCase().includes(query))
      : products;
    return [...filtered].sort((a, b) => (Number(a.sklad) || 0) - (Number(b.sklad) || 0));
  }, [products, q]);

  return (
    <div>
      <div className="adm-toolbar">
        <b style={{ fontSize: 15 }}>
          {holati === 'tayyor' ? `${products.length} ta mahsulot skladi` : 'Sklad'}
        </b>
        <div className="adm-top-actions">
          <button type="button" className="btn btn-ghost adm-btn" onClick={yukla}>
            Yangilash
          </button>
        </div>
      </div>

      <label className="field mt8">
        <span>Qidirish</span>
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Mahsulot nomi: JACOBS"
        />
      </label>

      {xabar && <p className="hint adm-note">{xabar}</p>}

      <div className="adm-card mt14">
        {holati === 'yuklanmoqda' && <p className="hint">Sklad yuklanmoqda…</p>}
        {holati === 'xato' && (
          <div className="center">
            <p className="hint">Sklad yuklanmadi: {xabar}</p>
            <button type="button" className="btn btn-soft mt8" onClick={yukla}>
              Qayta urinish
            </button>
          </div>
        )}

        {holati === 'tayyor' && (
          <div className="adm-table-wrap">
            <table className="adm-table">
              <thead>
                <tr>
                  <th>Mahsulot nomi</th>
                  <th>Skladda qoldi</th>
                  <th>Holat</th>
                  <th>Sklad to‘ldirish</th>
                </tr>
              </thead>
              <tbody>
                {list.map((p) => {
                  const h = holat(p);
                  const tugagan = (Number(p.sklad) || 0) <= 0;
                  return (
                    <tr key={p.id}>
                      <td style={tugagan ? { color: '#d33a3f' } : undefined}>
                        <div className="adm-name">
                          <span className="adm-thumb">
                            {p.rasm ? <img src={p.rasm} alt="" loading="lazy" /> : null}
                          </span>
                          <b>{p.nom}</b>
                        </div>
                      </td>
                      <td style={tugagan ? { color: '#d33a3f' } : undefined}>
                        {Number(p.sklad) || 0} dona
                      </td>
                      <td>
                        <span className={`tag ${h.cls}`}>{h.nom}</span>
                      </td>
                      <td>
                        <div className="adm-acts">
                          {QADAMLAR.map((d) => (
                            <button key={d} type="button" onClick={() => toldir(p, d)}>
                              +{d}
                            </button>
                          ))}
                        </div>
                      </td>
                    </tr>
                  );
                })}
                {list.length === 0 && (
                  <tr>
                    <td colSpan={4}>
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
