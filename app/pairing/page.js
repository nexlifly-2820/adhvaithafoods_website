'use client';
// The Art of Pairing on the website: two jars Amma pairs together, sold as one couple at one price.
// Same couples and prices as the app (Admin → Content → Art of Pairing); checked again at checkout.
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Lightbulb, Minus, Plus, Heart } from 'lucide-react';
import EmojiIcon from '@/components/shop/EmojiIcon';
import ShopShell, { ui } from '@/components/shop/ShopShell';
import { useShop, addToCart, setQty, lineKey, rupees } from '@/components/shop/shopStore';
import { useBundles, useWebProducts, photoFor, FALLBACK_IMG } from '@/components/shop/shopKit';

const font = '"Inter", system-ui, sans-serif';

export default function PairingPage() {
  const { data, err } = useBundles();
  const list = useWebProducts();
  const pairing = data?.pairing;

  useEffect(() => {
    if (!pairing || typeof window === 'undefined' || !window.location.hash) return;
    const el = document.getElementById(window.location.hash.slice(1));
    if (el) setTimeout(() => el.scrollIntoView({ behavior: 'smooth', block: 'center' }), 200);
  }, [pairing]);

  if (err) return <ShopShell><p style={ui.error}>{err}</p></ShopShell>;
  if (!pairing) return <ShopShell><div className="ap-sk" /><style>{css}</style></ShopShell>;
  const s = pairing.settings || {};

  return (
    <ShopShell max={1120}>
      <section className="ap-hero">
        <div className="ap-eyebrow">{s.eyebrow || 'CURATED COMBOS'}</div>
        <h1 className="ap-title">{s.title || 'The Art of'} <em>{s.titleAccent || 'Pairing'}</em></h1>
        <p className="ap-sub">{s.subtitle || 'Flavors meant to be experienced together'}</p>
        {s.explainText && <span className="ap-chip">{s.explainText}</span>}
      </section>

      {!pairing.couples.length ? (
        <div style={{ ...ui.card, textAlign: 'center' }}>
          <h2 style={ui.h2}>New pairings are coming soon</h2>
          <Link href="/products#shop" style={{ ...ui.btn, display: 'inline-block', textDecoration: 'none', marginTop: '1rem' }}>Browse products</Link>
        </div>
      ) : (
        <div className="ap-list">
          {pairing.couples.map((c, i) => <Couple key={c.id} c={c} list={list} flip={i % 2 === 1} match={s.matchText} />)}
        </div>
      )}
      <style>{css}</style>
    </ShopShell>
  );
}

function Couple({ c, list, flip, match }) {
  const { cart } = useShop();
  const [w, setW] = useState(c.weights[0]?.label || '');
  const weight = c.weights.find((x) => x.label === w) || c.weights[0];
  const aImg = photoFor(list, c.a.name, c.a.image);
  const bImg = photoFor(list, c.b.name, c.b.image);
  const name = `${c.a.name} + ${c.b.name}`;
  const item = weight && {
    name,
    weight: weight.label,
    price: weight.price,
    category: 'Pairing',
    image: typeof window !== 'undefined' && aImg.startsWith('/') ? window.location.origin + aImg : aImg,
    note: 'PAIR:' + JSON.stringify({ id: c.id, label: weight.label, a: c.a.name, b: c.b.name }),
  };
  const inCart = item ? cart.find((x) => lineKey(x) === lineKey(item)) : null;
  const off = weight && weight.mrp > weight.price ? Math.round((1 - weight.price / weight.mrp) * 100) : 0;

  return (
    <article id={c.id} className={`ap-card${flip ? ' flip' : ''}`}>
      <div className="ap-visual">
        {c.mealName && <span className="ap-meal"><EmojiIcon e={c.mealIcon} size={12} /> {c.mealName}</span>}
        <div className="ap-jar a"><img src={aImg} alt={c.a.name} onError={(e) => { e.currentTarget.src = FALLBACK_IMG; }} /></div>
        <div className="ap-heart" aria-hidden><Heart size={20} fill="currentColor" strokeWidth={0} /></div>
        <div className="ap-jar b"><img src={bImg} alt={c.b.name} onError={(e) => { e.currentTarget.src = FALLBACK_IMG; }} /></div>
        {match && <span className="ap-match">{match}</span>}
      </div>
      <div className="ap-info">
        {c.tag && <div className="ap-tag">{c.tag}</div>}
        <h2 className="ap-name">{c.a.name} <span>&</span> {c.b.name}</h2>
        {c.lovedText && <p className="ap-loved">“{c.lovedText}”</p>}
        <div className="ap-sides">
          {[c.a, c.b].map((x) => (
            <div key={x.name}>
              <b>{x.name}</b>
              {x.bio && <small>{x.bio}</small>}
              {x.tags?.length > 0 && <div className="ap-tags">{x.tags.map((t) => <i key={t}>{t}</i>)}</div>}
            </div>
          ))}
        </div>
        {c.tip && <p className="ap-tip"><Lightbulb size={16} /> <span><b>Amma’s tip:</b> {c.tip}</span></p>}
        {c.weights.length > 1 && (
          <div className="ap-weights" role="radiogroup" aria-label="Size">
            {c.weights.map((x) => <button key={x.label} type="button" role="radio" aria-checked={x.label === weight.label} className={x.label === weight.label ? 'on' : ''} onClick={() => setW(x.label)}>{x.label}</button>)}
          </div>
        )}
        <div className="ap-buy">
          <div className="ap-price"><b>{rupees(weight.price)}</b>{weight.mrp > weight.price && <s>{rupees(weight.mrp)}</s>}{off > 0 && <em>{off}% off</em>}<small>for both jars{c.weights.length === 1 ? ` · ${weight.label}` : ''}</small></div>
          {inCart ? (
            <div className="ap-step">
              <button type="button" aria-label="Less" onClick={() => setQty(lineKey(item), inCart.qty - 1)}><Minus size={16} /></button>
              <span>{inCart.qty}</span>
              <button type="button" aria-label="More" onClick={() => setQty(lineKey(item), inCart.qty + 1)}><Plus size={16} /></button>
            </div>
          ) : (
            <button type="button" className="ap-add" onClick={() => addToCart(item)}>Add the pair</button>
          )}
        </div>
        {inCart && <Link href="/cart" className="ap-view">In your cart · View cart →</Link>}
      </div>
    </article>
  );
}

const css = `
.ap-hero{text-align:center;padding:clamp(1.6rem,4vw,2.8rem) 1rem 1rem}
.ap-eyebrow{font:800 .76rem ${font};letter-spacing:.22em;color:var(--terracotta)}
.ap-title{font-family:'Playfair Display',serif;font-weight:900;color:var(--rich-brown);font-size:clamp(2.2rem,5.4vw,3.6rem);line-height:1.04;margin:.4rem 0}
.ap-title em{color:var(--terracotta)}
.ap-sub{font:500 1.02rem ${font};color:var(--aged-wood)}
.ap-chip{display:inline-block;margin-top:.9rem;font:700 .82rem ${font};color:var(--forest-green);background:#E8F3E5;border-radius:999px;padding:.4rem .9rem}
.ap-list{display:flex;flex-direction:column;gap:clamp(1.2rem,3vw,2rem);margin-top:1.4rem}
.ap-card{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.1fr);gap:clamp(1rem,3vw,2.4rem);align-items:center;background:#fff;border-radius:30px;padding:clamp(1rem,3vw,1.8rem);border:1px solid rgba(139,94,60,.12);box-shadow:0 26px 60px -44px rgba(61,31,10,.6);scroll-margin-top:130px}
.ap-card.flip .ap-visual{order:2}
.ap-visual{position:relative;display:flex;align-items:center;justify-content:center;gap:.4rem;aspect-ratio:4/3;border-radius:24px;background:radial-gradient(circle at 50% 45%,#FFF6E4,#F1D9AA 70%,#E9C98C)}
.ap-jar{width:42%;aspect-ratio:1/1;display:flex;align-items:center;justify-content:center;transition:transform .4s cubic-bezier(.2,.9,.3,1)}
.ap-jar img{width:100%;height:100%;object-fit:contain;filter:drop-shadow(0 18px 20px rgba(61,31,10,.3))}
.ap-jar.a{transform:rotate(-6deg) translateX(8px)}.ap-jar.b{transform:rotate(6deg) translateX(-8px)}
.ap-card:hover .ap-jar.a{transform:rotate(-2deg) translateX(14px)}.ap-card:hover .ap-jar.b{transform:rotate(2deg) translateX(-14px)}
.ap-heart{position:absolute;z-index:2;width:44px;height:44px;border-radius:50%;background:#fff;color:#C2273A;display:flex;align-items:center;justify-content:center;font-size:1.2rem;box-shadow:0 8px 20px rgba(194,39,58,.25);animation:apbeat 1.8s ease-in-out infinite}
@keyframes apbeat{0%,100%{transform:scale(1)}15%{transform:scale(1.18)}30%{transform:scale(1)}}
.ap-meal{position:absolute;top:14px;left:14px;font:800 .7rem ${font};letter-spacing:.1em;background:#fff;color:var(--rich-brown);padding:.35rem .7rem;border-radius:999px}
.ap-match{position:absolute;bottom:14px;font-family:'Playfair Display',serif;font-style:italic;font-weight:700;color:var(--rich-brown);background:rgba(255,255,255,.8);padding:.3rem .9rem;border-radius:999px;font-size:.92rem}
.ap-tag{font:800 .72rem ${font};letter-spacing:.16em;color:var(--terracotta)}
.ap-name{font-family:'Playfair Display',serif;font-weight:900;color:var(--rich-brown);font-size:clamp(1.5rem,3vw,2.1rem);line-height:1.1;margin:.3rem 0}
.ap-name span{color:var(--terracotta);font-style:italic}
.ap-loved{font:italic 500 .95rem ${font};color:var(--aged-wood)}
.ap-sides{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin:1rem 0}
.ap-sides>div{padding:.8rem;border-radius:16px;background:#FFFBF2;border:1px solid rgba(139,94,60,.1);font-family:${font}}
.ap-sides b{display:block;color:var(--rich-brown);font-size:.92rem}.ap-sides small{display:block;color:var(--aged-wood);font-size:.8rem;margin-top:2px}
.ap-tags{display:flex;flex-wrap:wrap;gap:4px;margin-top:6px}.ap-tags i{font:800 .62rem ${font};font-style:normal;letter-spacing:.06em;background:#fff;border:1px solid rgba(139,94,60,.2);border-radius:999px;padding:.15rem .45rem;color:var(--aged-wood)}
.ap-tip{display:flex;gap:8px;align-items:flex-start;font:500 .88rem ${font};color:#5a4636;background:#FFF3DC;border-radius:14px;padding:.75rem .9rem}
.ap-tip svg{color:#B07A00;flex-shrink:0;margin-top:2px}
.ap-weights{display:flex;gap:8px;margin-top:1rem;flex-wrap:wrap}
.ap-weights button{padding:.5rem .9rem;border-radius:12px;border:1.6px solid rgba(61,31,10,.2);background:#fff;font:800 .85rem ${font};color:var(--rich-brown);cursor:pointer}
.ap-weights button.on{border-color:var(--terracotta);background:#FFF4EC}
.ap-buy{display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;margin-top:1rem}
.ap-price{display:flex;align-items:baseline;flex-wrap:wrap;gap:6px}
.ap-price b{font:900 1.8rem 'Playfair Display',serif;color:var(--rich-brown)}.ap-price s{font:500 .95rem ${font};color:#9a8a7a}
.ap-price em{font:800 .75rem ${font};font-style:normal;color:var(--forest-green);background:#E8F3E5;border-radius:999px;padding:.2rem .55rem}
.ap-price small{flex-basis:100%;font:600 .78rem ${font};color:var(--aged-wood)}
.ap-add{height:50px;padding:0 1.6rem;border:none;border-radius:999px;background:var(--terracotta);color:#fff;font:800 .92rem ${font};cursor:pointer;box-shadow:0 14px 28px -14px rgba(196,96,58,.9)}
.ap-step{display:inline-flex;align-items:center;height:50px;border-radius:999px;background:var(--rich-brown);color:#fff}
.ap-step button{width:46px;height:100%;border:none;background:none;color:#fff;cursor:pointer;display:flex;align-items:center;justify-content:center}
.ap-step span{min-width:24px;text-align:center;font:800 1rem ${font}}
.ap-view{display:inline-block;margin-top:.6rem;font:700 .85rem ${font};color:var(--forest-green);text-decoration:none}
.ap-sk{height:340px;border-radius:30px;background:linear-gradient(90deg,#efe3c8 25%,#f7eedb 50%,#efe3c8 75%);background-size:200% 100%;animation:apsk 1.2s infinite}
@keyframes apsk{to{background-position:-200% 0}}
@media (max-width:820px){.ap-card{grid-template-columns:1fr}.ap-card.flip .ap-visual{order:0}.ap-sides{grid-template-columns:1fr}}
@media (prefers-reduced-motion:reduce){.ap-heart{animation:none}}
`;
