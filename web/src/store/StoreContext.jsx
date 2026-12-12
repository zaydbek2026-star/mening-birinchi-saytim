import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';

const KEY_SAVAT = 'tezbozor_savat';
const KEY_SEVIMLI = 'tezbozor_sevimli';
const KEY_TELEFON = 'tezbozor_telefon';
const KEY_MANZIL = 'tezbozor_manzillar';

function oqish(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

const StoreCtx = createContext(null);

export function StoreProvider({ children }) {
  const [savat, setSavat] = useState(() => oqish(KEY_SAVAT, []));
  const [sevimli, setSevimli] = useState(() => oqish(KEY_SEVIMLI, []));
  const [telefon, setTelefon] = useState(() => localStorage.getItem(KEY_TELEFON) || '');
  const [manzillar, setManzillar] = useState(() => oqish(KEY_MANZIL, []));
  const [xabarMatni, setXabarMatni] = useState(null);
  const timer = useRef(null);

  useEffect(() => localStorage.setItem(KEY_SAVAT, JSON.stringify(savat)), [savat]);
  useEffect(() => localStorage.setItem(KEY_SEVIMLI, JSON.stringify(sevimli)), [sevimli]);
  useEffect(() => localStorage.setItem(KEY_MANZIL, JSON.stringify(manzillar)), [manzillar]);
  useEffect(() => {
    if (telefon) localStorage.setItem(KEY_TELEFON, telefon);
  }, [telefon]);
  useEffect(() => () => clearTimeout(timer.current), []);

  const xabar = useCallback((matn, xato = false) => {
    setXabarMatni({ matn, xato });
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setXabarMatni(null), 2200);
  }, []);

  const uchish = useCallback((imgEl, rasm) => {
    const target = document.getElementById('cart-target');
    if (!target || !imgEl || !rasm || !imgEl.animate) return;
    const a = imgEl.getBoundingClientRect();
    const b = target.getBoundingClientRect();
    const ghost = document.createElement('img');
    ghost.src = rasm;
    ghost.className = 'fly-ghost';
    ghost.style.left = `${a.left}px`;
    ghost.style.top = `${a.top}px`;
    ghost.style.width = `${a.width}px`;
    ghost.style.height = `${a.height}px`;
    document.body.appendChild(ghost);
    const anim = ghost.animate(
      [
        { transform: 'translate(0,0) scale(1)', opacity: 1 },
        {
          transform: `translate(${b.left + b.width / 2 - (a.left + a.width / 2)}px, ${
            b.top + b.height / 2 - (a.top + a.height / 2)
          }px) scale(0.16)`,
          opacity: 0.15,
        },
      ],
      { duration: 640, easing: 'cubic-bezier(.4,0,.2,1)' },
    );
    anim.onfinish = () => ghost.remove();
  }, []);

  const qoshish = useCallback(
    (product, qty = 1, imgEl) => {
      if (!product || product.bor_yoqligi === false) return;
      if (Number.isFinite(Number(product.sklad)) && Number(product.sklad) <= 0) return;
      setSavat((old) => {
        const bor = old.find((i) => String(i.id) === String(product.id));
        if (bor) {
          return old.map((i) =>
            String(i.id) === String(product.id) ? { ...i, qty: Math.min(99, i.qty + qty) } : i,
          );
        }
        return [
          ...old,
          { id: product.id, nom: product.nom, rasm: product.rasm, narx: product.narx, qty },
        ];
      });
      if (navigator.vibrate) navigator.vibrate(12);
      if (imgEl) uchish(imgEl, product.rasm);
      xabar('Savatga qo‘shildi');
    },
    [uchish, xabar],
  );

  const miqdor = useCallback((id, qty) => {
    setSavat((old) =>
      qty <= 0
        ? old.filter((i) => String(i.id) !== String(id))
        : old.map((i) => (String(i.id) === String(id) ? { ...i, qty: Math.min(99, qty) } : i)),
    );
  }, []);

  const ochirish = useCallback((id) => {
    setSavat((old) => old.filter((i) => String(i.id) !== String(id)));
  }, []);

  const savatTozalash = useCallback(() => setSavat([]), []);

  const sevimliAlmashtirish = useCallback(
    (id) => {
      setSevimli((old) => {
        const bor = old.some((x) => String(x) === String(id));
        if (bor) {
          xabar('Sevimlilardan olib tashlandi');
          return old.filter((x) => String(x) !== String(id));
        }
        xabar('Sevimlilarga qo‘shildi');
        return [...old, id];
      });
    },
    [xabar],
  );

  const sevimlimi = useCallback(
    (id) => sevimli.some((x) => String(x) === String(id)),
    [sevimli],
  );

  const telefonSaqla = useCallback((qiymat) => setTelefon(qiymat), []);

  const manzilQoshish = useCallback((matn) => {
    const tozalangan = String(matn || '').trim();
    if (!tozalangan) return;
    setManzillar((old) => (old.includes(tozalangan) ? old : [...old, tozalangan]));
  }, []);

  const manzilOchirish = useCallback((matn) => {
    setManzillar((old) => old.filter((m) => m !== matn));
  }, []);

  const savatSoni = savat.reduce((sum, i) => sum + i.qty, 0);
  const savatSumma = savat.reduce((sum, i) => sum + i.narx * i.qty, 0);

  const value = useMemo(
    () => ({
      savat,
      savatSoni,
      savatSumma,
      sevimli,
      telefon,
      manzillar,
      qoshish,
      miqdor,
      ochirish,
      savatTozalash,
      sevimliAlmashtirish,
      sevimlimi,
      telefonSaqla,
      manzilQoshish,
      manzilOchirish,
      xabar,
    }),
    [
      savat,
      savatSoni,
      savatSumma,
      sevimli,
      telefon,
      manzillar,
      qoshish,
      miqdor,
      ochirish,
      savatTozalash,
      sevimliAlmashtirish,
      sevimlimi,
      telefonSaqla,
      manzilQoshish,
      manzilOchirish,
      xabar,
    ],
  );

  return (
    <StoreCtx.Provider value={value}>
      {children}
      {xabarMatni && (
        <div className={`toast ${xabarMatni.xato ? 'err' : ''}`} role="status">
          {xabarMatni.matn}
        </div>
      )}
    </StoreCtx.Provider>
  );
}

export function useStore() {
  const ctx = useContext(StoreCtx);
  if (!ctx) throw new Error('useStore StoreProvider ichida ishlatilishi kerak');
  return ctx;
}
