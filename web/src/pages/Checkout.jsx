import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useStore } from '../store/StoreContext.jsx';
import { api } from '../lib/api.js';
import { faqatRaqam } from '../lib/format.js';
import { ArrowLeftIcon, CartIcon, CheckIcon, ClockIcon } from '../components/Icons.jsx';
import Empty from '../components/Empty.jsx';

export default function Checkout() {
  const navigate = useNavigate();
  const {
    savat,
    savatSoni,
    savatSumma,
    savatTozalash,
    telefon,
    manzillar,
    telefonSaqla,
    manzilQoshish,
    xabar,
  } = useStore();

  const [ism, setIsm] = useState('');
  const [tel, setTel] = useState(telefon || '+998 ');
  const [manzil, setManzil] = useState(manzillar[0] || '');
  const [tolov, setTolov] = useState('naqd');
  const [kartaId, setKartaId] = useState('');
  const [kartalar, setKartalar] = useState([]);
  const [yetkazish, setYetkazish] = useState(0);
  const [nusxa, setNusxa] = useState('');
  const [tgChat, setTgChat] = useState('');
  const [yuborilmoqda, setYuborilmoqda] = useState(false);

  useEffect(() => {
    api
      .get('/api/settings')
      .then((s) => setYetkazish(Number(s.yetkazish_narxi) || 0))
      .catch(() => {});
    api
      .get('/api/cards')
      .then((res) => setKartalar(Array.isArray(res) ? res : []))
      .catch(() => {});
  }, []);

  if (!savat.length) {
    return (
      <div className="page">
        <Empty
          icon={<CartIcon size={34} />}
          title="Savat bo’sh"
          text="Buyurtma berish uchun avval mahsulot tanlang."
          action="Katalogga"
          to="/katalog"
        />
      </div>
    );
  }

  const jami = savatSumma + yetkazish;

  const nusxala = async (karta) => {
    try {
      const res = await api.get(`/api/cards/${karta.id}/raqam`);
      await navigator.clipboard.writeText(res.raqam);
      setNusxa(String(karta.id));
      xabar('Karta raqami nusxalandi');
      setTimeout(() => setNusxa(''), 2000);
    } catch {
      xabar('Nusxalab bo’lmadi', true);
    }
  };

  const yuborish = async (e) => {
    e.preventDefault();
    if (!ism.trim()) return xabar('Ismingizni kiriting', true);
    if (!tel.replace(/\D/g, '')) return xabar('Telefon raqamingizni yozing', true);
    if (tel.replace(/\D/g, '').length < 9) {
      return xabar('Telefon raqamini to’g’ri kiriting', true);
    }
    if (!manzil.trim()) return xabar('Manzilni kiriting', true);
    if (tolov === 'karta' && !kartaId) return xabar('To’lov kartasini tanlang', true);

    setYuborilmoqda(true);
    try {
      const order = await api.post('/api/orders', {
        ism: ism.trim(),
        telefon: tel,
        manzil: manzil.trim(),
        tolov,
        karta_id: tolov === 'karta' ? Number(kartaId) : undefined,
        tolov_qildim: tolov === 'karta',
        telegram_chat_id: tgChat.trim(),
        items: savat.map((i) => ({ id: i.id, qty: i.qty })),
      });
      telefonSaqla(tel);
      manzilQoshish(manzil.trim());
      savatTozalash();
      const kartaBelgisi = tolov === 'karta' ? '&karta=1' : '';
      navigate(`/buyurtmalar?yangi=${encodeURIComponent(order.raqam)}${kartaBelgisi}`);
    } catch (err) {
      xabar(err.message, true);
    } finally {
      setYuborilmoqda(false);
    }
  };

  return (
    <div className="page">
      <div className="page-top">
        <Link to="/savat" className="back" aria-label="Savatga qaytish">
          <ArrowLeftIcon size={20} />
        </Link>
        <div>
          <h1 className="page-title">Buyurtma</h1>
          <p className="page-sub">Ma’lumotlarni to’ldiring</p>
        </div>
      </div>

      <p className="eta-line">
        <ClockIcon size={15} /> Taxminiy yetkazish: 30 daqiqa
      </p>

      <form className="form" onSubmit={yuborish}>
        <label className="field">
          <span>Ismingiz</span>
          <input
            value={ism}
            onChange={(e) => setIsm(e.target.value)}
            placeholder="Masalan: Aziz"
            autoComplete="name"
          />
        </label>

        <label className="field">
          <span>Telefon raqam (majburiy)</span>
          <input
            value={tel}
            onChange={(e) => setTel(e.target.value)}
            placeholder="+998 90 123 45 67"
            inputMode="tel"
            autoComplete="tel"
          />
        </label>

        <label className="field">
          <span>Manzil</span>
          <textarea
            value={manzil}
            onChange={(e) => setManzil(e.target.value)}
            placeholder="Tuman, ko’cha, uy, xonadon"
            autoComplete="street-address"
          />
        </label>

        <label className="field">
          <span>Telegram Chat ID (ixtiyoriy)</span>
          <input
            value={tgChat}
            onChange={(e) => setTgChat(e.target.value)}
            placeholder="Buyurtma holati haqida xabar olish uchun"
            inputMode="numeric"
          />
        </label>

        {manzillar.length > 1 && (
          <div className="chips" style={{ marginBottom: 12 }}>
            {manzillar.map((m) => (
              <button
                type="button"
                key={m}
                className={`chip ${manzil === m ? 'on' : ''}`}
                onClick={() => setManzil(m)}
              >
                {m}
              </button>
            ))}
          </div>
        )}

        <span className="field" style={{ marginBottom: 6 }}>
          <span>To’lov usuli</span>
        </span>
        <div className="pay">
          <label className={tolov === 'naqd' ? 'on' : ''}>
            <input
              type="radio"
              name="tolov"
              checked={tolov === 'naqd'}
              onChange={() => setTolov('naqd')}
            />
            Naqd pulda
          </label>
          <label className={tolov === 'karta' ? 'on' : ''}>
            <input
              type="radio"
              name="tolov"
              checked={tolov === 'karta'}
              onChange={() => setTolov('karta')}
            />
            Karta orqali
          </label>
        </div>

        {tolov === 'karta' && (
          <div className="pay-cards">
            {kartalar.length === 0 && (
              <p className="hint">Hozircha faol karta yo’q. Naqd pulda to’lovni tanlang.</p>
            )}
            {kartalar.map((k) => (
              <label
                key={k.id}
                className={`pay-card ${String(kartaId) === String(k.id) ? 'on' : ''}`}
              >
                <input
                  type="radio"
                  name="karta"
                  checked={String(kartaId) === String(k.id)}
                  onChange={() => setKartaId(String(k.id))}
                />
                <div className="pay-card-main">
                  <b>{k.bank}</b>
                  <span>{k.ega}</span>
                  <span className="pay-card-num">....{k.oxirgi4}</span>
                </div>
                <button
                  type="button"
                  className="mini-btn"
                  onClick={(e) => {
                    e.preventDefault();
                    nusxala(k);
                  }}
                >
                  {nusxa === String(k.id) ? 'Nusxalandi ✓' : 'Nusxalash'}
                </button>
              </label>
            ))}
            <p className="hint mt8">
              Karta raqamini nusxalab, bank ilovasi orqali to’lovni amalga oshiring va pastdagi
              «To’lov qildim» tugmasini bosing.
            </p>
          </div>
        )}

        <div className="summary" style={{ boxShadow: 'none', padding: '14px 0 0' }}>
          <div className="summary-row">
            <span>Mahsulotlar ({savatSoni} ta)</span>
            <b>{faqatRaqam(savatSumma)} so’m</b>
          </div>
          <div className="summary-row">
            <span>Yetkazib berish</span>
            <b>{faqatRaqam(yetkazish)} so’m</b>
          </div>
          <div className="summary-total">
            <span>Jami</span>
            <b>{faqatRaqam(jami)} so’m</b>
          </div>
        </div>

        <button
          type="submit"
          className="btn btn-primary btn-block btn-lg mt14"
          disabled={yuborilmoqda}
        >
          <CheckIcon size={19} />
          {yuborilmoqda
            ? 'Yuborilmoqda…'
            : tolov === 'karta'
              ? 'To’lov qildim'
              : 'Buyurtmani tasdiqlash'}
        </button>
      </form>

      <div style={{ height: 60 }} />
    </div>
  );
}
