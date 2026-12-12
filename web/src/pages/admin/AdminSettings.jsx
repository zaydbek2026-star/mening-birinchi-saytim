import { useEffect, useState } from 'react';
import { adminApi } from '../../lib/api.js';
import { CATEGORIES } from '../../lib/categories.js';

function faylDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(new Error('Faylni o‘qib bo‘lmadi'));
    reader.readAsDataURL(file);
  });
}

export default function AdminSettings() {
  const [telegram, setTelegram] = useState({
    token: '',
    chatId: '',
    username: '',
    token_belirlangan: false,
  });
  const [whatsapp, setWhatsapp] = useState('');
  const [kategoriyaRasm, setKategoriyaRasm] = useState({});
  const [yuklanmoqda, setYuklanmoqda] = useState('');
  const [xabar, setXabar] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    adminApi
      .get('/api/admin/settings')
      .then((s) => {
        setTelegram(s.telegram || { token: '', chatId: '', username: '' });
        setWhatsapp(s.whatsapp || '');
        setKategoriyaRasm(s.category_images || {});
      })
      .catch(() => {});
  }, []);

  const saqla = async (e) => {
    e.preventDefault();
    setBusy(true);
    setXabar('');
    try {
      await adminApi.patch('/api/admin/settings', {
        whatsapp,
        telegram: { token: telegram.token, chatId: telegram.chatId, username: telegram.username },
      });
      setXabar('Saqlandi ✓');
      setTelegram((t) => ({ ...t, token: '', token_belirlangan: t.token_belirlangan || Boolean(t.token) }));
    } catch (err) {
      setXabar(err.message);
    } finally {
      setBusy(false);
    }
  };

  const testTelegram = async () => {
    setXabar('');
    try {
      await adminApi.patch('/api/admin/settings', {
        telegram: { token: telegram.token, chatId: telegram.chatId, username: telegram.username },
      });
      await adminApi.post('/api/admin/telegram-test', {});
      setXabar('Test xabar yuborildi ✓');
    } catch (err) {
      setXabar(err.message);
    }
  };

  const kategoriyaRasmTanla = async (slug, file) => {
    if (!file) return;
    if (file.size > 6 * 1024 * 1024) {
      setXabar('Rasm 6 MB dan kichik bo‘lishi kerak');
      return;
    }
    setYuklanmoqda(slug);
    setXabar('');
    try {
      const dataUrl = await faylDataUrl(file);
      const res = await adminApi.post('/api/admin/upload', { dataUrl });
      await adminApi.patch('/api/admin/settings', { category_images: { [slug]: res.rasm } });
      setKategoriyaRasm((old) => ({ ...old, [slug]: res.rasm }));
      setXabar('Kategoriya rasmi yangilandi ✓');
    } catch (err) {
      setXabar(err.message);
    } finally {
      setYuklanmoqda('');
    }
  };

  const ulangan = Boolean(telegram.chatId) && (telegram.token_belirlangan || Boolean(telegram.token));

  return (
    <form onSubmit={saqla}>
      <div className="adm-card">
        <b style={{ fontSize: 15 }}>Kategoriya rasmlari</b>
        <p className="hint" style={{ margin: '6px 0 10px' }}>
          Bosh sahifadagi 8 ta kategoriya kartochkasi uchun rasm. Yozuvsiz, oq fonda toza rasm
          yuklang.
        </p>
        {CATEGORIES.map((c) => {
          const rasm = kategoriyaRasm[c.slug] || c.rasm;
          return (
            <div className="adm-row" key={c.slug}>
              <div className="adm-name">
                <span className="adm-thumb">
                  {rasm ? <img src={rasm} alt="" loading="lazy" /> : null}
                </span>
                <b>{c.nom}</b>
              </div>
              <label className="mini-btn" style={{ cursor: 'pointer' }}>
                {yuklanmoqda === c.slug ? 'Yuklanmoqda…' : 'Rasm almashtirish'}
                <input
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  style={{ display: 'none' }}
                  onChange={(e) => {
                    kategoriyaRasmTanla(c.slug, e.target.files?.[0]);
                    e.target.value = '';
                  }}
                />
              </label>
            </div>
          );
        })}
      </div>

      <div className="adm-card">
        <b style={{ fontSize: 15 }}>Xabarnoma</b>
        <p className="hint" style={{ margin: '6px 0 10px' }}>
          Yangi buyurtma admin chat ID siga, holat o’zgarishi mijozga @tezyetkaz_qoqon_bot orqali
          yuboriladi. Token Secrets dagi TELEGRAM_BOT_TOKEN dan olinadi — bu yerga faqat uni
          almashtirmoqchi bo’lsangiz kiriting. WhatsApp raqami «Buyurtmalarim» va admin
          tugmalarida ishlatiladi.
        </p>

        <label className="field">
          <span>WhatsApp raqam</span>
          <input
            value={whatsapp}
            onChange={(e) => setWhatsapp(e.target.value)}
            placeholder="+998 90 123 45 67"
            inputMode="tel"
          />
        </label>

        <label className="field">
          <span>Telegram Bot Token</span>
          <input
            value={telegram.token || ''}
            onChange={(e) => setTelegram({ ...telegram, token: e.target.value })}
            placeholder={
              telegram.token_belirlangan
                ? 'Saqlangan — o’zgartirish uchun yangisini kiriting'
                : '123456789:AA...'
            }
          />
        </label>
        <label className="field">
          <span>Telegram Chat ID</span>
          <input
            value={telegram.chatId || ''}
            onChange={(e) => setTelegram({ ...telegram, chatId: e.target.value })}
            placeholder="123456789"
          />
        </label>
        <label className="field">
          <span>Telegram username (mijoz «Telegram ga yozish» tugmasi uchun)</span>
          <input
            value={telegram.username || ''}
            onChange={(e) => setTelegram({ ...telegram, username: e.target.value })}
            placeholder="tezbozor_admin"
          />
        </label>

        <div className="row">
          <button type="button" className="mini-btn green" onClick={testTelegram}>
            Test xabar yuborish
          </button>
          <span className="hint">{ulangan ? 'Telegram ulangan ✓' : 'Token va chat ID kiriting'}</span>
        </div>
      </div>

      {xabar && <div className="notice" style={{ marginBottom: 12 }}>{xabar}</div>}

      <button type="submit" className="btn btn-primary btn-block" disabled={busy}>
        {busy ? 'Saqlanmoqda…' : 'Sozlamalarni saqlash'}
      </button>
    </form>
  );
}
