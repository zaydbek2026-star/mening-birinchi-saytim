import { Link } from 'react-router-dom';
import { CATEGORY_ICONS } from './Icons.jsx';
import { CATEGORIES as MAHALLIY } from '../lib/categories.js';

const ICON_BY_SLUG = Object.fromEntries(MAHALLIY.map((c) => [c.slug, c.icon]));
const RASM_BY_SLUG = Object.fromEntries(MAHALLIY.map((c) => [c.slug, c.rasm]));

/** 8 ta kategoriya — Choy-Kofe har doim birinchi, gorizontal 3D ro'yxat. */
export default function CategoryStrip({ categories = [], active = '' }) {
  const list = categories.length
    ? categories
    : MAHALLIY.map((c) => ({ ...c, soni: undefined }));

  return (
    <div className="cats">
      {list.map((cat) => {
        const Ico = CATEGORY_ICONS[cat.icon || ICON_BY_SLUG[cat.slug]] || CATEGORY_ICONS.cup;
        const rasm = cat.rasm || RASM_BY_SLUG[cat.slug];
        return (
          <Link
            key={cat.slug}
            to={`/katalog/${cat.slug}`}
            className={`cat ${active === cat.slug ? 'on' : ''}`}
          >
            <span className="cat-img">
              {rasm ? <img src={rasm} alt="" loading="lazy" /> : <Ico size={28} />}
            </span>
            <span className="cat-nom">{cat.nom}</span>
            {cat.soni !== undefined && (
              <span className="cat-soni">{cat.soni > 0 ? `${cat.soni} ta` : 'Tez orada'}</span>
            )}
          </Link>
        );
      })}
    </div>
  );
}
