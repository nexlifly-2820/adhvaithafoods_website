'use client';
// Products page: Combo Box · Art of Pairing · Offers as photo banners (quick-commerce style).
// Offer lines are live: combo discount (Admin → Bundles), lowest pairing price, today's best coupon (Admin → Coupons).
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { api, useShop, rupees, bundleFields } from './shopStore';
import { useBundles } from './shopKit';

const value = (o) => (o.type === 'percent' || o.type === 'percentage' ? `${o.value}% off` : o.type === 'free_delivery' || o.type === 'freeship' ? 'Free delivery' : `Flat ${rupees(o.value)} off`);

export default function ShopWays() {
  const { data } = useBundles();
  const { cart, hydrated } = useShop();
  const [offer, setOffer] = useState(undefined);

  useEffect(() => {
    if (!hydrated) return;
    let on = true;
    api('checkout/coupons', { method: 'POST', body: { items: cart.map((x) => ({ ...x, ...bundleFields(x) })) } }).then(({ ok, data: d }) => {
      if (!on) return;
      const list = ok ? (d?.offers || []).filter((o) => o?.code && (!o.endDate || new Date(o.endDate).getTime() > Date.now())) : [];
      setOffer(list[0] || null);
    });
    return () => { on = false; };
  }, [hydrated]); // eslint-disable-line react-hooks/exhaustive-deps

  const cb = data?.combo;
  const best = Math.max(0, ...((cb?.tiers || []).map((t) => Number(t.percent) || 0)));
  const prices = (data?.pairing?.couples || []).flatMap((c) => (c.weights || []).map((w) => Number(w.price) || 0)).filter((n) => n > 0);
  const minPair = prices.length ? Math.min(...prices) : 0;

  const cards = [
    cb?.enabled !== false && { href: '/combo-box', kick: 'Build a box', title: "Amma's Combo Box", sub: 'Any jars, one size, packed in one box.', val: best ? `Up to ${best}% off` : '', cta: 'Build your box', img: '/images/mega/cat-pickles.jpg', bg: '#1F3D1B' },
    data?.pairing?.enabled !== false && { href: '/pairing', kick: 'Perfect pairs', title: 'The Art of Pairing', sub: 'Two jars that belong together.', val: minPair ? `2 jars from ${rupees(minPair)}` : '', cta: 'See pairings', img: '/images/mega/cat-podis.jpg', bg: '#7A2E17' },
    { href: '/offers', kick: 'Save today', title: 'Offers & coupons', sub: offer?.title || 'Codes that apply at checkout.', val: offer ? value(offer) : '', cta: 'View offers', img: '/images/mega/cat-sweets.jpg', bg: '#3A0D16' },
  ].filter(Boolean);

  return (
    <div className="sw">
      {cards.map((c) => (
        <Link key={c.href} href={c.href} className="sw-a" style={{ background: c.bg }}>
          <span className="sw-tx">
            <span className="sw-k">{c.kick}</span>
            <b>{c.title}</b>
            <small>{c.sub}</small>
            {c.val && <span className="sw-v">{c.val}</span>}
            <span className="sw-cta">{c.cta}<ArrowRight size={14} /></span>
          </span>
          <img src={c.img} alt="" loading="lazy" />
        </Link>
      ))}
      <style>{`
        .sw{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:16px;margin-bottom:1.4rem}
        .sw-a{position:relative;display:flex;min-height:178px;border-radius:22px;overflow:hidden;color:#fff;text-decoration:none;isolation:isolate}
        .sw-tx{position:relative;z-index:1;display:flex;flex-direction:column;gap:5px;padding:20px 0 20px 22px;width:54%;font-family:"Inter",system-ui,sans-serif}
        .sw-k{font-size:.68rem;font-weight:700;letter-spacing:.16em;text-transform:uppercase;color:#E9C97E}
        .sw-a b{font:800 1.3rem/1.15 'Playfair Display',serif}
        .sw-a small{font-size:.8rem;line-height:1.4;color:rgba(255,255,255,.8)}
        .sw-v{margin-top:6px;font-size:1.1rem;font-weight:800;color:#F5D58A}
        .sw-cta{margin-top:auto;padding-top:10px;align-self:flex-start;display:inline-flex;align-items:center;gap:6px}
        .sw-cta{background:#fff;color:#3A0D16;font-weight:700;font-size:.8rem;border-radius:999px;padding:8px 14px}
        .sw-a img{position:absolute;right:-44px;top:50%;transform:translateY(-50%);width:176px;height:176px;object-fit:cover;border-radius:50%;border:5px solid rgba(255,255,255,.14);transition:transform .4s ease}
        .sw-a:hover img{transform:translateY(-50%) scale(1.05) rotate(-3deg)}
        .sw-a:hover .sw-cta svg{transform:translateX(3px)}
        .sw-cta svg{transition:transform .2s}
        @media (max-width:1100px) and (min-width:761px){.sw-a small{display:none}.sw-a img{width:150px;height:150px;right:-50px}}
        @media (max-width:760px){.sw{grid-template-columns:none;grid-auto-flow:column;grid-auto-columns:84%;overflow-x:auto;scroll-snap-type:x mandatory;scrollbar-width:none;padding-bottom:4px}.sw::-webkit-scrollbar{display:none}.sw-a{scroll-snap-align:start}.sw-tx{width:56%}.sw-a b{font-size:1.18rem}.sw-a img{width:150px;height:150px;right:-50px}}
      `}</style>
    </div>
  );
}
