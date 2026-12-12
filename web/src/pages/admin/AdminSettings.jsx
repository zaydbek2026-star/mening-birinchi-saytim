import { useEffect, useState } from 'react';
import { adminApi } from '../../lib/api.js';

export default function AdminSettings() {
  const [banner, setBanner] = useState({ sarlavha: '', matn: '', tugma: '' });
  const [telegram, setTelegram] = useState({ enabled: false, token: '', chatId: '' });
  const [whatsapp, setWhatsapp] = useState('');
  const [xabar, setXabar] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    adminApi
      .get('/api/admin/settings')
      .then((s) => {
        setBanner(s.banner || {});
        setTelegram(s.telegram || { enabled: false, token: '', chatId: '' });
        setWhatsapp(s.whatsapp || '');
      })
      .catch(() => {});
  }, []);

  const saqla = async (e) => {
    e.preventDefault();
    setBusy(true);
    setXabar('');
    try {
      await adminApi.patch('/api/admin/settings', { banner, telegram, whatsapp });
      setXabar('Saqlandi ✓');
    } catch (err) {
      setXabar(err.message);
    } finally {
      setBusy(false);
    }
  };

  const testTelegram = async () => {
    setXabar('');
    try {
      await adminApi.patch('/api/admin/settings', { telegram });
      await adminApi.post('/api/admin/telegram-test', {});
      setXabar('Test xabar yuborildi ✓');
    } catch (err) {
      setXabar(err.message);
    }
  };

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
        <b style={{ fontSize: 15 }}>Yangi buyurtma xabari</b>
        <p className="hint" style={{ margin: '6px 0 10px' }}>
          Buyurtma tushganda Telegram’ga avtomatik xabar ketadi. Token va chat ID ni
          @BotFather orqali oling. WhatsApp raqami buyurtmalar ro’yxatidagi tugmada ishlatiladi.
        </p>
        <label className="field">
          <span>Telegram bot token</span>
          <input
            value={telegram.token || ''}
            onChange={(e) => setTelegram({ ...telegram, token: e.target.value })}
            placeholder="123456789:AA..."
          />
        </label>
        <label className="field">
          <span>Telegram chat ID</span>
          <input
            value={telegram.chatId || ''}
            onChange={(e) => setTelegram({ ...telegram, chatId: e.target.value })}
            placeholder="123456789"
          />
        </label>
        <label className="pay" style={{ gridTemplateColumns: '1fr', marginBottom: 12 }}>
          <label className={telegram.enabled ? 'on' : ''}>
            <input
              type="checkbox"
              checked={Boolean(telegram.enabled)}
              onChange={(e) => setTelegram({ ...telegram, enabled: e.target.checked })}
            />
            Telegram xabarnomasi yoqilgan
          </label>
        </label>
        <label className="field">
          <span>Do’kon WhatsApp raqami</span>
          <input
            value={whatsapp}
            onChange={(e) => setWhatsapp(e.target.value)}
            placeholder="+998 90 123 45 67"
            inputMode="tel"
          />
        </label>
        <button type="button" className="mini-btn green" onClick={testTelegram}>
          Test xabar yuborish
        </button>
      </div>

      {xabar && <div className="notice" style={{ marginBottom: 12 }}>{xabar}</div>}

      <button type="submit" className="btn btn-primary btn-block" disabled={busy}>
        {busy ? 'Saqlanmoqda…' : 'Sozlamalarni saqlash'}
      </button>
    </form>
  );
}
