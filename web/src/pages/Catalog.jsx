import { Link, useParams, useSearchParams } from 'react-router-dom';
import { useApi } from '../lib/useApi.js';
import { CATEGORIES, kategoriyaNom } from '../lib/categories.js';
import ProductGrid from '../components/ProductGrid.jsx';
import Empty from '../components/Empty.jsx';
import { BoxIcon, SearchIcon } from '../components/Icons.jsx';

export default function Catalog() {
  const { slug } = useParams();
  const [params] = useSearchParams();
  const q = params.get('q') || '';
  const kategoriya = slug || params.get('kategoriya') || '';

  const soRov = new URLSearchParams();
  if (kategoriya) soRov.set('kategoriya', kategoriya);
  if (q) soRov.set('q', q);
  const { data, loading, error } = useApi(`/api/products?${soRov.toString()}`);
  const kats = useApi('/api/categories');

  const sarlavha = slug
    ? kategoriyaNom(slug)
    : q
      ? `Qidiruv: ${q}`
      : 'Katalog';
  const soni = data?.length || 0;

  const chipLink = (k) => {
    const p = new URLSearchParams();
    if (q) p.set('q', q);
    const qs = p.toString();
    return k ? `/katalog/${k}${qs ? `?${qs}` : ''}` : `/katalog${qs ? `?${qs}` : ''}`;
  };

  return (
    <div className="page">
      <div className="page-top">
        <div>
          <h1 className="page-title">{sarlavha}</h1>
          <p className="page-sub">
            {loading ? 'Yuklanmoqda…' : `${soni} ta mahsulot`}
          </p>
        </div>
      </div>

      <div className="chips mt14">
        <Link to={chipLink('')} className={`chip ${!kategoriya ? 'on' : ''}`}>
          Hammasi
        </Link>
        {CATEGORIES.map((c) => (
          <Link
            key={c.slug}
            to={chipLink(c.slug)}
            className={`chip ${kategoriya === c.slug ? 'on' : ''}`}
          >
            {c.nom}
          </Link>
        ))}
      </div>

      {error && <div className="notice mt14">{error}</div>}

      {loading ? (
        <ProductGrid skeleton={6} />
      ) : soni === 0 ? (
        q ? (
          <Empty
            icon={<SearchIcon size={32} />}
            title="Hech narsa topilmadi"
            text={`"${q}" bo’yicha mahsulot yo’q. Boshqa nom bilan qidirib ko’ring.`}
            action="Katalogga qaytish"
            to="/katalog"
          />
        ) : (
          <Empty
            icon={<BoxIcon size={34} />}
            title="Bu kategoriyada hozircha mahsulot yo’q"
            text="Tez orada to’ldiramiz. Hozircha Choy-Kofe bo’limida 102 ta mahsulot bor."
            action="Choy-Kofe"
            to="/katalog/choy-kofe"
          />
        )
      ) : (
        <ProductGrid products={data} />
      )}

      {kats.data?.length ? <div style={{ height: 8 }} /> : null}
    </div>
  );
}
