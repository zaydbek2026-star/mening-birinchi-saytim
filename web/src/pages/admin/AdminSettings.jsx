import { useEffect, useState } from 'react';
import { adminApi } from '../../lib/api.js';

export default function AdminSettings() {
  const [banner, setBanner] = useState({ sarlavha: '', matn: '', tugma: '' });
  const [telegram, setTelegram] = useState({
    token: '',
    chatId: '',
    username: '',
    token_belirlangan: false,
  });
  const [whatsapp, setWhatsapp] = useState('');
  const [xabar, setXabar] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    adminApi
      .get('/api/admin/settings')
      .then((s) => {
        setBanner(s.banner || {});
        setTelegram(s.telegram || { token: '', chatId: '', username: '' });
        setWhatsapp(s.whatsapp || '');
      })
      .catch(() => {});
  }, []);

  const saqla = async (e) => {
    e.preventDefault();
    setBusy(true);
    setXabar('');
    try {
      await adminApi.patch('/api/admin/settings', {
        banner,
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

  const ulangan = Boolean(telegram.chatId) && (telegram.token_belirlangan || Boolean(telegram.token));

  return (
    <form onSubmit={saqla}>
      <div className="adm-card">
        <b style={{ fontSize: 15 }}>Bosh sahifa banneri</b>
        <div className="mt8">
          <label className="field">
            <span>Sarlavha</span>
            <input
              value={banner.sarlavha || ''}
              onChange={(e) => setBanner({ ...banner, sarlavha: e.target.value })}
              placeholder="Chegirma 30% gacha"
            />
          </label>
          <label className="field">
            <span>Qo’shimcha matn</span>
            <input
              value={banner.matn || ''}
              onChange={(e) => setBanner({ ...banner, matn: e.target.value })}
              placeholder="Choy, kofe va bakaleya mahsulotlariga"
            />
          </label>
          <label className="field">
            <span>Tugma matni</span>
            <input
              value={banner.tugma || ''}
              onChange={(e) => setBanner({ ...banner, tugma: e.target.value })}
              placeholder="Xarid qilish"
            />
          </label>
        </div>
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
