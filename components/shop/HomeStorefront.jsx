'use client';
// Homepage top: quick-commerce card sections (store tiles · most loved · offers · favourites · top deals).
// Everything comes from the admin: products/prices (Admin → Products), Best sellers list (Admin → App),
// combo & pairing (Admin → Bundles), coupons (Admin → Coupons).
import { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { api, useShop, loadCatalog, findShopProduct, rupees, bundleFields } from './shopStore';
import { useWebProducts, useBundles, photoFor, slugify, FALLBACK_IMG } from './shopKit';
import BudgetCards from './BudgetCards';
import DealCards from './DealCards';

const okVar = (v) => v && v.inStock !== false && Number(v.price) > 0;
const firstVar = (p) => (p?.variants || []).find(okVar);
const href = (p) => `/products/${slugify(p.name)}`;
const short = (s, n = 46) => { const t = String(s || '').split(/[.!?]/)[0].trim(); return t.length > n ? t.slice(0, n).replace(/\s+\S*$/, '') : t; };
let favCache = null;

const STORES = [
  { label: 'Pickles Store', href: '/products?category=Prepared%20Foods#shop', img: '/images/bowls/pickle_bellam_avakaya.png', bg: '#F8D9C4' },
  { label: 'Podis Store', href: '/products?category=Salts,%20spices,%20soups#shop', img: '/images/bowls/sp_kura_karam_podi.png', bg: '#F6CFC0' },
  { label: 'Snacks Store', href: '/products?category=Ready-to-eat%20savouries#shop', img: '/images/bowls/snack_khara_mixture.png', bg: '#F7E2B0' },
  { label: 'Sweets Store', href: '/products?category=Indian%20Sweets%20%26%20Snacks#shop', img: '/images/bowls/sweet_sunnunda_laddu.png', bg: '#F3E3C8' },
  { label: 'Groceries Store', href: '/products?category=Groceries#shop', img: '/images/cutouts/ragi-flour.png', bg: '#E4EDD3' },
  { label: 'Combo Box', href: '/combo-box', img: '/images/bowls/pickle_gongura.png', bg: '#D9E8D2' },
  { label: 'Art of Pairing', href: '/pairing', img: '/images/bowls/pickle_usirikaya.png', bg: '#E9D7F0' },
  { label: 'Offers', href: '/offers', img: '/images/bowls/sweet_dryfruit_laddu.png', bg: '#FBE7A6' },
  { label: 'Recipes', href: '/recipes', img: '/images/bowls/sp_idli_karam_podi.png', bg: '#F4D2D2' },
];
const LOVED_TONES = [['#C4603A', '#fff', '#5A1A12'], ['#1F3D1B', '#fff', '#1F3D1B'], ['#E8A820', '#2A120A', '#7A2E17'], ['#5A1A12', '#fff', '#5A1A12'], ['#2D5A27', '#fff', '#2D5A27'], ['#A34E2E', '#fff', '#7A2E17']];
const DEAL_TONES = [['#EEF4EA', '#1F3D1B', '#2A120A'], ['#C4603A', '#fff', '#fff'], ['#F7EBD6', '#5A1A12', '#2A120A'], ['#5A1A12', '#fff', '#fff'], ['#FBE7A6', '#5A1A12', '#2A120A'], ['#F3E6D2', '#2A120A', '#2A120A']];

function Img({ src, alt = '' }) {
  return <img src={src || FALLBACK_IMG} alt={alt} loading="lazy" onError={(e) => { e.currentTarget.src = FALLBACK_IMG; }} />;
}

function Rail({ children, className, pager, auto = 0 }) {
  const ref = useRef(null);
  const [pg, setPg] = useState([1, 1]);
  useEffect(() => {
    const el = ref.current; if (!el) return;
    const on = () => { const n = Math.max(1, Math.ceil(el.scrollWidth / el.clientWidth - 0.05)); setPg([Math.min(n, Math.round(el.scrollLeft / el.clientWidth) + 1), n]); };
    on(); el.addEventListener('scroll', on, { passive: true }); window.addEventListener('resize', on);
    return () => { el.removeEventListener('scroll', on); window.removeEventListener('resize', on); };
  }, [children]);
  const move = (d) => ref.current?.scrollBy({ left: d * ref.current.clientWidth, behavior: 'smooth' });
  // auto-slide: next page every `auto` ms, back to the start at the end; pauses while the customer hovers or touches it
  const hold = useRef(false);
  useEffect(() => {
    const el = ref.current; if (!auto || !el) return;
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
    const stop = () => { hold.current = true; }, go = () => { hold.current = false; };
    el.addEventListener('mouseenter', stop); el.addEventListener('mouseleave', go);
    el.addEventListener('touchstart', stop, { passive: true }); el.addEventListener('touchend', () => setTimeout(go, 4000), { passive: true });
    const t = setInterval(() => {
      if (hold.current || document.hidden) return;
      const step = el.firstElementChild ? el.firstElementChild.getBoundingClientRect().width + parseFloat(getComputedStyle(el).columnGap || 0) : el.clientWidth;
      const atEnd = el.scrollLeft + el.clientWidth >= el.scrollWidth - 8;
      el.scrollTo({ left: atEnd ? 0 : el.scrollLeft + step, behavior: 'smooth' });
    }, auto);
    return () => { clearInterval(t); el.removeEventListener('mouseenter', stop); el.removeEventListener('mouseleave', go); el.removeEventListener('touchstart', stop); };
  }, [auto]);
  return (
    <div className="hs-railw">
      {pg[1] > 1 && <button type="button" className="hs-arr l" onClick={() => move(-1)} aria-label="Previous"><ChevronLeft size={20} /></button>}
      <div ref={ref} className={className}>{children}</div>
      {pg[1] > 1 && <button type="button" className="hs-arr r" onClick={() => move(1)} aria-label="Next"><ChevronRight size={20} /></button>}
      {pager && pg[1] > 1 && <div className="hs-pager"><i /><b>{pg[0]}/{pg[1]}</b><i /></div>}
    </div>
  );
}

export default function HomeStorefront() {
  const { catalog, cart, hydrated } = useShop();
  const web = useWebProducts();
  const { data: bundles } = useBundles();
  const [fav, setFav] = useState(favCache);
  const [coupon, setCoupon] = useState(null);

  useEffect(() => { loadCatalog(); }, []);
  useEffect(() => {
    if (favCache) return;
    api('shop/app-sections').then(({ ok, data }) => { favCache = ok && Array.isArray(data?.bestSellers) ? data.bestSellers : []; setFav(favCache); });
  }, []);
  useEffect(() => {
    if (!hydrated) return;
    api('checkout/coupons', { method: 'POST', body: { items: cart.map((x) => ({ ...x, ...bundleFields(x) })) } }).then(({ ok, data }) => {
      const list = ok ? (data?.offers || []).filter((o) => o?.code && (!o.endDate || new Date(o.endDate).getTime() > Date.now())) : [];
      setCoupon(list[0] || null);
    });
  }, [hydrated]); // eslint-disable-line react-hooks/exhaustive-deps

  const products = useMemo(() => (catalog?.products || []).filter((p) => !p.hidden && firstVar(p)), [catalog]);
  const photo = (p) => photoFor(web, p.name, /^https?:/.test(p.image || '') ? p.image : '');

  const loved = useMemo(() => {
    const list = (fav || []).map((x) => findShopProduct(catalog, x?.name)).filter((p) => p && firstVar(p));
    const src = list.length ? list : products;
    const seen = new Set();
    const top = src.filter((p) => (seen.has(p.name) ? false : seen.add(p.name))).slice(0, 6);
    // keep one grocery card in the row
    const g = products.find((p) => p.category === 'groceries');
    if (g && !top.some((p) => p.category === 'groceries')) return [...top.slice(0, 5), g];
    return top;
  }, [fav, catalog, products]);

  const deals = useMemo(() => products
    .map((p) => { const v = firstVar(p); return { p, v, off: v.mrp > v.price ? Math.round((1 - v.price / v.mrp) * 100) : 0 }; })
    .sort((a, b) => b.off - a.off)
    // best 14 deals + 2 groceries, so kitchen staples show here too
    .filter((d, _, all) => d.p.category !== 'groceries' || all.filter((x) => x.p.category === 'groceries').indexOf(d) < 2)
    .sort((a, b) => (a.p.category === 'groceries') - (b.p.category === 'groceries'))
    .filter((d, i, all) => d.p.category === 'groceries' || i < 14 || all.length <= 16)
    .slice(0, 16)
    .sort((a, b) => b.off - a.off), [products]);

  const favs = useMemo(() => {
    const pool = products.filter((p) => !loved.includes(p));
    const g = pool.filter((p) => p.category === 'groceries').slice(0, 2);
    const rest = pool.filter((p) => p.category !== 'groceries');
    return [...rest.slice(0, 4), ...g, ...rest.slice(4)].slice(0, 10);
  }, [products, loved]);
  const grocFrom = useMemo(() => Math.min(Infinity, ...products.filter((p) => p.category === 'groceries').map((p) => firstVar(p)?.price || Infinity)), [products]);

  const cb = bundles?.combo;
  const best = Math.max(0, ...((cb?.tiers || []).map((t) => Number(t.percent) || 0)));
  const pairPrices = (bundles?.pairing?.couples || []).flatMap((c) => (c.weights || []).map((w) => Number(w.price) || 0)).filter((n) => n > 0);
  const offers = [
    cb?.enabled !== false && { href: '/combo-box', tab: ['Ambhujakshi', 'Combo Box'], title: 'Pick, Pack, Save.', sub: best ? `Any jars in one box, up to ${best}% off.` : 'Your favourite jars, packed in one box.', cta: 'Build now', img: '/images/bowls/pickle_gongura.png', bg: '#F3E6D2', fg: '#2A120A', btn: ['#2A120A', '#fff'] },
    bundles?.pairing?.enabled !== false && pairPrices.length > 0 && { href: '/pairing', tab: ["Amma's", 'Pairing'], title: 'Made for each other.', sub: `Two jars that belong together, from ${rupees(Math.min(...pairPrices))}.`, cta: 'Shop pairs', img: '/images/bowls/sp_kura_karam_podi.png', bg: '#F6D9CF', fg: '#2A120A', btn: ['#5A1A12', '#fff'] },
    Number.isFinite(grocFrom) && { href: '/products?category=Groceries#shop', tab: ['Kitchen', 'Groceries'], title: 'Pantry essentials.', sub: `Flours, spices & rock salt from ${rupees(grocFrom)}.`, cta: 'Shop now', img: '/images/cutouts/ragi-flour.png', bg: '#E4EDD3', fg: '#2F4A1C', btn: ['#2F4A1C', '#fff'] },
    coupon && { href: '/offers', tab: ['Use code', coupon.code], title: coupon.type === 'percent' || coupon.type === 'percentage' ? `${coupon.value}% off today.` : coupon.type === 'free_delivery' || coupon.type === 'freeship' ? 'Free delivery today.' : `Flat ${rupees(coupon.value)} off.`, sub: coupon.title || (coupon.minOrder ? `On orders above ${rupees(coupon.minOrder)}.` : 'Applied at checkout.'), cta: 'View offers', img: '/images/bowls/sweet_sunnunda_laddu.png', bg: '#2D2014', fg: '#F0C25A', btn: ['#F0C25A', '#2A120A'], dark: true },
  ].filter(Boolean);

  return (
    <section className="hs" aria-label="Shop">
      <div className="hs-w">
        <Rail className="hs-stores">
          {STORES.map((s) => (
            <Link key={s.label} href={s.href} className="hs-st">
              <span className="t" style={{ background: s.bg }}><Img src={s.img} /></span>
              <b>{s.label}</b>
            </Link>
          ))}
        </Rail>

        <DealCards />

        {loved.length > 0 && (
          <>
            <h2 className="hs-h">Most loved by families</h2>
            <Rail className="hs-loved">
              {loved.map((p, i) => {
                const [bg, fg, tabc] = LOVED_TONES[i % LOVED_TONES.length];
                return (
                  <Link key={p.name} href={href(p)} className="hs-lv" style={{ background: bg, color: fg }}>
                    <span className="tab"><small>{p.categoryName || p.category}</small><b style={{ color: tabc }}>{p.name}</b></span>
                    <span className="pic"><Img src={photo(p)} alt={p.name} /></span>
                    <span className="cap">{short(p.highlight || p.description) || p.categoryName}</span>
                  </Link>
                );
              })}
            </Rail>
          </>
        )}

        <BudgetCards />

        {offers.length > 0 && (
          <>
            <h2 className="hs-h">Offers for you</h2>
            <Rail className="hs-promos">
              {offers.map((o) => (
                <Link key={o.href} href={o.href} className="hs-pr" style={{ background: o.bg, color: o.dark ? '#fff' : o.fg }}>
                  <span className="by">{o.tab[0]}<b>{o.tab[1]}</b></span>
                  <span className="tx">
                    <b className="h" style={{ color: o.fg }}>{o.title}</b>
                    <span className="s">{o.sub}</span>
                    <span className="go" style={{ background: o.btn[0], color: o.btn[1] }}>{o.cta}</span>
                  </span>
                  <Img src={o.img} />
                </Link>
              ))}
            </Rail>
          </>
        )}

        {favs.length > 0 && (
          <>
            <h2 className="hs-h">Featured favourites</h2>
            <Rail className="hs-favs">
              {favs.map((p) => {
                const v = firstVar(p);
                return (
                  <Link key={p.name} href={href(p)} className="hs-fv">
                    <span className="t"><Img src={photo(p)} alt={p.name} /></span>
                    <b>{p.name}</b>
                    <small>{rupees(v.price)}</small>
                  </Link>
                );
              })}
            </Rail>
          </>
        )}

        {deals.length > 0 && (
          <>
            <h2 className="hs-h">Top deals today</h2>
            <Rail className="hs-deals" pager auto={3500}>
              {deals.map(({ p, v, off }, i) => {
                const [bg, hc, tc] = DEAL_TONES[i % DEAL_TONES.length];
                return (
                  <Link key={p.name} href={href(p)} className="hs-tc" style={{ background: bg, color: tc }}>
                    {off > 0 ? <span className="by">{off}% off</span> : <span className="by">{p.categoryName || 'Shop'}</span>}
                    <b className="h" style={{ color: hc }}>{p.name}</b>
                    <span className="s">{short(p.highlight || p.description, 140)}</span>
                    <span className="pr"><strong>{rupees(v.price)}</strong>{v.mrp > v.price && <s>{rupees(v.mrp)}</s>}</span>
                    <span className="go">Buy now</span>
                    <span className={/\/bowls\/|\/specials\/|\.png($|\?)/i.test(photo(p)) ? 'im cut' : 'im tile'}><Img src={photo(p)} alt="" /></span>
                  </Link>
                );
              })}
            </Rail>
          </>
        )}
      </div>
      <style>{CSS}</style>
    </section>
  );
}

const CSS = `
.hs{background:var(--cream,#FDF5E6);color:#2A120A;font-family:"Inter",system-ui,sans-serif;padding:124px 0 1rem}
@media (max-width:700px){.hs{padding-top:96px}}
.hs-w{width:min(1200px,calc(100% - 32px));margin:0 auto}
.hs-h{font:800 clamp(1.15rem,2vw,1.4rem) "Inter",system-ui,sans-serif;letter-spacing:-.01em;margin:2rem 0 1rem;color:#2A120A}
.hs-railw{position:relative}
.hs-stores,.hs-loved,.hs-promos,.hs-favs,.hs-deals{display:grid;grid-auto-flow:column;overflow-x:auto;scrollbar-width:none;scroll-snap-type:x mandatory;scroll-behavior:smooth;padding:4px 2px 6px}
.hs-stores::-webkit-scrollbar,.hs-loved::-webkit-scrollbar,.hs-promos::-webkit-scrollbar,.hs-favs::-webkit-scrollbar,.hs-deals::-webkit-scrollbar{display:none}
.hs-stores>*,.hs-loved>*,.hs-promos>*,.hs-favs>*,.hs-deals>*{scroll-snap-align:start;min-width:0}
.hs-stores{grid-auto-columns:calc((100% - 7*14px)/8);gap:14px}
.hs-st{text-align:center;color:inherit;text-decoration:none}
.hs-st .t{display:grid;place-items:end center;aspect-ratio:1;border-radius:22px;overflow:hidden;transition:transform .25s}
.hs-st:hover .t{transform:translateY(-4px)}
.hs-st img{width:88%;margin-bottom:-8%;filter:drop-shadow(0 8px 8px rgba(0,0,0,.2))}
.hs-st b{display:block;margin-top:8px;font-weight:700;font-size:.88rem;line-height:1.25}
.hs-loved{grid-auto-columns:calc((100% - 3*20px)/3.3);gap:20px}
.hs-lv{position:relative;display:flex;flex-direction:column;align-items:center;aspect-ratio:3/4;border-radius:28px;overflow:hidden;text-decoration:none}
.hs-lv .tab{background:rgba(255,255,255,.93);border-radius:0 0 24px 24px;padding:14px 28px 12px;text-align:center;max-width:86%}
.hs-lv .tab small{display:block;font-weight:800;font-size:.62rem;letter-spacing:.18em;text-transform:uppercase;color:#8B6B55}
.hs-lv .tab b{display:block;font:900 1.15rem 'Playfair Display',serif;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.hs-lv .pic{flex:1;display:grid;place-items:center;width:100%}
.hs-lv .pic img{width:72%;filter:drop-shadow(0 24px 22px rgba(0,0,0,.28));transition:transform .4s}
.hs-lv:hover .pic img{transform:scale(1.06) rotate(-3deg)}
.hs-lv .cap{width:100%;padding:0 22px 26px;text-align:center;font:900 clamp(1.4rem,2.2vw,1.85rem)/1.1 'Playfair Display',serif}
.hs-promos{grid-auto-columns:calc((100% - 2*20px)/2.5);gap:20px}
.hs-pr{position:relative;display:flex;align-items:center;min-height:300px;padding:34px;border-radius:26px;overflow:hidden;text-decoration:none}
.hs-pr .by,.hs-tc .by{position:absolute;top:0;right:24px;background:#fff;border-radius:0 0 14px 14px;padding:7px 12px;font-weight:800;font-size:.62rem;letter-spacing:.12em;text-transform:uppercase;color:#8B6B55;text-align:center;z-index:2}
.hs-pr .by b{display:block;font:900 .82rem 'Playfair Display',serif;letter-spacing:0;text-transform:none;color:#2A120A}
.hs-pr .tx{position:relative;z-index:1;display:flex;flex-direction:column;max-width:58%}
.hs-pr .h{font:900 clamp(1.8rem,3vw,2.5rem)/1.03 'Playfair Display',serif;margin-bottom:10px}
.hs-pr .s{font-size:1rem;margin-bottom:22px;opacity:.85}
.hs-pr .go{align-self:flex-start;border-radius:999px;padding:13px 24px;font-weight:800;font-size:.85rem;letter-spacing:.05em;text-transform:uppercase}
.hs-pr>img{position:absolute;right:-20px;bottom:-24px;width:48%;filter:drop-shadow(0 20px 20px rgba(0,0,0,.25));transition:transform .4s}
.hs-pr:hover>img{transform:translateY(-6px) rotate(-3deg)}
.hs-favs{grid-auto-columns:132px;gap:16px}
.hs-fv{text-align:center;color:inherit;text-decoration:none}
.hs-fv .t{display:grid;place-items:center;height:132px;border-radius:24px;background:#fff;border:1px solid rgba(61,31,10,.08);box-shadow:0 6px 18px rgba(61,31,10,.06);transition:transform .2s}
.hs-fv:hover .t{transform:translateY(-3px)}
.hs-fv .t img{width:80%}
.hs-fv b{display:block;margin-top:8px;font-weight:700;font-size:.8rem;line-height:1.25;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.hs-fv small{color:#C4603A;font-weight:800}
.hs-deals{grid-auto-columns:calc((100% - 2*22px)/3);gap:22px}
.hs-tc{position:relative;display:flex;flex-direction:column;align-items:flex-start;min-height:270px;padding:28px;border-radius:24px;overflow:hidden;text-decoration:none}
.hs-tc .h{position:relative;z-index:1;font:900 clamp(1.5rem,2.4vw,2rem)/1.05 'Playfair Display',serif;max-width:62%;margin-bottom:8px}
.hs-tc .s{position:relative;z-index:1;max-width:55%;font-size:.9rem;opacity:.85;margin-bottom:10px}
.hs-tc .pr{position:relative;z-index:1;margin-bottom:14px}.hs-tc .pr strong{font-size:1.15rem;font-weight:800}.hs-tc .pr s{margin-left:6px;opacity:.6;font-size:.85rem}
.hs-tc .go{position:relative;z-index:1;margin-top:auto;background:#fff;color:#2A120A;border-radius:10px;padding:10px 16px;font-weight:800;font-size:.75rem;letter-spacing:.06em;text-transform:uppercase;box-shadow:0 4px 12px rgba(0,0,0,.12)}
.hs-tc .im{position:absolute;z-index:0}
.hs-tc .im.cut{right:-14px;bottom:-16px;width:46%}.hs-tc .im.cut img{width:100%;filter:drop-shadow(0 16px 16px rgba(0,0,0,.25))}
.hs-tc .im.tile{right:22px;bottom:22px;width:36%;aspect-ratio:1;border-radius:20px;overflow:hidden;box-shadow:0 14px 30px rgba(0,0,0,.22);transform:rotate(4deg)}.hs-tc .im.tile img{width:100%;height:100%;object-fit:cover}
.hs-tc .s{display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;overflow:hidden}
.hs-arr{position:absolute;top:50%;transform:translateY(-60%);z-index:3;width:44px;height:44px;border-radius:50%;background:#fff;border:none;box-shadow:0 6px 18px rgba(0,0,0,.15);display:grid;place-items:center;cursor:pointer;color:#2A120A}
.hs-arr.l{left:-16px}.hs-arr.r{right:-16px}
.hs-pager{display:flex;justify-content:center;align-items:center;gap:8px;margin-top:14px}
.hs-pager i{width:8px;height:8px;border-radius:50%;background:#CDBBA5}
.hs-pager b{background:#2A120A;color:#fff;border-radius:999px;padding:4px 12px;font-weight:800;font-size:.8rem}
@media (max-width:1000px){.hs-stores{grid-auto-columns:calc((100% - 5*14px)/6)}.hs-loved{grid-auto-columns:calc((100% - 2*20px)/2.4)}.hs-promos{grid-auto-columns:calc((100% - 20px)/1.6)}.hs-deals{grid-auto-columns:calc((100% - 22px)/2)}}
@media (max-width:700px){
 .hs-w{width:calc(100% - 28px)}.hs-h{margin:1.6rem 0 .8rem}
 .hs-stores{grid-auto-columns:27%;gap:12px}.hs-st b{font-size:.78rem}.hs-st .t{border-radius:18px}
 .hs-loved{grid-auto-columns:72%;gap:14px}.hs-lv .cap{font-size:1.5rem}
 .hs-promos{grid-auto-columns:88%;gap:14px}.hs-pr{min-height:240px;padding:24px}.hs-pr .h{font-size:1.85rem}.hs-pr .s{font-size:.9rem}
 .hs-favs{grid-auto-columns:104px;gap:12px}.hs-fv .t{height:104px}
 .hs-deals{grid-auto-columns:88%;gap:14px}.hs-tc .h{font-size:1.6rem}
 .hs-arr{display:none}
}
`;
