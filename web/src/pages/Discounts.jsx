import { useApi } from '../lib/useApi.js';
import ProductGrid from '../components/ProductGrid.jsx';
import Empty from '../components/Empty.jsx';
import { PercentIcon } from '../components/Icons.jsx';

export default function Discounts() {
  const { data, loading } = useApi('/api/products?chegirma=1');

  return (
    <div className="page">
      <div className="page-top">
        <div>
          <h1 className="page-title">Chegirmalar</h1>
          <p className="page-sub">
            {loading ? 'Yuklanmoqda…' : `${data?.length || 0} ta mahsulot arzon narxda`}
          </p>
        </div>
      </div>

      {loading ? (
        <ProductGrid skeleton={6} />
      ) : data?.length ? (
        <ProductGrid products={data} />
      ) : (
        <Empty
          icon={<PercentIcon size={32} />}
          title="Hozircha chegirma yo’q"
          text="Yangi chegirmalar tez orada. Katalogdan boshqa mahsulotlarni ko’ring."
          action="Katalogga"
          to="/katalog"
        />
      )}
    </div>
  );
}
