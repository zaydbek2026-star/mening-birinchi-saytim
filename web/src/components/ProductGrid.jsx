import ProductCard from './ProductCard.jsx';

export default function ProductGrid({ products = [], skeleton = 0 }) {
  if (skeleton > 0) {
    return (
      <div className="grid">
        {Array.from({ length: skeleton }).map((_, i) => (
          <div key={i} className="pcard" style={{ paddingBottom: 14 }}>
            <div className="skel" style={{ height: 130, margin: '14px 0 10px' }} />
            <div className="skel" style={{ height: 12, marginBottom: 6 }} />
            <div className="skel" style={{ height: 12, width: '60%' }} />
          </div>
        ))}
      </div>
    );
  }
  return (
    <div className="grid">
      {products.map((product) => (
        <ProductCard key={product.id} product={product} />
      ))}
    </div>
  );
}
