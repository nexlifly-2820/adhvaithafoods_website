'use client';
// Offers & coupons: every active coupon from Admin → Offers. "Use code" saves it for the cart/checkout.
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Tag, Copy, Check, Sparkles, Ticket } from 'lucide-react';
import ShopShell, { ui } from '@/components/shop/ShopShell';
import { useShop, api, rupees, bundleFields } from '@/components/shop/shopStore';

const COUPON_KEY = 'aj_web_coupon';
const font = '"Inter", system-ui, sans-serif';

export default function OffersPage() {
  const router = useRouter();
  const { cart, hydrated, token } = useShop();
  const [offers, setOffers] = useState(null);
  const [err, setErr] = useState('');
  const [copied, setCopied] = useState('');
  const [saved, setSaved] = useState('');

  useEffect(() => {
    if (!hydrated) return;
    try { setSaved(sessionStorage.getItem(COUPON_KEY) || ''); } catch {}
    api('checkout/coupons', { method: 'POST', body: { items: cart.map((x) => ({ ...x, ...bundleFields(x) })) } }).then(({ ok, data }) => {
      if (!ok) { setErr(data?.error || 'Could not load offers.'); setOffers([]); return; }
      setOffers((data.offers || []).filter((o) => !o.endDate || new Date(o.endDate).getTime() > Date.now() - 86400000));
    });
  }, [hydrated, token]); // eslint-disable-line react-hooks/exhaustive-deps

  const copy = async (code) => {
    try { await navigator.clipboard.writeText(code); } catch {}
    setCopied(code);
    setTimeout(() => setCopied(''), 1600);
  };
  const use = (code) => {
    try { sessionStorage.setItem(COUPON_KEY, code); } catch {}
    setSaved(code);
    router.push(cart.length ? '/cart' : '/products#shop');
  };
  const value = (o) => (o.type === 'percent' || o.type === 'percentage' ? `${o.value}% OFF` : o.type === 'free_delivery' || o.type === 'freeship' ? 'FREE DELIVERY' : `${rupees(o.value)} OFF`);

  return (
    <ShopShell max={1000}>
      <section className="of-hero">
        <div>
          <div className="of-eyebrow"><Sparkles size={14} /> Offers & coupons</div>
          <h1 className="of-title">Little treats from Amma’s kitchen</h1>
          <p className="of-sub">Pick a code and it’s applied automatically at checkout. One coupon per order.</p>
        </div>
        <div className="of-badge" aria-hidden>%</div>
      </section>

      {err && <p style={ui.error}>{err}</p>}
      {offers === null ? (
        <div className="of-grid">{[0, 1, 2].map((i) => <div key={i} className="of-sk" />)}</div>
      ) : !offers.length ? (
        <div style={{ ...ui.card, textAlign: 'center', padding: '3rem 1.5rem' }}>
          <div style={{ display: 'flex', justifyContent: 'center', color: '#C4603A' }}><Ticket size={44} aria-hidden="true" /></div>
          <h2 style={ui.h2}>No offers right now</h2>
          <p style={ui.muted}>New coupons come up for festivals and special days — check back soon.</p>
          <Link href="/combo-box" style={{ ...ui.btn, textDecoration: 'none', display: 'inline-block', marginTop: '1rem' }}>Save with Amma’s Combo Box</Link>
        </div>
      ) : (
        <div className="of-grid">
          {offers.map((o) => (
            <article key={o.code} className={`of-card${saved === o.code ? ' on' : ''}`}>
              <div className="of-left">
                <Tag size={18} />
                <span>{value(o)}</span>
              </div>
              <div className="of-body">
                <h2>{o.title || value(o)}</h2>
                {o.sub && <p>{o.sub}</p>}
                <ul>
                  {o.minOrder > 0 && <li>On orders above {rupees(o.minOrder)}</li>}
                  {o.firstOrderOnly && <li>First order only</li>}
                  {o.endDate && <li>Valid till {new Date(o.endDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</li>}
                </ul>
                {cart.length > 0 && !o.ok && o.reason && <p className="of-why">{o.reason}</p>}
                <div className="of-actions">
                  <button type="button" className="of-code" onClick={() => copy(o.code)} aria-label={`Copy code ${o.code}`}>
                    {o.code} {copied === o.code ? <Check size={15} /> : <Copy size={15} />}
                  </button>
                  <button type="button" className="of-use" onClick={() => use(o.code)}>{saved === o.code ? '✓ Selected' : 'Use code'}</button>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      <style>{`
        .of-hero{display:flex;align-items:center;justify-content:space-between;gap:1rem;padding:clamp(1.4rem,4vw,2.4rem);border-radius:28px;background:linear-gradient(120deg,#FFE7B8,#F6C66A 55%,#E8A820);margin-bottom:1.6rem;overflow:hidden;position:relative}
        .of-eyebrow{display:inline-flex;align-items:center;gap:6px;font:800 .74rem ${font};letter-spacing:.14em;text-transform:uppercase;color:var(--rich-brown);background:rgba(255,255,255,.55);padding:.35rem .7rem;border-radius:999px}
        .of-title{font-family:'Playfair Display',serif;font-weight:900;color:var(--rich-brown);font-size:clamp(1.8rem,4.4vw,2.8rem);line-height:1.08;margin:.7rem 0 .4rem;max-width:560px}
        .of-sub{font:500 .95rem ${font};color:#5a3a12}
        .of-badge{width:120px;height:120px;border-radius:50%;background:var(--terracotta);color:#fff;font:900 3.4rem 'Playfair Display',serif;display:flex;align-items:center;justify-content:center;transform:rotate(-12deg);box-shadow:0 18px 40px -18px rgba(163,78,46,.9);flex-shrink:0}
        .of-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(300px,1fr));gap:16px}
        .of-card{display:flex;border-radius:20px;background:#fff;border:1px solid rgba(139,94,60,.14);overflow:hidden;transition:transform .18s,box-shadow .2s}
        .of-card:hover{transform:translateY(-2px);box-shadow:0 18px 38px -24px rgba(61,31,10,.5)}
        .of-card.on{border-color:var(--forest-green);box-shadow:0 0 0 3px rgba(45,90,39,.15)}
        .of-left{width:84px;flex-shrink:0;background:var(--terracotta);color:#fff;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:8px;position:relative;padding:1rem .4rem;text-align:center}
        .of-left span{font:900 .92rem ${font};writing-mode:vertical-rl;transform:rotate(180deg);letter-spacing:.06em}
        .of-left:after{content:'';position:absolute;right:-8px;top:0;bottom:0;width:16px;background:radial-gradient(circle at 8px 10px,#fff 6px,transparent 6.5px) 0 0/16px 20px repeat-y}
        .of-body{flex:1;padding:1.1rem 1.2rem 1.1rem 1.4rem;display:flex;flex-direction:column;gap:6px;min-width:0}
        .of-body h2{font-family:'Playfair Display',serif;font-weight:900;font-size:1.2rem;color:var(--rich-brown)}
        .of-body p{font:500 .86rem ${font};color:#5a4636}
        .of-body ul{list-style:none;padding:0;margin:0;display:flex;flex-wrap:wrap;gap:6px}
        .of-body li{font:700 .72rem ${font};color:var(--aged-wood);background:#FBF1DC;border-radius:999px;padding:.25rem .6rem}
        .of-why{color:#8A5A00 !important;font-weight:700 !important;font-size:.8rem !important}
        .of-actions{display:flex;gap:8px;margin-top:auto;padding-top:.6rem;flex-wrap:wrap}
        .of-code{display:inline-flex;align-items:center;gap:8px;border:1.8px dashed var(--terracotta);background:#FFF6EF;color:var(--terracotta);font:900 .9rem ${font};letter-spacing:.12em;border-radius:12px;padding:.55rem .8rem;cursor:pointer}
        .of-use{flex:1;min-width:110px;border:none;border-radius:12px;background:var(--rich-brown);color:#fff;font:800 .85rem ${font};cursor:pointer;padding:.6rem .9rem}
        .of-sk{height:170px;border-radius:20px;background:linear-gradient(90deg,#efe3c8 25%,#f7eedb 50%,#efe3c8 75%);background-size:200% 100%;animation:ofsk 1.2s infinite}
        @keyframes ofsk{to{background-position:-200% 0}}
        @media (max-width:560px){.of-badge{display:none}}
      `}</style>
    </ShopShell>
  );
}
