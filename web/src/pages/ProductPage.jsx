import { useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useApi } from '../lib/useApi.js';
import { useStore } from '../store/StoreContext.jsx';
import { chegirmaFoiz, faqatRaqam } from '../lib/format.js';
import { kategoriyaNom } from '../lib/categories.js';
import {
  ArrowLeftIcon,
  CartIcon,
  HeartIcon,
  MinusIcon,
  PlusIcon,
  ClockIcon,
  TruckIcon,
  CheckIcon,
} from '../components/Icons.jsx';
import Empty from '../components/Empty.jsx';

export default function ProductPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { data: product, loading, error } = useApi(`/api/products/${id}`);
  const { qoshish, sevimlimi, sevimliAlmashtirish, savatSoni } = useStore();
  const [qty, setQty] = useState(1);
  const imgRef = useRef(null);

  if (loading) {
    return (
      <div className="page">
        <div className="skel" style={{ height: 330, marginTop: 16, borderRadius: 28 }} />
        <div className="skel" style={{ height: 140, marginTop: 16 }} />
      </div>
    );
  }

  if (error || !product) {
    return (
      <Empty
        icon={<CartIcon size={32} />}
        title="Mahsulot topilmadi"
        text="Bu mahsulot o’chirilgan yoki mavjud emas."
        action="Katalogga"
        to="/katalog"
      />
    );
  }

  const skladSon = Number(product.sklad);
  const tugagan =
    product.bor_yoqligi === false || (Number.isFinite(skladSon) && skladSon <= 0);
  const foiz = chegirmaFoiz(product.narx, product.eski_narx);
  const sevimli = sevimlimi(product.id);

  return (
    <div className="page">
      <div className="page-top">
        <button type="button" className="back" onClick={() => navigate(-1)} aria-label="Orqaga">
          <ArrowLeftIcon size={20} />
        </button>
        <div>
          <h1 className="page-title" style={{ fontSize: 18 }}>
            Mahsulot
          </h1>
          <p className="page-sub">{kategoriyaNom(product.kategoriya)}</p>
        </div>
      </div>

      <div className="pdp-hero">
        {foiz > 0 && <span className="pdp-badge">Chegirma -{foiz}%</span>}
        <button
          type="button"
          className={`pdp-fav ${sevimli ? 'on' : ''}`}
          onClick={() => sevimliAlmashtirish(product.id)}
          aria-label={sevimli ? 'Sevimlilardan olish' : 'Sevimlilarga qo’shish'}
        >
          <HeartIcon size={20} filled={sevimli} />
        </button>
        <span className="pdp-pedestal" />
        {product.rasm ? (
          <img ref={imgRef} src={product.rasm} alt={product.nom} />
        ) : (
          <span className="no-img">Rasm yo‘q</span>
        )}
      </div>

      <div className="sheet">
        <h2 className="pdp-name">{product.nom}</h2>
        <div className="pdp-meta">
          <span className="tag green">{kategoriyaNom(product.kategoriya)}</span>
          {tugagan ? (
            <span className="tag orange">Tugadi</span>
          ) : (
            <span className="tag green">Mavjud</span>
          )}
          {foiz > 0 && <span className="tag orange">-{foiz}% chegirma</span>}
        </div>

        <div className="pdp-price">
          <span className="price">
            {faqatRaqam(product.narx)}
            <small>so’m</small>
          </span>
          {foiz > 0 && <s className="price-old">{faqatRaqam(product.eski_narx)} so’m</s>}
        </div>

        <p className="pdp-desc">{product.tavsif}</p>

        <div className="pdp-meta">
          <span className="tag">
            <ClockIcon size={13} /> 30 daqiqada
          </span>
          <span className="tag">
            <TruckIcon size={13} /> Yetkazish 0 so’m
          </span>
          <span className="tag">
            <CheckIcon size={13} /> Sifat kafolati
          </span>
        </div>

        <div className="pdp-actions">
          <div className="stepper">
            <button
              type="button"
              onClick={() => setQty((q) => Math.max(1, q - 1))}
              disabled={qty <= 1}
              aria-label="Kamaytirish"
            >
              <MinusIcon size={16} />
            </button>
            <span>{qty}</span>
            <button
              type="button"
              onClick={() => setQty((q) => Math.min(99, q + 1))}
              aria-label="Ko’paytirish"
            >
              <PlusIcon size={16} />
            </button>
          </div>
          <button
            type="button"
            className="btn btn-primary"
            style={{ flex: 1 }}
            disabled={tugagan}
            onClick={() => {
              qoshish(product, qty, imgRef.current);
              navigate('/savat');
            }}
          >
            <CartIcon size={19} />
            {tugagan ? 'Tugadi' : 'Savatga qo’shish'}
          </button>
        </div>

        {savatSoni > 0 && (
          <Link to="/savat" className="btn btn-soft btn-block mt14">
            Savatda {savatSoni} ta mahsulot — ko’rish
          </Link>
        )}
      </div>
    </div>
  );
}
