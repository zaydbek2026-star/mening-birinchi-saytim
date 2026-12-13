import { Fragment, useEffect, useState } from 'react';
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

const YOZUV = { oq: '#ffffff', qora: 'var(--ink)', yashil: 'var(--green-dark)' };
const YASHIL_FON = '#0aad0a';

/** Bosh sahifa banneri — bir nechta banner o'zi almashib turadi. */
export default function Hero({ banners = [], products = [] }) {
  const list = (banners || []).filter((b) => b && b.faol !== false);
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (list.length < 2) return undefined;
    const t = setInterval(() => setIndex((i) => (i + 1) % list.length), 5000);
    return () => clearInterval(t);
  }, [list.length]);

  if (!list.length) return null;

  const banner = list[index % list.length];
  const bannerRasm = banner.rasm || '';
  const rasmlar = bannerRasm ? [] : products.filter((p) => p.rasm).slice(0, 3);
  const link = banner.link || '/chegirmalar';
  const fon = String(banner.fon_rang || '#0AAD0A');
  const yashilFon = fon.toLowerCase() === YASHIL_FON;
  const ink = YOZUV[banner.yozuv_rang] || '#ffffff';
  const oqYozuv = banner.yozuv_rang === 'oq';

  return (
    <section
      className="hero"
      style={yashilFon ? undefined : { background: fon, color: ink, boxShadow: 'var(--shadow-card)' }}
    >
      <span className="hero-ad">Reklama</span>
      <Link to={link} className="hero-copy" style={{ display: 'block' }} aria-label={banner.sarlavha || 'Banner'}>
        <span
          className="hero-tag"
          style={
            oqYozuv
              ? undefined
              : {
                  background: 'rgba(10, 173, 10, 0.1)',
                  borderColor: 'var(--green-line)',
                  color: ink,
                }
          }
        >
          <ClockIcon size={14} /> 30 daqiqada eshigingda
        </span>
        {banner.chegirma && <span className="hero-discount">{banner.chegirma}</span>}
        <h1 style={oqYozuv ? undefined : { color: ink }}>
          {sarlavhaQismlari(banner.sarlavha || 'Chegirma 30% gacha')}
        </h1>
        <p style={oqYozuv ? undefined : { color: ink, opacity: 0.75 }}>
          {banner.matn || 'Choy, kofe va bakaleya mahsulotlariga'}
        </p>
        <span
          className="hero-cta"
          style={yashilFon ? undefined : { background: 'var(--green)', color: '#fff' }}
        >
          {banner.tugma || 'Xarid qilish'} <ChevronRightIcon size={16} />
        </span>
      </Link>
      <div className="hero-art" aria-hidden="true">
        {bannerRasm ? (
          <img className="hero-ad-img" src={bannerRasm} alt="" />
        ) : (
          rasmlar.map((p) => <img key={p.id} src={p.rasm} alt="" loading="lazy" />)
        )}
      </div>
      {list.length > 1 && (
        <div className="hero-dots">
          {list.map((b, i) => (
            <button
              key={b.id ?? i}
              type="button"
              className={i === index % list.length ? 'on' : ''}
              onClick={() => setIndex(i)}
              aria-label={`Banner ${i + 1}`}
            />
          ))}
        </div>
      )}
    </section>
  );
}
