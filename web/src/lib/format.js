const nf = new Intl.NumberFormat('ru-RU');

export function pul(value) {
  return `${nf.format(Math.round(Number(value) || 0))} so'm`;
}

export function faqatRaqam(value) {
  return nf.format(Math.round(Number(value) || 0));
}

export function chegirmaFoiz(narx, eski) {
  const n = Number(narx) || 0;
  const e = Number(eski) || 0;
  if (!e || e <= n) return 0;
  return Math.round(((e - n) / e) * 100);
}

export function sanaVaqt(iso) {
  if (!iso) return '';
  const d = new Date(iso);
  const kun = String(d.getDate()).padStart(2, '0');
  const oy = String(d.getMonth() + 1).padStart(2, '0');
  const soat = String(d.getHours()).padStart(2, '0');
  const daqiqa = String(d.getMinutes()).padStart(2, '0');
  return `${kun}.${oy}.${d.getFullYear()} ${soat}:${daqiqa}`;
}

export function telefonTozalash(value) {
  return String(value || '').replace(/[^\d+]/g, '');
}

export function telefonKorinish(value) {
  const d = String(value || '').replace(/\D/g, '');
  if (d.length < 9) return value || '';
  const t = d.slice(-9);
  return `+998 ${t.slice(0, 2)} ${t.slice(2, 5)} ${t.slice(5, 7)} ${t.slice(7, 9)}`;
}
