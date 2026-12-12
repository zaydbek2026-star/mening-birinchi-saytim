import { useMemo } from 'react';
import { useApi } from '../lib/useApi.js';
import { useStore } from '../store/StoreContext.jsx';
import ProductGrid from '../components/ProductGrid.jsx';
import Empty from '../components/Empty.jsx';
import { HeartIcon } from '../components/Icons.jsx';

export default function Favorites() {
  const { sevimli } = useStore();
  const { data, loading } = useApi('/api/products');

  const list = useMemo(
    () => (data || []).filter((p) => sevimli.some((id) => String(id) === String(p.id))),
    [data, sevimli],
  );

  return (
    <div className="page">
      <div className="page-top">
        <div>
          <h1 className="page-title">Sevimlilar</h1>
          <p className="page-sub">{list.length} ta mahsulot</p>
        </div>
      </div>

      {loading ? (
        <ProductGrid skeleton={4} />
      ) : list.length ? (
        <ProductGrid products={list} />
      ) : (
        <Empty
          icon={<HeartIcon size={32} />}
          title="Sevimlilar bo’sh"
          text="Mahsulot kartasidagi yurakni bosing — shu yerda saqlanadi."
          action="Katalogga"
          to="/katalog"
        />
      )}
    </div>
  );
}
