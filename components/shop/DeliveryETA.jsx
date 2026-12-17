'use client';
// Product page: "Get it by Fri, 19 Dec" for the customer's saved pincode (Admin → delivery settings).
import { useEffect, useState } from 'react';
import { Truck } from 'lucide-react';
import { checkPincode } from './shopKit';

const PIN_KEY = 'aj_web_pin';

export default function DeliveryETA() {
  const [pin, setPin] = useState('');
  const [res, setRes] = useState(null);
  const [edit, setEdit] = useState(false);
  const [busy, setBusy] = useState(false);
  const run = async (p) => {
    setBusy(true);
    const r = await checkPincode(p);
    setBusy(false); setRes(r);
    if (!r.error) { setEdit(false); try { localStorage.setItem(PIN_KEY, p); } catch {} }
  };
  useEffect(() => { try { const p = localStorage.getItem(PIN_KEY) || ''; if (/^[1-9]\d{5}$/.test(p)) { setPin(p); run(p); } else setEdit(true); } catch { setEdit(true); } }, []);

  const when = res && !res.error && res.deliverable
    ? (res.toDate ? new Date(res.toDate) : new Date(Date.now() + (Number(res.maxDays) || 5) * 86400000)).toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short' })
    : '';

  return (
    <div className="eta">
      <Truck size={18} />
      {edit ? (
        <form onSubmit={(e) => { e.preventDefault(); if (pin.length === 6) run(pin); }}>
          <span>Check delivery date</span>
          <div><input inputMode="numeric" maxLength={6} placeholder="Pincode" aria-label="Pincode" value={pin} onChange={(e) => { setPin(e.target.value.replace(/\D/g, '').slice(0, 6)); setRes(null); }} /><button disabled={busy || pin.length !== 6}>{busy ? '…' : 'Check'}</button></div>
          {res?.error && <small className="bad">{res.error}</small>}
        </form>
      ) : res && !res.error ? (
        <div>
          {res.deliverable ? <b>Get it by {when}</b> : <b className="bad">{res.note || 'We don’t deliver to this pincode yet'}</b>}
          <small>to {pin}{res.deliverable ? (res.cod ? ' · Cash on Delivery available' : ' · Pay online for this pincode') : ''} · <button type="button" onClick={() => setEdit(true)}>Change</button></small>
        </div>
      ) : <div><small>Checking delivery…</small></div>}
      <style>{`
        .eta{display:flex;gap:10px;align-items:flex-start;margin:.7rem 0 .2rem;padding:.7rem .85rem;border-radius:14px;background:#EEF4EA;color:#2D5A27;font-family:"Inter",system-ui,sans-serif}
        .eta>svg{flex:none;margin-top:2px}
        .eta b{display:block;font-size:.9rem}
        .eta small{display:block;font-size:.78rem;color:#4A6B44;margin-top:2px}
        .eta small button{border:none;background:none;padding:0;color:#2D5A27;font-weight:700;text-decoration:underline;cursor:pointer;font-size:inherit}
        .eta form span{display:block;font-weight:700;font-size:.88rem;margin-bottom:6px}
        .eta form div{display:flex;gap:6px}
        .eta input{width:110px;border:1px solid rgba(45,90,39,.35);border-radius:9px;padding:.4rem .6rem;font-size:.9rem;background:#fff;letter-spacing:.06em}
        .eta form button{border:none;border-radius:9px;background:#2D5A27;color:#fff;font-weight:700;padding:.4rem .8rem;cursor:pointer}
        .eta form button:disabled{opacity:.5}
        .eta .bad{color:#B3261E}
      `}</style>
    </div>
  );
}
