import { useEffect, useState } from 'react';
import { adminApi } from '../../lib/api.js';

const BOSH_KARTA = { bank: 'Uzum Bank', ega: '', raqam: '', faol: true };

function guruh(raqam) {
  return String(raqam || '')
    .replace(/\D/g, '')
    .replace(/(.{4})/g, '$1 ')
    .trim();
}

/** To'lov kartalari — to'liq raqam faqat admin panelda ko'rinadi. */
export default function AdminCards() {
  const [kartalar, setKartalar] = useState([]);
  const [banklar, setBanklar] = useState([]);
  const [form, setForm] = useState(null);
  const [xabar, setXabar] = useState('');
  const [busy, setBusy] = useState(false);

  const yukla = () =>
    adminApi
      .get('/api/admin/cards')
      .then((res) => {
        setKartalar(res.kartalar || []);
        setBanklar(res.banklar || []);
      })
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
      if (form.id) await adminApi.patch(`/api/admin/cards/${form.id}`, form);
      else await adminApi.post('/api/admin/cards', form);
      setXabar('Saqlandi ✓');
      setForm(null);
      yukla();
    } catch (err) {
      setXabar(err.message);
    } finally {
      setBusy(false);
    }
  };

  const faolAlmashtir = async (karta) => {
    try {
      await adminApi.patch(`/api/admin/cards/${karta.id}`, { faol: karta.faol === false });
      yukla();
    } catch (err) {
      setXabar(err.message);
    }
  };

  const ochir = async (karta) => {
    if (!window.confirm(`${karta.bank} kartasi o‘chirilsinmi?`)) return;
    try {
      await adminApi.del(`/api/admin/cards/${karta.id}`);
      setXabar('Karta o‘chirildi');
      yukla();
    } catch (err) {
      setXabar(err.message);
    }
  };

  return (
    <div>
      <div className="adm-card">
        <div className="between">
          <b style={{ fontSize: 15 }}>To‘lov kartalari</b>
          <button
            type="button"
            className="btn btn-primary adm-btn"
            onClick={() => setForm({ ...BOSH_KARTA })}
          >
            + Karta qo‘shish
          </button>
        </div>
        <p className="hint" style={{ margin: '6px 0 10px' }}>
          Mijoz faqat faol kartalarni ko‘radi: bank nomi, karta egasi va oxirgi 4 raqam. To‘liq
          raqam faqat shu yerda ko‘rinadi.
        </p>

        {kartalar.length === 0 && <p className="hint">Hozircha karta qo‘shilmagan.</p>}

        {kartalar.map((k) => (
          <div className="adm-row" key={k.id}>
            <span className="adm-thumb" style={{ fontSize: 11, fontWeight: 900 }}>
              {k.bank.slice(0, 4)}
            </span>
            <div className="adm-main">
              <b>
                {k.bank} · {k.ega}
              </b>
              <small>{guruh(k.raqam)}</small>
            </div>
            <button
              type="button"
              className={`mini-btn ${k.faol !== false ? 'green' : 'danger'}`}
              onClick={() => faolAlmashtir(k)}
            >
              {k.faol !== false ? 'Faol ✓' : 'O‘chiq'}
            </button>
            <button type="button" className="mini-btn" onClick={() => setForm({ ...k })}>
              Tahrirlash
            </button>
            <button type="button" className="mini-btn danger" onClick={() => ochir(k)}>
              O‘chirish
            </button>
          </div>
        ))}

        {xabar && <p className="hint adm-note">{xabar}</p>}
      </div>

      {form && (
        <form className="adm-card" onSubmit={saqla}>
          <b style={{ fontSize: 15 }}>{form.id ? 'Kartani tahrirlash' : 'Yangi karta'}</b>

          <label className="field">
            <span>Bank nomi</span>
            <select
              value={form.bank}
              onChange={(e) => setForm({ ...form, bank: e.target.value })}
            >
              {(banklar.length ? banklar : ['Uzum Bank', 'Click', 'Payme', 'Humo', 'UzCard', 'Boshqa']).map(
                (b) => (
                  <option key={b} value={b}>
                    {b}
                  </option>
                ),
              )}
            </select>
          </label>
          <label className="field">
            <span>Karta egasi ismi</span>
            <input
              value={form.ega || ''}
              onChange={(e) => setForm({ ...form, ega: e.target.value })}
              placeholder="AZIZ ABDULLAYEV"
            />
          </label>
          <label className="field">
            <span>Karta raqami</span>
            <input
              value={form.raqam || ''}
              onChange={(e) => setForm({ ...form, raqam: e.target.value })}
              placeholder="8600 1234 5678 9012"
              inputMode="numeric"
            />
          </label>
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
