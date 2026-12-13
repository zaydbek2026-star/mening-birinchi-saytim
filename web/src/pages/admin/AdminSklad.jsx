import { useEffect, useMemo, useRef, useState } from 'react';
import { api, adminApi } from '../../lib/api.js';

const MINUS = [-100, -10, -1];
const PLUS = [1, 10, 100];

function holat(p) {
  const sklad = Number(p.sklad) || 0;
  if (sklad <= 0) return { nom: 'Tugadi', cls: 'red' };
  if (sklad <= 10) return { nom: `Faqat ${sklad} ta qoldi`, cls: 'orange' };
  return { nom: 'Skladda bor', cls: 'green' };
}

/** Har bir mahsulot uchun [-100] [-10] [-1] [son] [+1] [+10] [+100]. */
function SkladControl({ product, onSave }) {
  const [qiymat, setQiymat] = useState(String(Number(product.sklad) || 0));
  const timer = useRef(null);

  useEffect(() => {
    setQiymat(String(Number(product.sklad) || 0));
  }, [product.sklad]);

  useEffect(() => () => clearTimeout(timer.current), []);

  const chegarala = (n) => Math.min(1000, Math.max(0, Math.round(Number(n) || 0)));

  const saqla = (n) => {
    clearTimeout(timer.current);
    const son = chegarala(n);
    setQiymat(String(son));
    onSave(son);
  };

  const qadam = (delta) => saqla((Number(qiymat) || 0) + delta);

  const yozish = (val) => {
    setQiymat(val);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => saqla(val), 500);
  };

  return (
    <div className="sklad-ctrl">
      {MINUS.map((d) => (
        <button key={d} type="button" onClick={() => qadam(d)}>
          {d}
        </button>
      ))}
      <input
        className="sklad-input"
        value={qiymat}
        onChange={(e) => yozish(e.target.value.replace(/[^\d]/g, ''))}
        onBlur={() => saqla(qiymat)}
        onKeyDown={(e) => {
          if (e.key === 'Enter') {
            e.preventDefault();
            saqla(qiymat);
          }
        }}
        inputMode="numeric"
        aria-label={`${product.nom} sklad soni`}
      />
      {PLUS.map((d) => (
        <button key={d} type="button" onClick={() => qadam(d)}>
          +{d}
        </button>
      ))}
    </div>
  );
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

  const saqla = async (product, sklad) => {
    try {
      const saved = await adminApi.patch(`/api/admin/products/${product.id}`, { sklad });
      setProducts((old) => old.map((p) => (String(p.id) === String(saved.id) ? saved : p)));
      setXabar(`${product.nom}: skladda ${sklad} ta ✓`);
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
            <table className="adm-table sklad-table">
              <thead>
                <tr>
                  <th>Mahsulot nomi</th>
                  <th>Holat</th>
                  <th>Sklad (0 – 1000)</th>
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
                      <td>
                        <span className={`tag ${h.cls}`}>{h.nom}</span>
                        {tugagan && <div className="sklad-out">Savatga qo‘shish o‘chirilgan</div>}
                      </td>
                      <td>
                        <SkladControl product={p} onSave={(son) => saqla(p, son)} />
                      </td>
                    </tr>
                  );
                })}
                {list.length === 0 && (
                  <tr>
                    <td colSpan={3}>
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
