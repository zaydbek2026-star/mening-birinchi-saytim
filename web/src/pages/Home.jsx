import { Link } from 'react-router-dom';
import { useApi } from '../lib/useApi.js';
import { useStore } from '../store/StoreContext.jsx';
import Hero from '../components/Hero.jsx';
import CategoryStrip from '../components/CategoryStrip.jsx';
import ProductGrid from '../components/ProductGrid.jsx';
import {
  ChevronRightIcon,
  ClockIcon,
  HeartIcon,
  PercentIcon,
  TruckIcon,
  CheckIcon,
} from '../components/Icons.jsx';

export default function Home() {
  const { sevimli } = useStore();
  const kats = useApi('/api/categories');
  const mashhur = useApi('/api/products?mashhur=1');
  const sozlama = useApi('/api/settings');

  const mashhurList = (mashhur.data || []).slice(0, 8);

  return (
    <div className="page">
      <Hero banner={sozlama.data?.banner} products={mashhur.data || []} />

      <div className="quick">
        <Link to="/chegirmalar" className="qtile sariq">
          <span className="qtile-ico">
            <PercentIcon size={20} />
          </span>
          <span>
            <b>Chegirmalar</b>
            <small>30% gacha arzon</small>
          </span>
        </Link>
        <Link to="/sevimlilar" className="qtile qizil">
          <span className="qtile-ico">
            <HeartIcon size={20} filled={sevimli.length > 0} />
          </span>
          <span>
            <b>Sevimlilar</b>
            <small>{sevimli.length ? `${sevimli.length} ta mahsulot` : 'Yurak bosilganlar'}</small>
          </span>
        </Link>
      </div>

      <div className="sec-head">
        <h2 className="sec-title">Kategoriyalar</h2>
        <Link to="/katalog" className="sec-link">
          Barchasi <ChevronRightIcon size={15} />
        </Link>
      </div>
      <CategoryStrip categories={kats.data || []} />

      <div className="sec-head">
        <h2 className="sec-title">
          Mashhur mahsulotlar <small>{mashhurList.length} ta</small>
        </h2>
        <Link to="/katalog" className="sec-link">
          Hammasi <ChevronRightIcon size={15} />
        </Link>
      </div>
      {mashhur.loading ? (
        <ProductGrid skeleton={4} />
      ) : (
        <ProductGrid products={mashhurList} />
      )}

      <div className="pdp-meta mt20">
        <span className="tag green">
          <TruckIcon size={13} /> Yetkazish 0 so’m
        </span>
        <span className="tag green">
          <ClockIcon size={13} /> 30 daqiqada
        </span>
        <span className="tag">
          <CheckIcon size={13} /> Sifat kafolati
        </span>
      </div>
    </div>
  );
}
