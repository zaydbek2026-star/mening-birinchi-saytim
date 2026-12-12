import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useStore } from '../store/StoreContext.jsx';
import { api } from '../lib/api.js';
import { faqatRaqam } from '../lib/format.js';
import { ArrowLeftIcon, CartIcon, CheckIcon } from '../components/Icons.jsx';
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
  const [tgChat, setTgChat] = useState('');
  const [yuborilmoqda, setYuborilmoqda] = useState(false);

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

  const yuborish = async (e) => {
    e.preventDefault();
    if (!ism.trim()) return xabar('Ismingizni kiriting', true);
    if (tel.replace(/\D/g, '').length < 9) return xabar('Telefon raqamini to’g’ri kiriting', true);
    if (!manzil.trim()) return xabar('Manzilni kiriting', true);

    setYuborilmoqda(true);
    try {
      const order = await api.post('/api/orders', {
        ism: ism.trim(),
        telefon: tel,
        manzil: manzil.trim(),
        tolov,
        telegram_chat_id: tgChat.trim(),
        items: savat.map((i) => ({ id: i.id, qty: i.qty })),
      });
      telefonSaqla(tel);
      manzilQoshish(manzil.trim());
      savatTozalash();
      navigate(`/buyurtmalar?yangi=${encodeURIComponent(order.raqam)}`);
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
          <span>Telefon raqam</span>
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
          <span>To’lov turi</span>
        </span>
        <div className="pay">
          <label className={tolov === 'naqd' ? 'on' : ''}>
            <input
              type="radio"
              name="tolov"
              checked={tolov === 'naqd'}
              onChange={() => setTolov('naqd')}
            />
            Naqd
          </label>
          <label className={tolov === 'karta' ? 'on' : ''}>
            <input
              type="radio"
              name="tolov"
              checked={tolov === 'karta'}
              onChange={() => setTolov('karta')}
            />
            Karta
          </label>
        </div>
        <p className="hint mt8">
          Onlayn to’lov hozircha ulanmagan — to’lov kuryerga topshiriladi.
        </p>

        <div className="summary" style={{ boxShadow: 'none', padding: '14px 0 0' }}>
          <div className="summary-row">
            <span>Mahsulotlar ({savatSoni} ta)</span>
            <b>{faqatRaqam(savatSumma)} so’m</b>
          </div>
          <div className="summary-row">
            <span>Yetkazib berish</span>
            <span className="free">0 so’m</span>
          </div>
          <div className="summary-total">
            <span>Jami</span>
            <b>{faqatRaqam(savatSumma)} so’m</b>
          </div>
        </div>

        <button
          type="submit"
          className="btn btn-primary btn-block btn-lg mt14"
          disabled={yuborilmoqda}
        >
          <CheckIcon size={19} />
          {yuborilmoqda ? 'Yuborilmoqda…' : 'Buyurtmani tasdiqlash'}
        </button>
      </form>

      <div style={{ height: 60 }} />
    </div>
  );
}
