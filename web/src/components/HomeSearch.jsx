import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../lib/api.js';
import { faqatRaqam } from '../lib/format.js';
import { SearchIcon } from './Icons.jsx';

/** Bosh sahifa tepasidagi jonli qidiruv — barcha 8 kategoriya bo'yicha. */
export default function HomeSearch() {
  const [q, setQ] = useState('');
  const [natija, setNatija] = useState([]);
  const [qidirilmoqda, setQidirilmoqda] = useState(false);

  const matn = q.trim();

  useEffect(() => {
    if (!matn) {
      setNatija([]);
      setQidirilmoqda(false);
      return undefined;
    }
    let active = true;
    setQidirilmoqda(true);
    const t = setTimeout(() => {
      api
        .get(`/api/products?q=${encodeURIComponent(matn)}`)
        .then((res) => {
          if (active) setNatija(Array.isArray(res) ? res.slice(0, 8) : []);
        })
        .catch(() => {
          if (active) setNatija([]);
        })
        .finally(() => {
          if (active) setQidirilmoqda(false);
        });
    }, 250);
    return () => {
      active = false;
      clearTimeout(t);
    };
  }, [matn]);

  return (
    <div className="home-search">
      <div className="search">
        <SearchIcon size={20} />
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Mahsulot qidirish..."
          aria-label="Mahsulot qidirish"
        />
        {q && (
          <button type="button" onClick={() => setQ('')} aria-label="Tozalash">
            ✕
          </button>
        )}
      </div>

      {matn && (
        <div className="hs-results">
          {qidirilmoqda && <p className="hint hs-note">Qidirilmoqda…</p>}
          {!qidirilmoqda && natija.length === 0 && (
            <p className="hint hs-note">Topilmadi</p>
          )}
          {natija.map((p) => (
            <Link key={p.id} to={`/mahsulot/${p.id}`} className="hs-item">
              <span className="hs-thumb">
                {p.rasm ? <img src={p.rasm} alt="" loading="lazy" /> : null}
              </span>
              <span className="hs-name">{p.nom}</span>
              <b>{faqatRaqam(p.narx)} so’m</b>
            </Link>
          ))}
          {natija.length > 0 && (
            <Link to={`/katalog?q=${encodeURIComponent(matn)}`} className="hs-all">
              Barcha natijalar ({natija.length})
            </Link>
          )}
        </div>
      )}
    </div>
  );
}
