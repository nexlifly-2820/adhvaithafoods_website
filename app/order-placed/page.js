'use client';
// Shown right after checkout: thank-you, order number, what was ordered, where it goes and when.
import { Suspense, useEffect, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { CalendarDays, MapPin, CreditCard, Package, Gift } from 'lucide-react';
import ShopShell, { ui } from '@/components/shop/ShopShell';
import { useShop, api, rupees, imgSrc } from '@/components/shop/shopStore';
import { useShopSettings, dayLabel } from '@/components/shop/shopKit';

const font = '"Inter", system-ui, sans-serif';

function Placed() {
  const id = useSearchParams().get('id') || '';
  const { token, hydrated } = useShop();
  const settings = useShopSettings();
  const [o, setO] = useState(undefined);

  useEffect(() => {
    if (!token || !id) { if (hydrated) setO(null); return; }
    let tries = 0;
    const load = () => api('me/orders').then(({ ok, data }) => {
      const hit = ok ? (data.orders || []).find((x) => x.id === id) : null;
      if (hit || tries++ >= 2) setO(hit || null);
      else setTimeout(load, 1500); // the order can take a moment to appear
    });
    load();
  }, [token, id, hydrated]);

  const minD = settings?.minDays ?? 3;
  const maxD = settings?.maxDays ?? 5;
  const eta = minD === maxD ? dayLabel(maxD) : `${dayLabel(minD)} – ${dayLabel(maxD)}`;
  const cod = o?.paymentStatus === 'cod' || /cash/i.test(o?.paymentMethod || '');

  return (
    <div className="op-wrap">
      <div className="op-card">
        <div className="op-check" aria-hidden>
          <svg viewBox="0 0 52 52"><circle cx="26" cy="26" r="24" /><path d="M15 27l7 7 15-16" /></svg>
        </div>
        <div className="op-confetti" aria-hidden>{Array.from({ length: 14 }).map((_, i) => <i key={i} style={{ '--i': i }} />)}</div>
        <h1 className="op-title">Thank you! Your order is placed</h1>
        <p className="op-sub">Amma has your order and will start cooking soon. We’ve sent the details to your email.</p>
        {id && <div className="op-id">Order <b>#{id}</b></div>}

        <div className="op-facts">
          <div><CalendarDays size={18} /><span><small>Expected delivery</small><b>{eta}</b></span></div>
          <div><CreditCard size={18} /><span><small>Payment</small><b>{o ? (cod ? `Cash on Delivery · ${rupees(o.total)}` : `Paid · ${rupees(o.total)}`) : '—'}</b></span></div>
          {o?.address && <div className="wide"><MapPin size={18} /><span><small>Delivering to</small><b>{o.address}</b></span></div>}
          {o?.gift && <div className="wide"><Gift size={18} /><span><small>Gift note</small><b>{o.gift.message ? `“${o.gift.message}”` : 'Sent as a gift'}</b></span></div>}
        </div>

        {o === undefined && <p style={{ ...ui.muted, textAlign: 'center', marginTop: '1rem' }}>Loading your order…</p>}
        {o && o.items?.length > 0 && (
          <div className="op-items">
            {o.items.map((it, i) => (
              <div key={i} className="op-item">
                <img src={imgSrc(it.image)} alt="" onError={(e) => { e.currentTarget.src = '/images/products/mango-pickle-real.jpg'; }} />
                <span><b>{it.name}</b><small>{it.weight}{it.qty > 1 ? ` × ${it.qty}` : ''}{it.combo?.jars?.length ? ` · ${it.combo.jars.join(', ')}` : ''}</small></span>
                <em>{rupees(it.price * it.qty)}</em>
              </div>
            ))}
          </div>
        )}

        <ol className="op-steps">
          <li className="on"><Package size={16} /> Order placed</li>
          <li>Amma cooks & packs</li>
          <li>Shipped</li>
          <li>Delivered</li>
        </ol>

        <div className="op-actions">
          <Link href="/my-orders" className="op-btn op-primary">Track my order</Link>
          <Link href="/products#shop" className="op-btn op-ghost">Continue shopping</Link>
        </div>
      </div>

      <style>{`
        .op-wrap{display:flex;justify-content:center}
        .op-card{position:relative;width:100%;max-width:720px;background:#fff;border-radius:30px;padding:clamp(1.6rem,5vw,3rem);box-shadow:0 30px 70px -40px rgba(61,31,10,.55);border:1px solid rgba(139,94,60,.12);overflow:hidden;text-align:center}
        .op-check{width:86px;height:86px;margin:0 auto 1rem}
        .op-check svg{width:100%;height:100%;fill:none;stroke-width:3.2;stroke-linecap:round;stroke-linejoin:round}
        .op-check circle{stroke:var(--forest-green);fill:#E8F3E5;stroke-dasharray:160;stroke-dashoffset:160;animation:opdraw .7s ease forwards}
        .op-check path{stroke:var(--forest-green);stroke-dasharray:40;stroke-dashoffset:40;animation:opdraw .45s .55s ease forwards}
        @keyframes opdraw{to{stroke-dashoffset:0}}
        .op-confetti{position:absolute;inset:0;pointer-events:none}
        .op-confetti i{position:absolute;top:-12px;left:calc(var(--i)*7% + 3%);width:8px;height:14px;border-radius:2px;background:hsl(calc(var(--i)*37),80%,58%);animation:opfall 2.4s calc(var(--i)*.08s) ease-in forwards;opacity:0}
        @keyframes opfall{0%{opacity:1;transform:translateY(0) rotate(0)}100%{opacity:0;transform:translateY(420px) rotate(540deg)}}
        .op-title{font-family:'Playfair Display',serif;font-weight:900;color:var(--rich-brown);font-size:clamp(1.7rem,4.5vw,2.5rem);line-height:1.1}
        .op-sub{font:500 .98rem ${font};color:#5a4636;margin:.6rem auto 0;max-width:480px}
        .op-id{display:inline-block;margin-top:1rem;font:600 .9rem ${font};color:var(--aged-wood);background:#FBF1DC;border-radius:999px;padding:.45rem 1rem}
        .op-id b{color:var(--rich-brown)}
        .op-facts{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:1.6rem;text-align:left}
        .op-facts>div{display:flex;gap:10px;align-items:flex-start;padding:.9rem 1rem;border-radius:16px;background:#FFFBF2;border:1px solid rgba(139,94,60,.12)}
        .op-facts .wide{grid-column:1/-1}
        .op-facts svg{color:var(--terracotta);flex-shrink:0;margin-top:2px}
        .op-facts small{display:block;font:700 .72rem ${font};letter-spacing:.08em;text-transform:uppercase;color:var(--aged-wood)}
        .op-facts b{display:block;font:700 .92rem ${font};color:var(--rich-brown);margin-top:2px;word-break:break-word}
        .op-items{margin-top:1rem;text-align:left;border-top:1px dashed rgba(139,94,60,.25);padding-top:.8rem}
        .op-item{display:flex;align-items:center;gap:12px;padding:.5rem 0}
        .op-item img{width:48px;height:48px;object-fit:contain;border-radius:12px;background:#FBF1DC;flex-shrink:0}
        .op-item span{flex:1;min-width:0;display:flex;flex-direction:column;font-family:${font}}
        .op-item b{color:var(--rich-brown);font-size:.92rem}.op-item small{color:var(--aged-wood);font-size:.8rem}
        .op-item em{font:800 .9rem ${font};font-style:normal;color:var(--rich-brown)}
        .op-steps{list-style:none;padding:0;margin:1.6rem 0 0;display:grid;grid-template-columns:repeat(4,1fr);gap:6px;counter-reset:s}
        .op-steps li{font:700 .74rem ${font};color:var(--aged-wood);padding-top:14px;border-top:4px solid rgba(139,94,60,.15);display:flex;align-items:center;justify-content:center;gap:4px}
        .op-steps li.on{color:var(--forest-green);border-color:var(--forest-green)}
        .op-actions{display:flex;gap:10px;justify-content:center;flex-wrap:wrap;margin-top:1.8rem}
        .op-btn{min-width:190px;padding:.95rem 1.4rem;border-radius:999px;font:800 .92rem ${font};text-decoration:none;letter-spacing:.03em}
        .op-primary{background:var(--terracotta);color:#fff;box-shadow:0 14px 28px -14px rgba(196,96,58,.9)}
        .op-ghost{border:1.8px solid var(--rich-brown);color:var(--rich-brown)}
        @media (max-width:560px){.op-facts{grid-template-columns:1fr}.op-steps li{font-size:.64rem}}
        @media (prefers-reduced-motion:reduce){.op-confetti{display:none}}
      `}</style>
    </div>
  );
}

export default function OrderPlacedPage() {
  return (
    <ShopShell max={860}>
      <Suspense fallback={<p style={ui.muted}>Loading…</p>}>
        <Placed />
      </Suspense>
    </ShopShell>
  );
}
