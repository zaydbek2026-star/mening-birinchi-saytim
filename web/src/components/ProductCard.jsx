import { Link, useNavigate } from 'react-router-dom';
import { useStore } from '../store/StoreContext.jsx';
import { PlusIcon, HeartIcon } from './Icons.jsx';
import { chegirmaFoiz, faqatRaqam } from '../lib/format.js';

export default function ProductCard({ product }) {
  const { qoshish, sevimlimi, sevimliAlmashtirish } = useStore();
  const navigate = useNavigate();
  const sklad = Number(product.sklad);
  const skladBor = Number.isFinite(sklad);
  const tugagan = product.bor_yoqligi === false || (skladBor && sklad <= 0);
  const kamQoldi = !tugagan && skladBor && sklad <= 10;
  const foiz = chegirmaFoiz(product.narx, product.eski_narx);
  const sevimli = sevimlimi(product.id);

  const qoshishga = (e) => {
    e.preventDefault();
    e.stopPropagation();
    const img = e.currentTarget.closest('.pcard')?.querySelector('.pcard-media img');
    qoshish(product, 1, img);
  };

  return (
    <article className="pcard">
      <Link to={`/mahsulot/${product.id}`} className="pcard-media" aria-label={product.nom}>
        {foiz > 0 && <span className="pcard-badge">-{foiz}%</span>}
        {product.rasm ? (
          <img src={product.rasm} alt={product.nom} loading="lazy" />
        ) : (
          <span className="no-img">Rasm yo‘q</span>
        )}
      </Link>

      <button
        type="button"
        className={`pcard-fav ${sevimli ? 'on' : ''}`}
        onClick={(e) => {
          e.preventDefault();
          sevimliAlmashtirish(product.id);
        }}
        aria-label={sevimli ? 'Sevimlilardan olish' : 'Sevimlilarga qo‘shish'}
      >
        <HeartIcon size={16} filled={sevimli} />
      </button>

      {tugagan && <div className="pcard-out">Tugadi</div>}

      <Link to={`/mahsulot/${product.id}`} className="pcard-name">
        {product.nom}
      </Link>

      {skladBor && !tugagan && (
        <span className={`pcard-stock ${kamQoldi ? 'low' : 'ok'}`}>
          {kamQoldi ? `Faqat ${sklad} ta qoldi` : 'Skladda bor'}
        </span>
      )}

      <div className="pcard-foot">
        <div>
          <span className="price">
            {faqatRaqam(product.narx)}
            <small>so’m</small>
          </span>
          {foiz > 0 && <s className="price-old">{faqatRaqam(product.eski_narx)} so’m</s>}
        </div>
        <button
          type="button"
          className="pcard-add"
          onClick={qoshishga}
          disabled={tugagan}
          aria-label={`${product.nom} savatga qo‘shish`}
        >
          <PlusIcon size={20} />
        </button>
      </div>
    </article>
  );
}
