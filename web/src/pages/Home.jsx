import { Link } from 'react-router-dom';
import { useApi } from '../lib/useApi.js';
import Hero from '../components/Hero.jsx';
import HomeSearch from '../components/HomeSearch.jsx';
import CategoryStrip from '../components/CategoryStrip.jsx';
import ProductGrid from '../components/ProductGrid.jsx';
import Marquee from '../components/Marquee.jsx';
import {
  ChevronRightIcon,
  ClockIcon,
  TruckIcon,
  CheckIcon,
} from '../components/Icons.jsx';

export default function Home() {
  const kats = useApi('/api/categories');
  const mashhur = useApi('/api/products?mashhur=1');
  const bannerlar = useApi('/api/banners');

  const mashhurList = (mashhur.data || []).slice(0, 8);

  return (
    <div className="page">
      <HomeSearch />
      <Hero banners={bannerlar.data || []} products={mashhur.data || []} />

      <Marquee />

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
