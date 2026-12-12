import { useEffect, useMemo, useState } from 'react';
import { api, adminApi } from '../../lib/api.js';
import { faqatRaqam } from '../../lib/format.js';
import { TrashIcon, PlusIcon } from '../../components/Icons.jsx';

const FOIZLAR = [10, 20, 30];

function narxHisob(eski, foiz) {
  const e = Number(eski) || 0;
  const f = Number(foiz) || 0;
  if (!e) return 0;
  return Math.max(0, Math.round((e * (100 - f)) / 100 / 100) * 100);
}

/** Begushiy qator (bosh sahifadagi skroll) mahsulotlarini boshqarish. */
export default function AdminMarquee() {
  const [marquee, setMarquee] = useState({ faol: true, items: [] });
  const [products, setProducts] = useState([]);
  const [productId, setProductId] = useState('');
  const [chegirma, setChegirma] = useState(30);
  const [eskiNarx, setEskiNarx] = useState('');
  const [yangiNarx, setYangiNarx] = useState('');
  const [tartib, setTartib] = useState('');
  const [xabar, setXabar] = useState('');
  const [busy, setBusy] = useState(false);

  const yukla = () => {
    adminApi
      .get('/api/admin/marquee')
      .then((m) => setMarquee({ faol: m.faol !== false, items: m.items || [] }))
      .catch((err) => setXabar(err.message));
    api
      .get('/api/products')
      .then((list) => setProducts(Array.isArray(list) ? list : []))
      .catch(() => {});
  };

  useEffect(yukla, []);

  const nomi = useMemo(
    () => Object.fromEntries(products.map((p) => [String(p.id), p.nom])),
    [products],
  );

  const productTanla = (id) => {
    setProductId(id);
    const p = products.find((x) => String(x.id) === String(id));
    if (p) {
      const eski = Number(p.eski_narx) || Number(p.narx) || 0;
      setEskiNarx(String(eski));
      setYangiNarx(String(narxHisob(eski, chegirma)));
    }
  };

  const foizTanla = (f) => {
    setChegirma(f);
    if (eskiNarx) setYangiNarx(String(narxHisob(eskiNarx, f)));
  };

  const qoshish = async (e) => {
    e.preventDefault();
    if (!productId) {
      setXabar('Mahsulot tanlang');
      return;
    }
    setBusy(true);
    setXabar('');
    try {
      await adminApi.post('/api/admin/marquee', {
        product_id: productId,
        chegirma,
        eski_narx: Number(eskiNarx) || undefined,
        narx: Number(yangiNarx) || undefined,
        tartib: Number(tartib) || undefined,
      });
      setXabar('Begushiy qatorga qo‘shildi ✓');
      setProductId('');
      setEskiNarx('');
      setYangiNarx('');
      setTartib('');
      yukla();
    } catch (err) {
      setXabar(err.message);
    } finally {
      setBusy(false);
    }
  };

  const yangila = async (item, patch) => {
    try {
      const saved = await adminApi.patch(`/api/admin/marquee/${item.id}`, patch);
      setMarquee((m) => ({
        ...m,
        items: m.items.map((i) => (String(i.id) === String(saved.id) ? saved : i)),
      }));
    } catch (err) {
      setXabar(err.message);
    }
  };

  const ochir = async (item) => {
    try {
      await adminApi.del(`/api/admin/marquee/${item.id}`);
      setMarquee((m) => ({ ...m, items: m.items.filter((i) => String(i.id) !== String(item.id)) }));
      setXabar('Olib tashlandi ✓');
    } catch (err) {
      setXabar(err.message);
    }
  };

  const faolAlmashtir = async () => {
    const faol = !marquee.faol;
    try {
      await adminApi.patch('/api/admin/settings', { marquee: { faol } });
      setMarquee((m) => ({ ...m, faol }));
      setXabar(faol ? 'Begushiy qator yoqildi ✓' : 'Begushiy qator o‘chirildi');
    } catch (err) {
      setXabar(err.message);
    }
  };

  const sorted = [...marquee.items].sort((a, b) => (Number(a.tartib) || 0) - (Number(b.tartib) || 0));

  return (
    <div>
      <div className="adm-card">
        <div className="between">
          <b style={{ fontSize: 15 }}>Begushiy mahsulotlar</b>
          <button
            type="button"
            className={`mini-btn ${marquee.faol ? 'green' : ''}`}
            onClick={faolAlmashtir}
          >
            {marquee.faol ? 'Yoqilgan ✓' : 'O‘chirilgan'}
          </button>
        </div>
        <p className="hint" style={{ margin: '6px 0 10px' }}>
          Bosh sahifadagi banner tagida har 3 soniyada siljiydigan chegirmali kartochkalar.
        </p>

        <form onSubmit={qoshish}>
          <label className="field">
            <span>Mahsulot</span>
            <select value={productId} onChange={(e) => productTanla(e.target.value)}>
              <option value="">Tanlang…</option>
              {products.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.nom}
                </option>
              ))}
            </select>
          </label>
          <div className="row" style={{ alignItems: 'flex-start' }}>
            <label className="field" style={{ flex: 1 }}>
              <span>Chegirma %</span>
              <select value={chegirma} onChange={(e) => foizTanla(Number(e.target.value))}>
                {FOIZLAR.map((f) => (
                  <option key={f} value={f}>
                    {f}%
                  </option>
                ))}
              </select>
            </label>
            <label className="field" style={{ flex: 1 }}>
              <span>Tartib</span>
              <input
                value={tartib}
                onChange={(e) => setTartib(e.target.value)}
                inputMode="numeric"
                placeholder={`${marquee.items.length + 1}`}
              />
            </label>
          </div>
          <div className="row" style={{ alignItems: 'flex-start' }}>
            <label className="field" style={{ flex: 1 }}>
              <span>Eski narx</span>
              <input
                value={eskiNarx}
                onChange={(e) => {
                  setEskiNarx(e.target.value);
                  setYangiNarx(String(narxHisob(e.target.value, chegirma)));
                }}
                inputMode="numeric"
                placeholder="45000"
              />
            </label>
            <label className="field" style={{ flex: 1 }}>
              <span>Yangi narx</span>
              <input
                value={yangiNarx}
                onChange={(e) => setYangiNarx(e.target.value)}
                inputMode="numeric"
                placeholder="31500"
              />
            </label>
          </div>
          <button type="submit" className="btn btn-primary btn-block" disabled={busy}>
            <PlusIcon size={18} /> {busy ? 'Qo‘shilmoqda…' : 'Begushiy qatorga qo‘shish'}
          </button>
        </form>
        {xabar && <p className="hint adm-note">{xabar}</p>}
      </div>

      <div className="adm-card">
        <b style={{ fontSize: 15 }}>Qatordagi mahsulotlar ({sorted.length} ta)</b>
        {sorted.length === 0 && <p className="hint mt8">Hozircha mahsulot qo‘shilmagan.</p>}
        {sorted.map((item) => (
          <div className="adm-row" key={item.id}>
            <div className="adm-main">
              <b>{nomi[String(item.product_id)] || `Mahsulot #${item.product_id}`}</b>
              <small>
                {item.chegirma}% · {faqatRaqam(item.narx)} so’m
                {Number(item.eski_narx) > Number(item.narx)
                  ? ` (eski ${faqatRaqam(item.eski_narx)})`
                  : ''}
              </small>
            </div>
            <div className="adm-acts">
              <button
                type="button"
                onClick={() => {
                  const yangi = window.prompt('Tartib raqami:', String(item.tartib || ''));
                  if (yangi !== null) yangila(item, { tartib: Number(yangi) || item.tartib });
                }}
              >
                #{item.tartib}
              </button>
              <button
                type="button"
                onClick={() => yangila(item, { faol: item.faol === false })}
              >
                {item.faol === false ? 'Yoqish' : 'O‘chirish'}
              </button>
              <button type="button" className="del" onClick={() => ochir(item)}>
                <TrashIcon size={13} /> Olib tashlash
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
