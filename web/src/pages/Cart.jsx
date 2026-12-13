import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useStore } from '../store/StoreContext.jsx';
import { api } from '../lib/api.js';
import { faqatRaqam } from '../lib/format.js';
import { CartIcon, ClockIcon, MinusIcon, PlusIcon, TrashIcon } from '../components/Icons.jsx';
import Empty from '../components/Empty.jsx';

export default function Cart() {
  const { savat, savatSoni, savatSumma, miqdor, ochirish, savatTozalash } = useStore();
  const [yetkazish, setYetkazish] = useState(0);

  useEffect(() => {
    api
      .get('/api/settings')
      .then((s) => setYetkazish(Number(s.yetkazish_narxi) || 0))
      .catch(() => {});
  }, []);

  if (!savat.length) {
    return (
      <div className="page">
        <div className="page-top">
          <div>
            <h1 className="page-title">Savat</h1>
            <p className="page-sub">Hozircha bo’sh</p>
          </div>
        </div>
        <Empty
          icon={<CartIcon size={34} />}
          title="Savat bo’sh"
          text="Mahsulot tanlang — 30 daqiqada eshigingizga yetkazamiz."
          action="Xaridni boshlash"
          to="/katalog"
        />
      </div>
    );
  }

  return (
    <div className="page">
      <div className="page-top">
        <div style={{ flex: 1 }}>
          <h1 className="page-title">Savat</h1>
          <p className="page-sub">{savatSoni} ta mahsulot</p>
        </div>
        <button type="button" className="mini-btn danger" onClick={savatTozalash}>
          Tozalash
        </button>
      </div>

      <p className="eta-line">
        <ClockIcon size={15} /> Taxminiy yetkazish: 30 daqiqa
      </p>

      <div className="mt14">
        {savat.map((item) => (
          <div className="crow" key={item.id}>
            <Link to={`/mahsulot/${item.id}`} className="crow-img">
              {item.rasm ? (
                <img src={item.rasm} alt={item.nom} loading="lazy" />
              ) : (
                <span className="no-img">Rasm yo‘q</span>
              )}
            </Link>
            <div className="crow-main">
              <Link to={`/mahsulot/${item.id}`} className="crow-name">
                {item.nom}
              </Link>
              <div className="crow-price">
                {faqatRaqam(item.narx * item.qty)} so’m
              </div>
            </div>
            <div className="crow-actions">
              <button
                type="button"
                className="crow-del"
                onClick={() => ochirish(item.id)}
                aria-label={`${item.nom} o’chirish`}
              >
                <TrashIcon size={16} />
              </button>
              <div className="stepper">
                <button
                  type="button"
                  onClick={() => miqdor(item.id, item.qty - 1)}
                  aria-label="Kamaytirish"
                >
                  <MinusIcon size={15} />
                </button>
                <span>{item.qty}</span>
                <button
                  type="button"
                  onClick={() => miqdor(item.id, item.qty + 1)}
                  aria-label="Ko’paytirish"
                >
                  <PlusIcon size={15} />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="summary">
        <div className="summary-row">
          <span>Mahsulotlar summasi</span>
          <b>{faqatRaqam(savatSumma)} so’m</b>
        </div>
        <div className="summary-row">
          <span>Yetkazib berish</span>
          <b>{faqatRaqam(yetkazish)} so’m</b>
        </div>
        <div className="summary-total">
          <span>Jami</span>
          <b>{faqatRaqam(savatSumma + yetkazish)} so’m</b>
        </div>
      </div>

      <Link to="/buyurtma" className="btn btn-primary btn-block btn-lg mt14">
        Buyurtma berish · {faqatRaqam(savatSumma + yetkazish)} so’m
      </Link>
    </div>
  );
}
