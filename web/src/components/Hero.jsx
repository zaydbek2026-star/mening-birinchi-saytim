import { Fragment } from 'react';
import { Link } from 'react-router-dom';
import { ChevronRightIcon, ClockIcon } from './Icons.jsx';

/** Banner matnidagi "30%" kabi foizni yashil badge ichida ko'rsatadi. */
function sarlavhaQismlari(matn) {
  return String(matn || '')
    .split(/(\d+\s?%)/)
    .map((qism, i) =>
      /\d/.test(qism) && qism.includes('%') ? (
        <span className="hero-pct" key={i}>
          {qism}
        </span>
      ) : (
        <Fragment key={i}>{qism}</Fragment>
      ),
    );
}

export default function Hero({ banner, products = [] }) {
  const rasmlar = products.filter((p) => p.rasm).slice(0, 3);
  return (
    <section className="hero">
      <div className="hero-copy">
        <span className="hero-tag">
          <ClockIcon size={14} /> 30 daqiqada eshigingda
        </span>
        <h1>{sarlavhaQismlari(banner?.sarlavha || 'Chegirma 30% gacha')}</h1>
        <p>{banner?.matn || 'Choy, kofe va bakaleya mahsulotlariga'}</p>
        <Link to="/chegirmalar" className="hero-cta">
          {banner?.tugma || 'Xarid qilish'} <ChevronRightIcon size={16} />
        </Link>
      </div>
      <div className="hero-art" aria-hidden="true">
        {rasmlar.map((p) => (
          <img key={p.id} src={p.rasm} alt="" loading="lazy" />
        ))}
      </div>
    </section>
  );
}
