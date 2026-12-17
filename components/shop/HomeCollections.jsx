'use client';
// Homepage "Our beloved collections": category tabs + wide banner feature card + thumbnail row.
// Products, prices, sizes, spice level and descriptions come from Admin → Products; heading text from Admin → Website.
import { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { ChevronLeft, ChevronRight, Check } from 'lucide-react';
import { useShop, loadCatalog, addToCart, lineKey, rupees } from './shopStore';
import { useWebProducts, photoFor, cutoutFor, slugify, FALLBACK_IMG } from './shopKit';

const CATS = [
  { key: 'pickles', label: 'Pickles', kick: 'Traditional Telugu avakaya', c1: '#8E3420', c2: '#B8452A', link: '/products?category=Prepared%20Foods#shop' },
  { key: 'podis', label: 'Podis', kick: 'Stone-ground spice powders', c1: '#A06C08', c2: '#C98A12', link: '/products?category=Salts,%20spices,%20soups#shop' },
  { key: 'snacks', label: 'Savouries', kick: 'Crunchy tea-time snacks', c1: '#1F3D1B', c2: '#2D5A27', link: '/products?category=Ready-to-eat%20savouries#shop' },
  { key: 'sweets', label: 'Sweets', kick: 'Festival sweets and laddus', c1: '#3E100B', c2: '#5A1A12', link: '/products?category=Indian%20Sweets%20%26%20Snacks#shop' },
];
const HEAT = ['Not spicy · sweet', 'Mild', 'Gentle', 'Medium', 'Hot', 'Fiery'];
const okVar = (v) => v && v.inStock !== false && Number(v.price) > 0;
const AUTO = 6000;

export default function HomeCollections({ cms }) {
  const { catalog, cart } = useShop();
  const web = useWebProducts();
  useEffect(() => { loadCatalog(); }, []);

  const groups = useMemo(() => {
    const all = (catalog?.products || []).filter((p) => !p.hidden && (p.variants || []).some(okVar));
    return CATS.map((c) => ({ ...c, items: all.filter((p) => p.category === c.key) })).filter((g) => g.items.length);
  }, [catalog]);

  const [cat, setCat] = useState(0);
  const [idx, setIdx] = useState(0);
  const [size, setSize] = useState('');
  const [swap, setSwap] = useState(false);
  const [paused, setPaused] = useState(false);
  const [tick, setTick] = useState(0);
  const [added, setAdded] = useState(false);
  const bar = useRef(null);

  const g = groups[Math.min(cat, groups.length - 1)];
  const items = g?.items || [];
  const p = items[Math.min(idx, items.length - 1)];
  const vars = (p?.variants || []).filter((v) => Number(v.price) > 0);
  const v = vars.find((x) => x.label === size && okVar(x)) || vars.find(okVar);
  const photo = (x) => cutoutFor(x.name) || photoFor(web, x.name, /^https?:/.test(x.image || '') ? x.image : '');
  const others = items.filter((x) => x !== p).slice(0, 2);

  const go = (n) => {
    if (!items.length) return;
    setSwap(true);
    setTimeout(() => { setIdx(((n % items.length) + items.length) % items.length); setSize(''); setAdded(false); setSwap(false); setTick((t) => t + 1); }, 260);
  };
  const pickCat = (i) => { setCat(i); setIdx(0); setSize(''); setAdded(false); setTick((t) => t + 1); };

  // auto-advance with progress line; pauses on hover, when the tab is hidden, or for reduced-motion users
  useEffect(() => {
    if (!p || paused || items.length < 2) return;
    if (typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
    const t0 = Date.now();
    const t = setInterval(() => {
      if (document.hidden) return;
      const f = (Date.now() - t0) / AUTO;
      if (bar.current) bar.current.style.width = `${Math.min(100, f * 100)}%`;
      if (f >= 1) { clearInterval(t); go(idx + 1); }
    }, 60);
    return () => { clearInterval(t); if (bar.current) bar.current.style.width = '0%'; };
  }, [idx, cat, paused, tick, items.length]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!groups.length || !p) return null;
  const item = v && { name: p.name, weight: v.label, price: v.price, image: photo(p), category: p.categoryName || '' };
  const inCart = item && cart.find((x) => lineKey(x) === lineKey(item));
  const spice = Math.max(0, Math.min(5, Math.round(Number(p.spice) || 0)));
  const add = () => { if (!item) return; addToCart(item); setAdded(true); setTimeout(() => setAdded(false), 1600); };

  return (
    <section id="featured-products" className="hc" aria-label="Our beloved collections">
      <div className="hc-w">
        <div className="hc-head">
          <div>
            <div className="hc-kick">{cms?.eyebrow || 'In our collection'}</div>
            <h2 className="hc-title">{cms?.titlePart1 ? String(cms.titlePart1).toLowerCase().replace(/^./, (c) => c.toUpperCase()) : 'Our beloved'} <em>{cms?.titlePart2 ? String(cms.titlePart2).toLowerCase() : 'collections'}.</em></h2>
            {cms?.description && <p className="hc-desc">{cms.description}</p>}
          </div>
          <div className="hc-tabs" role="tablist" aria-label="Categories">
            {groups.map((x, i) => (
              <button key={x.key} type="button" role="tab" aria-selected={i === cat} className={i === cat ? 'on' : ''} onClick={() => pickCat(i)}>
                {x.label}<span>{x.items.length}</span>
              </button>
            ))}
          </div>
        </div>

        <div className="hc-stage" style={{ '--c1': g.c1, '--c2': g.c2 }} onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)}>
          <div className={`hc-info${swap ? ' sw' : ''}`}>
            <div className="hc-k2">{g.kick}</div>
            <h3>{p.name}</h3>
            {p.description && <p>{p.description}</p>}
            <div className="hc-heat" aria-label={`Spice: ${HEAT[spice]}`}>
              {[1, 2, 3, 4, 5].map((n) => <i key={n} className={n <= spice ? 'on' : ''} />)}<span>{HEAT[spice]}</span>
            </div>
            {vars.length > 1 && (
              <div className="hc-sizes" role="radiogroup" aria-label="Size">
                {vars.map((x) => (
                  <button key={x.label} type="button" role="radio" aria-checked={x === v} disabled={!okVar(x)} className={x === v ? 'on' : ''} onClick={() => setSize(x.label)}>{x.label}</button>
                ))}
              </div>
            )}
            <div className="hc-buy">
              {v ? (
                <>
                  <span className="hc-pr"><b>{rupees(v.price)}</b>{v.mrp > v.price && <s>{rupees(v.mrp)}</s>}{vars.length === 1 && <em>/ {v.label}</em>}</span>
                  <button type="button" className={`hc-add${added ? ' done' : ''}`} onClick={add}>{added ? <><Check size={17} /> Added</> : 'Add to bag'}</button>
                  {inCart && !added && <Link href="/cart" className="hc-incart">{inCart.qty} in bag · View</Link>}
                </>
              ) : <span className="hc-pr"><em>Sold out</em></span>}
              <Link href={`/products/${slugify(p.name)}`} className="hc-more">Details</Link>
            </div>
          </div>
          <div className="hc-vis" aria-hidden>
            {others[0] && <img className="b1" src={photo(others[0])} alt="" onError={(e) => { e.currentTarget.style.display = 'none'; }} />}
            {others[1] && <img className="b2" src={photo(others[1])} alt="" onError={(e) => { e.currentTarget.style.display = 'none'; }} />}
            <img className={`main${swap ? ' sw' : ''}`} src={photo(p)} alt="" onError={(e) => { e.currentTarget.src = FALLBACK_IMG; }} />
          </div>
          <div className="hc-ctl">
            <span className="hc-cnt"><b>{String(Math.min(idx, items.length - 1) + 1).padStart(2, '0')}</b>/ {String(items.length).padStart(2, '0')}</span>
            <button type="button" onClick={() => go(idx - 1)} aria-label="Previous product"><ChevronLeft size={20} /></button>
            <button type="button" onClick={() => go(idx + 1)} aria-label="Next product"><ChevronRight size={20} /></button>
          </div>
          <div className="hc-prog"><i ref={bar} /></div>
        </div>

        <div className="hc-thumbs">
          {items.map((x, i) => {
            const xv = (x.variants || []).find(okVar);
            return (
              <button key={x.name} type="button" className={`hc-th${x === p ? ' on' : ''}`} onClick={() => go(i)} aria-label={`Show ${x.name}`}>
                <span className="tp"><img src={photo(x)} alt="" loading="lazy" onError={(e) => { e.currentTarget.src = FALLBACK_IMG; }} /></span>
                <b>{x.name}</b>
                {xv && <small>{rupees(xv.price)}</small>}
              </button>
            );
          })}
          <Link href={g.link} className="hc-th all"><span><b>View all</b>{g.label} →</span></Link>
        </div>
      </div>
      <style>{CSS}</style>
    </section>
  );
}

const CSS = `
.hc{background:var(--cream,#FDF5E6);color:#2A120A;font-family:"Inter",system-ui,sans-serif;padding:clamp(3rem,6vw,5rem) 0}
.hc-w{width:min(1240px,calc(100% - 32px));margin:0 auto}
.hc-head{display:flex;justify-content:space-between;align-items:flex-end;gap:20px 28px;flex-wrap:wrap;margin-bottom:24px}
.hc-kick{font-weight:800;font-size:.75rem;letter-spacing:.26em;text-transform:uppercase;color:#C4603A}
.hc-title{margin:10px 0 0;font:900 clamp(2.3rem,5.2vw,4.4rem)/.98 'Playfair Display',serif;letter-spacing:-.01em;color:#2A120A}
.hc-title em{font-style:italic;color:#C4603A}
.hc-desc{margin:12px 0 0;max-width:520px;color:#7A5A45;font-size:1rem}
.hc-tabs{display:flex;gap:6px;background:#fff;padding:6px;border-radius:999px;box-shadow:0 8px 24px rgba(61,31,10,.08);overflow-x:auto;scrollbar-width:none;max-width:100%}
.hc-tabs::-webkit-scrollbar{display:none}
.hc-tabs button{display:flex;align-items:center;gap:8px;border:none;background:none;border-radius:999px;padding:11px 18px;font:800 .88rem "Inter",system-ui,sans-serif;color:#6B5545;cursor:pointer;white-space:nowrap;transition:background .3s,color .3s}
.hc-tabs button span{font-size:.68rem;font-weight:700;background:#F3E6D2;color:#8B6B55;border-radius:999px;padding:2px 8px}
.hc-tabs button.on{background:#2A120A;color:#fff}.hc-tabs button.on span{background:#F0C25A;color:#2A120A}
.hc-stage{position:relative;display:grid;grid-template-columns:minmax(0,1.05fr) minmax(0,.95fr);min-height:380px;border-radius:22px;overflow:hidden;color:#fff;background:linear-gradient(90deg,var(--c1) 0%,var(--c2) 55%,var(--c2) 100%);transition:background .7s ease}
.hc-info{position:relative;z-index:2;display:flex;flex-direction:column;justify-content:center;padding:44px 16px 40px clamp(24px,4.4vw,56px);transition:opacity .26s,transform .26s}
.hc-info.sw{opacity:0;transform:translateY(10px)}
.hc-k2{font-weight:800;font-size:.72rem;letter-spacing:.22em;text-transform:uppercase;color:rgba(255,255,255,.82)}
.hc-info h3{margin:10px 0;font:900 clamp(2.1rem,4.1vw,3.5rem)/1.02 'Playfair Display',serif;color:#fff}
.hc-info p{margin:0 0 16px;font-size:clamp(1rem,1.4vw,1.2rem);line-height:1.5;color:rgba(255,255,255,.92);max-width:520px}
.hc-heat{display:flex;align-items:center;gap:4px;margin-bottom:16px;font-weight:700;font-size:.8rem;color:rgba(255,255,255,.92)}
.hc-heat i{width:22px;height:5px;border-radius:5px;background:rgba(255,255,255,.25)}.hc-heat i.on{background:#fff}.hc-heat span{margin-left:8px}
.hc-sizes{display:flex;flex-wrap:wrap;gap:8px;margin-bottom:20px}
.hc-sizes button{border:1.5px solid rgba(255,255,255,.5);background:none;color:#fff;border-radius:10px;padding:7px 14px;font:800 .82rem "Inter",system-ui,sans-serif;cursor:pointer}
.hc-sizes button.on{background:#fff;color:#2A120A;border-color:#fff}.hc-sizes button:disabled{opacity:.4;text-decoration:line-through;cursor:not-allowed}
.hc-buy{display:flex;align-items:center;gap:14px 18px;flex-wrap:wrap}
.hc-pr b{font:900 2.1rem 'Playfair Display',serif}.hc-pr s{margin-left:8px;opacity:.65}.hc-pr em{font-style:normal;margin-left:6px;opacity:.85}
.hc-add{display:inline-flex;align-items:center;gap:6px;border:none;background:#fff;color:#2A120A;border-radius:10px;padding:14px 22px;font:800 1.02rem "Inter",system-ui,sans-serif;cursor:pointer;box-shadow:0 6px 18px rgba(0,0,0,.12);transition:transform .2s,background .2s}
.hc-add:hover{transform:translateY(-2px)}.hc-add.done{background:#F0C25A}
.hc-incart,.hc-more{color:#fff;font-weight:700;font-size:.85rem;text-decoration:underline;text-underline-offset:3px;opacity:.9}
.hc-vis{position:relative;overflow:hidden}
.hc-vis:before{content:"";position:absolute;inset:0;background:radial-gradient(circle at 60% 50%,rgba(255,255,255,.5),rgba(255,255,255,0) 62%)}
.hc-vis:after{content:"";position:absolute;left:0;top:0;bottom:0;width:38%;background:linear-gradient(90deg,var(--c2),rgba(0,0,0,0));z-index:3;pointer-events:none;transition:background .7s}
.hc-vis img{position:absolute;filter:drop-shadow(0 26px 24px rgba(0,0,0,.3));transition:transform .5s cubic-bezier(.2,.8,.2,1),opacity .26s}
.hc-vis .b1{width:30%;left:14%;top:20%;opacity:.95}.hc-vis .b2{width:28%;right:6%;top:14%;opacity:.95}
.hc-vis .main{width:44%;left:30%;bottom:6%;z-index:2}
.hc-vis .main.sw{opacity:0;transform:translateY(30px) scale(.92)}
.hc-stage:hover .hc-vis .main{transform:rotate(-4deg) scale(1.03)}
.hc-ctl{position:absolute;right:20px;top:18px;z-index:5;display:flex;align-items:center;gap:8px}
.hc-cnt{margin-right:6px;font-weight:800;font-size:.75rem;letter-spacing:.2em;color:#fff;opacity:.9}.hc-cnt b{font:900 1.35rem 'Playfair Display',serif;letter-spacing:0;margin-right:4px}
.hc-ctl button{width:40px;height:40px;border-radius:50%;border:none;background:rgba(255,255,255,.92);color:#2A120A;display:grid;place-items:center;cursor:pointer;box-shadow:0 4px 12px rgba(0,0,0,.12)}
.hc-ctl button:hover{background:#fff}
.hc-prog{position:absolute;left:0;right:0;bottom:0;height:3px;background:rgba(255,255,255,.2);z-index:5}.hc-prog i{display:block;height:100%;width:0;background:#fff}
.hc-thumbs{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));grid-auto-flow:row;gap:14px;margin-top:18px}
.hc-th{display:block;border:2px solid transparent;background:#fff;border-radius:20px;padding:10px 10px 12px;text-align:center;cursor:pointer;color:#2A120A;text-decoration:none;font:inherit;transition:transform .25s,border-color .25s,box-shadow .25s;min-width:0}
.hc-th:hover{transform:translateY(-4px);box-shadow:0 14px 26px rgba(61,31,10,.1)}.hc-th.on{border-color:#2A120A}
.hc-th .tp{display:grid;place-items:center;height:92px;border-radius:14px;background:#F7EDDD}
.hc-th img{max-height:84px;max-width:90%;object-fit:contain;filter:drop-shadow(0 8px 8px rgba(0,0,0,.2))}
.hc-th b{display:block;margin-top:8px;font:700 .86rem 'Playfair Display',serif;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.hc-th small{color:#C4603A;font-weight:800}
.hc-th.all{display:grid;place-items:center;background:#2A120A;color:#fff;font-weight:800;font-size:.85rem;min-height:140px}
.hc-th.all b{display:block;font:900 1.2rem 'Playfair Display',serif;margin:0 0 2px;white-space:normal}
@media (max-width:820px){
 .hc-stage{grid-template-columns:minmax(0,1fr)}
 .hc-vis{order:-1;height:250px}.hc-vis:after{display:none}
 .hc-info{padding:6px 22px 30px}
 .hc-ctl{top:14px;right:14px}
 .hc-thumbs{grid-template-columns:none;grid-auto-flow:column;grid-auto-columns:40%;overflow-x:auto;scroll-snap-type:x mandatory;scrollbar-width:none}
 .hc-thumbs::-webkit-scrollbar{display:none}.hc-th{scroll-snap-align:start}
}
@media (prefers-reduced-motion:reduce){.hc-info,.hc-vis img{transition:none}}
`;
