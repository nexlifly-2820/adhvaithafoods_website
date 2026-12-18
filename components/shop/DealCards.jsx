'use client';
// Instamart-style deal cards: a row of themed cards that scrolls by itself.
// Each card = animated banner on top (a looping video if you add one, otherwise a built-in animation of the bowls)
// + 4 products with ADD / quantity + "See all".
// Products, prices and sizes come from Admin → Products. Videos go in public/videos/deals/ (see DEALS below).
import { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { ChevronRight, Plus, Minus, Zap, Gift, Truck, Wallet, Ticket } from 'lucide-react';
import { useShop, loadCatalog, addToCart, setQty, lineKey, rupees, api } from './shopStore';
import { cutoutFor, photoFor, FALLBACK_IMG, useBundles } from './shopKit';

// ---- Edit the cards here -------------------------------------------------------------------
// video: put the MP4 at public/videos/deals/<file>. If the file is missing, the animated banner is shown instead.
const DEALS = [
  { key: 'pickles', fx: 'burst', word: 'AVAKAYA', title: 'Pickle Mela', pill: 'Sun-cured in sesame oil', video: '/videos/deals/pickles.mp4', cat: 'pickles',
    // Motion-graphics scene: the bowl + flying pieces cut from one image; each piece bursts out, floats and returns.
    scene: { dir: '/images/deals/pickles/', aspect: 1.012, layers: [
      { src: 'bowl.webp', x: 0.0509, y: 0.2191, w: 0.8918, dx: 0.003, dy: -0.042, r: 0, base: true },
      { src: 'a1.webp', x: 0.0487, y: 0.0723, w: 0.3517, dx: 0.275, dy: 0.351, r: -24 },
      { src: 'a2.webp', x: 0.618, y: 0.2136, w: 0.2489, dx: -0.242, dy: 0.273, r: 30 },
      { src: 'a3.webp', x: 0.329, y: 0.1588, w: 0.1591, dx: 0.091, dy: 0.324, r: -36 },
      { src: 'a4.webp', x: 0.4567, y: 0.0832, w: 0.1483, dx: -0.031, dy: 0.404, r: 28 },
      { src: 'a5.webp', x: 0.6126, y: 0.0, w: 0.2056, dx: -0.215, dy: 0.457, r: -30 },
      { src: 'a6.webp', x: 0.1331, y: 0.2563, w: 0.1667, dx: 0.284, dy: 0.218, r: 34 },
      { src: 'specksL.webp', x: 0.0, y: 0.0197, w: 0.5216, dx: 0.239, dy: 0.074, r: 0, specks: true },
      { src: 'specksR.webp', x: 0.4968, y: 0.0, w: 0.5032, dx: -0.248, dy: 0.07, r: 0, specks: true },
    ] }, link: '/products?category=Prepared%20Foods#shop',
    theme: { card: '#FCE9E2', h1: '#B5321C', h2: '#E8613A', ink: '#FFF6EE', accent: '#B5321C' } },
  { key: 'podis', fx: 'puff', word: 'KARAM', title: 'Podi Corner', pill: 'Stone-ground fresh', video: '/videos/deals/podis.mp4', cat: 'podis', link: '/products?category=Salts,%20spices,%20soups#shop',
    theme: { card: '#FDF2D6', h1: '#B27A06', h2: '#E8A820', ink: '#3A2205', accent: '#9A6604' } },
  { key: 'snacks', fx: 'drop', word: 'CRUNCH', title: 'Tea-time Crunch', pill: 'Fried fresh every week', video: '/videos/deals/snacks.mp4', cat: 'snacks', link: '/products?category=Ready-to-eat%20savouries#shop',
    theme: { card: '#E4F1E3', h1: '#1F5A2E', h2: '#3E8A4C', ink: '#F2FFF0', accent: '#1F6A34' } },
  { key: 'sweets', fx: 'sparkle', word: 'MITHAI', title: 'Sweet Moments', pill: 'Jaggery, ghee, millets', video: '/videos/deals/sweets.mp4', cat: 'sweets', link: '/products?category=Indian%20Sweets%20%26%20Snacks#shop',
    theme: { card: '#F5E4EC', h1: '#6B1D3A', h2: '#A8345F', ink: '#FFF2F7', accent: '#8A2A4E' } },
  { key: 'bestsellers', fx: 'orbit', word: 'AMMA’S', title: 'Amma’s Favourites', pill: 'Most loved this month', video: '/videos/deals/favourites.mp4', pick: 'tag', link: '/products#shop',
    theme: { card: '#FBEBD8', h1: '#5A1A12', h2: '#8E3420', ink: '#FFF4E6', accent: '#7A2E17' } },
  { key: 'budget', fx: 'tag', word: '₹199', title: 'Under ₹199', pill: 'Small jars, big taste', video: '/videos/deals/under199.mp4', pick: 'budget', link: '/products#shop',
    theme: { card: '#E2EEF6', h1: '#18466B', h2: '#2E73A8', ink: '#F0F8FF', accent: '#1E5A88' } },
];
const ROWS = 4;
const PROMO_AT = 0; // the full-card animated poster is the first card in the row
const AUTO_MS = 3500;
// ---------------------------------------------------------------------------------------------

const okVar = (v) => v && v.inStock !== false && Number(v.price) > 0;
const cheapest = (p) => (p.variants || []).filter(okVar).sort((a, b) => a.price - b.price)[0];

function pickItems(all, d) {
  let list;
  if (d.cat) list = all.filter((p) => p.category === d.cat);
  else if (d.pick === 'tag') list = [...all.filter((p) => p.tag), ...all.filter((p) => !p.tag)];
  else if (d.pick === 'budget') list = all.filter((p) => cheapest(p).price < 200).sort((a, b) => cheapest(a).price - cheapest(b).price);
  else list = all;
  return list.slice(0, ROWS);
}

function Title({ text }) {
  // Kinetic title: each letter rises in with a stagger, holds with a moving gold shimmer, then slides out.
  let n = 0;
  return (
    <b className="kt" aria-label={text}>
      {text.split(' ').map((w, wi) => (
        <span key={wi} className="kt-w">
          {Array.from(w).map((ch) => { n += 1; return <span key={n} className="kt-c" style={{ '--i': n }} aria-hidden>{ch}</span>; })}
        </span>
      ))}
    </b>
  );
}

function Fx({ fx, bowls }) {
  const [a, b, c] = bowls;
  const img = (src, cls) => (src ? <img src={src} alt="" className={cls} /> : null);
  if (fx === 'puff') {
    return (
      <div className="fx fx-puff" aria-hidden>
        <span className="cl c0" /><span className="cl c1" /><span className="cl c2" />
        {Array.from({ length: 10 }).map((_, i) => <i key={i} className="dust" style={{ '--x': `${52 + (i * 4.3) % 44}%`, '--dl': `${(i % 5) * 0.5}s` }} />)}
        {img(b, 'bw q1')}{img(c, 'bw q2')}{img(a, 'bw q0')}
      </div>
    );
  }
  if (fx === 'drop') {
    return (
      <div className="fx fx-drop" aria-hidden>
        {img(a, 'bw d0')}{img(b, 'bw d1')}{img(c, 'bw d2')}
        {Array.from({ length: 12 }).map((_, i) => <i key={i} className="crumb" style={{ '--a': `${-170 + i * 14}deg`, '--dl': `${i % 3 * 0.04}s` }} />)}
      </div>
    );
  }
  if (fx === 'sparkle') {
    return (
      <div className="fx fx-sparkle" aria-hidden>
        <span className="halo" />
        {Array.from({ length: 9 }).map((_, i) => <i key={i} className="star" style={{ '--x': `${46 + (i * 6.1) % 50}%`, '--y': `${10 + (i * 23) % 80}%`, '--dl': `${(i % 4) * 0.45}s`, '--s': `${0.6 + (i % 3) * 0.3}` }} />)}
        {img(b, 'bw s1')}{img(c, 'bw s2')}{img(a, 'bw s0')}
      </div>
    );
  }
  if (fx === 'orbit') {
    return (
      <div className="fx fx-orbit" aria-hidden>
        <span className="plate" />
        {[a, b, c].map((src, i) => src && <img key={src} src={src} alt="" className="bw ob" style={{ '--o': `${-i * 2.333}s` }} />)}
        {Array.from({ length: 10 }).map((_, i) => <i key={i} className="petal" style={{ '--x': `${40 + (i * 6.7) % 58}%`, '--dl': `${(i * 0.7) % 7}s`, '--r': `${(i * 47) % 360}deg` }} />)}
      </div>
    );
  }
  if (fx === 'tag') {
    return (
      <div className="fx fx-tag" aria-hidden>
        <span className="tagw"><span className="tag">₹199<small>&amp; under</small></span></span>
        {img(a, 'bw t0')}{img(b, 'bw t1')}{img(c, 'bw t2')}
        {Array.from({ length: 12 }).map((_, i) => <i key={i} className={`cf k${i % 3}`} style={{ '--x': `${44 + (i * 4.7) % 54}%`, '--dl': `${(i % 6) * 0.12}s`, '--r': `${i * 31}deg` }} />)}
      </div>
    );
  }
  return null;
}

function Banner({ d, items }) {
  // Instamart-style header: pastel background, chunky sticker title in the centre, offer ribbon, products on both sides.
  const bowls = items.map((p) => cutoutFor(p.name)).filter(Boolean);
  const off = items.reduce((m, p) => { const v = cheapest(p); return v?.mrp > v.price ? Math.max(m, Math.round((1 - v.price / v.mrp) * 100)) : m; }, 0);
  const words = d.title.split(' ');
  const half = Math.ceil(words.length / 2);
  return (
    <div className="qb" style={{ '--c1': d.theme.h1, '--c2': d.theme.h2, '--bg': d.theme.card }}>
      <span className="qb-glow" aria-hidden />
      {Array.from({ length: 6 }).map((_, i) => <i key={i} className="qb-sp" style={{ '--x': `${[14, 82, 24, 74, 50, 90][i]}%`, '--y': `${[18, 14, 78, 72, 10, 48][i]}%`, '--dl': `${i * 0.4}s` }} aria-hidden />)}
      {bowls[0] && <img src={bowls[0]} alt="" className="qb-bw l" aria-hidden />}
      {bowls[1] && <img src={bowls[1]} alt="" className="qb-bw r" aria-hidden />}
      <div className="qb-t">
        <b className="qb-title"><span>{words.slice(0, half).join(' ')}</span>{words.length > 1 && <span>{words.slice(half).join(' ')}</span>}</b>
        <span className="qb-rib">{off ? `Up to ${off}% off` : d.pill}</span>
      </div>
    </div>
  );
}

function Scene({ scene }) {
  return (
    <div className="dc-mg" aria-hidden>
      <span className="dc-glow" />
      <div className="dc-stage" style={{ aspectRatio: scene.aspect }}>
        {scene.layers.map((l, i) => (
          <img
            key={l.src}
            src={scene.dir + l.src}
            alt=""
            className={l.base ? 'mg-base' : l.specks ? 'mg-piece mg-specks' : 'mg-piece'}
            style={{ left: `${l.x * 100}%`, top: `${l.y * 100}%`, width: `${l.w * 100}%`, '--dx': l.dx, '--dy': l.dy, '--r': `${l.r || 0}deg`, '--d': `${(i % 4) * 0.06}s` }}
          />
        ))}
      </div>
      <span className="dc-sweep" />
    </div>
  );
}

// ---- Full-card animated poster (reference: "Deals you'll love · Grab before gone · Up to 70% off") ----
// Heavy motion: sunburst spins, bowls spring in one by one, the % counts up and slams in, a gold ribbon draws,
// confetti and sparks burst, a shine sweeps the text, and the button pulses. 6-second loop.
function PromoCard({ pct }) {
  const bowls = ['Bellam Avakaya', 'Sunnunda Laddu', 'Kura Karam Podi', 'Chakinalu', 'Gongura Pickle'].map(cutoutFor).filter(Boolean);
  return (
    <Link href="/combo-box" className="dc-card dc-promo" aria-label={`Combo Box: up to ${pct}% off`} style={{ '--pct': pct }}>
      <span className="pr-rays" aria-hidden />
      <span className="pr-ring" aria-hidden />
      <svg className="pr-swoosh" viewBox="0 0 300 470" preserveAspectRatio="none" aria-hidden>
        <path className="w1" d="M-30 330 C 50 200, 150 470, 220 290 S 330 150, 340 220" />
        <path className="w2" d="M-30 140 C 60 60, 120 220, 200 120 S 320 40, 340 90" />
      </svg>
      {Array.from({ length: 14 }).map((_, i) => <i key={i} className={`pr-cf c${i % 4}`} style={{ '--a': `${i * 26}deg`, '--dl': `${(i % 5) * 0.05}s` }} aria-hidden />)}
      <div className="pr-top"><small>Deals you’ll love</small><b>Grab before they’re gone!</b></div>
      <div className="pr-big" aria-hidden>
        <span className="l1">Up to</span>
        <span className="l2"><span className="num" />%</span>
        <span className="l3">OFF</span>
      </div>
      <Zap className="pr-zap z1" size={34} aria-hidden /><Zap className="pr-zap z2" size={24} aria-hidden /><Zap className="pr-zap z3" size={18} aria-hidden />
      {bowls.map((src, i) => <img key={src} src={src} alt="" className={`pr-bw p${i}`} />)}
      <span className="pr-cta">Build your Combo Box<ChevronRight size={15} /></span>
    </Link>
  );
}

// ---- Last card: "Offers curated for you" (header flips to a rolling ₹ counter) + 4 offer tiles ----
function OffersCard({ pct, freeAbove, coupon }) {
  const tiles = [
    { t: 'Build a Combo Box', s: pct ? `Save up to ${pct}%` : 'Pick any jars', href: '/combo-box', img: cutoutFor('Gongura Pickle'), Icon: Gift },
    { t: 'Free delivery', s: freeAbove ? `Above ${rupees(freeAbove)}` : 'On bigger orders', href: '/products#shop', img: cutoutFor('Allu Chips'), Icon: Truck },
    { t: coupon ? `Code ${coupon.code}` : 'Today’s offers', s: coupon ? (coupon.type === 'percent' || coupon.type === 'percentage' ? `${coupon.value}% off` : 'Applied at checkout') : 'See all coupons', href: '/offers', img: cutoutFor('Dry Fruits Laddu'), Icon: Ticket },
    { t: 'Cash on Delivery', s: 'On most pincodes', href: '/products#shop', img: cutoutFor('Idli Karam Podi'), Icon: Wallet },
  ];
  return (
    <article className="dc-card dc-offers">
      <div className="of-head" aria-hidden>
        <div className="of-a"><b>OFFERS</b><span>curated</span><em>for you</em></div>
        <div className="of-b"><span className="of-roll"><i>₹</i>{String(freeAbove || 499).split('').map((dg, i) => (
          <i key={i} className="reel" style={{ '--rd': `${i * 0.15}s` }}>{[(+dg + 3) % 10, (+dg + 7) % 10, (+dg + 1) % 10, dg].map((n, j) => <span key={j}>{n}</span>)}</i>
        ))}</span><small className="of-cap">{freeAbove ? 'Free delivery above this' : 'Deals under ₹499'}</small></div>
      </div>
      <h3 className="dc-sr">Offers curated for you</h3>
      <div className="of-grid">
        {tiles.map(({ t, s, href, img, Icon }) => (
          <Link key={t} href={href} className="of-tile">
            <b><Icon size={13} />{t}</b><small>{s}</small>
            {img && <img src={img} alt="" loading="lazy" />}
          </Link>
        ))}
      </div>
    </article>
  );
}

function Row({ p, accent, cart, photo }) {
  const v = cheapest(p);
  const item = { name: p.name, weight: v.label, price: v.price, image: photo(p), category: p.categoryName || '' };
  const k = lineKey(item);
  const inCart = cart.find((x) => lineKey(x) === k);
  return (
    <div className="dc-row">
      <div className="dc-th"><img src={photo(p)} alt="" loading="lazy" onError={(e) => { e.currentTarget.src = FALLBACK_IMG; }} /></div>
      <div className="dc-nm"><b>{p.name}</b><small>{v.label}</small></div>
      <div className="dc-act">
        {inCart ? (
          <div className="dc-step" style={{ background: accent }}>
            <button type="button" aria-label="Remove one" onClick={() => setQty(k, inCart.qty - 1)}><Minus size={13} /></button>
            <span>{inCart.qty}</span>
            <button type="button" aria-label="Add one" onClick={() => setQty(k, inCart.qty + 1)}><Plus size={13} /></button>
          </div>
        ) : (
          <button type="button" className="dc-add" style={{ color: accent, borderColor: accent }} onClick={() => addToCart(item)}>ADD</button>
        )}
      </div>
      <div className="dc-pr">{v.mrp > v.price && <s>{rupees(v.mrp)}</s>}<b>{rupees(v.price)}</b></div>
    </div>
  );
}

export default function DealCards({ title = 'Deals from Amma’s kitchen' }) {
  const { catalog, cart } = useShop();
  useEffect(() => { loadCatalog(); }, []);
  const rowRef = useRef(null);
  const { data: bundles } = useBundles();
  const [coupon, setCoupon] = useState(null);
  useEffect(() => {
    let on = true;
    api('checkout/coupons', { method: 'POST', body: { items: [] } }).then(({ ok, data: d }) => {
      if (!on || !ok) return;
      const list = (d?.offers || []).filter((o) => o?.code && (!o.endDate || new Date(o.endDate).getTime() > Date.now()));
      setCoupon(list[0] || null);
    }).catch(() => {});
    return () => { on = false; };
  }, []);
  const pct = Math.max(0, ...((bundles?.combo?.enabled !== false && bundles?.combo?.tiers) || []).map((t) => Number(t.percent) || 0));
  const freeAbove = Number(catalog?.delivery?.free) || 0;
  const pause = useRef(false);

  const photo = (p) => cutoutFor(p.name) || photoFor([], p.name, p.image) || FALLBACK_IMG;
  const cards = useMemo(() => {
    const all = (catalog?.products || []).filter((p) => !p.hidden && cheapest(p));
    return DEALS.map((d) => ({ d, items: pickItems(all, d) })).filter((c) => c.items.length >= 2);
  }, [catalog]);

  // Auto-scroll one card at a time; pauses while the customer touches or hovers.
  useEffect(() => {
    const el = rowRef.current;
    if (!el || cards.length < 2) return undefined;
    if (typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return undefined;
    const t = setInterval(() => {
      if (pause.current || document.hidden) return;
      const card = el.querySelector('.dc-card');
      if (!card) return;
      const step = card.getBoundingClientRect().width + 14;
      const atEnd = el.scrollLeft + el.clientWidth >= el.scrollWidth - 8;
      el.scrollTo({ left: atEnd ? 0 : el.scrollLeft + step, behavior: 'smooth' });
    }, AUTO_MS);
    return () => clearInterval(t);
  }, [cards.length]);

  if (!cards.length) return null;
  const hold = () => { pause.current = true; };
  const release = () => { pause.current = false; };

  return (
    <section className="dc" aria-label={title}>
      <style>{CSS}</style>
      <div className="dc-wrap">
        <h2 className="dc-title">{title}</h2>
        <div className="dc-scroll" ref={rowRef} onMouseEnter={hold} onMouseLeave={release} onTouchStart={hold} onTouchEnd={() => setTimeout(release, 2500)}>
          {cards.map(({ d, items }, idx) => [
            idx === PROMO_AT && pct > 0 ? <PromoCard key="promo" pct={pct} /> : null,
            <article key={d.key} className="dc-card" style={{ background: d.theme.card }}>
              <Banner d={d} items={items} />
              <div className="dc-list">
                {items.map((p) => <Row key={p.name} p={p} accent={d.theme.accent} cart={cart} photo={photo} />)}
              </div>
              <Link href={d.link} className="dc-all" style={{ color: d.theme.accent }}>See all<ChevronRight size={15} /></Link>
            </article>,
          ])}
          <OffersCard pct={pct} freeAbove={freeAbove} coupon={coupon} />
        </div>
      </div>
    </section>
  );
}

const CSS = `
.dc{padding:28px 0 12px;font-family:'Inter',system-ui,sans-serif;color:#2A1410}
.dc-wrap{max-width:1360px;margin:0 auto;padding:0 40px}
.hs-w .dc{padding:34px 0 6px}.hs-w .dc-wrap{padding:0;max-width:none}
.dc-title{font:800 clamp(1.25rem,2.2vw,1.6rem)/1.2 'Playfair Display',Georgia,serif;margin:0 0 14px;color:#2A1410}
.dc-scroll{display:flex;gap:14px;overflow-x:auto;scroll-snap-type:x mandatory;scrollbar-width:none;padding:4px 2px 10px}
.dc-scroll::-webkit-scrollbar{display:none}
.dc-card{flex:0 0 320px;scroll-snap-align:start;border-radius:20px;overflow:hidden;display:flex;flex-direction:column;box-shadow:0 6px 18px rgba(60,25,10,.07)}
.dc-ban{position:relative;height:150px;overflow:hidden}
.dc-vid{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
.dc-btx{position:absolute;left:14px;top:14px;right:48%;z-index:3;display:flex;flex-direction:column;align-items:flex-start;gap:7px}

.dc-pill{background:#FFF8EE;font:800 10px 'Inter',sans-serif;letter-spacing:.06em;text-transform:uppercase;padding:5px 9px;border-radius:999px;white-space:nowrap;box-shadow:0 3px 8px rgba(0,0,0,.15)}
.dc-anim{position:absolute;inset:0}
.dc-anim .bw{position:absolute;filter:drop-shadow(0 10px 12px rgba(0,0,0,.35));will-change:transform}
.dc-anim .b0{width:46%;right:-4%;bottom:-16%;z-index:2;animation:dcBob 3.2s ease-in-out infinite}
.dc-anim .b1{width:26%;right:24%;top:-16%;animation:dcBob 3.8s ease-in-out -1.2s infinite;opacity:.95}
.dc-anim .b2{width:28%;right:2%;top:-10%;animation:dcSpin 9s linear infinite;opacity:.9}
.dc-anim .sp{position:absolute;width:7px;height:7px;border-radius:50%;background:#FFE7A8;box-shadow:0 0 10px 3px rgba(255,230,160,.7);animation:dcTw 2.4s ease-in-out infinite}
.dc-anim .s1{left:58%;top:18%}.dc-anim .s2{left:52%;bottom:20%;animation-delay:-.8s}.dc-anim .s3{right:8%;top:58%;animation-delay:-1.4s;width:5px;height:5px}.dc-anim .s4{left:40%;top:70%;animation-delay:-2s;width:4px;height:4px}
@keyframes dcBob{0%,100%{transform:translateY(0) rotate(-2deg)}50%{transform:translateY(-8px) rotate(2deg)}}
@keyframes dcSpin{0%{transform:translateY(0) rotate(0)}50%{transform:translateY(6px) rotate(8deg)}100%{transform:translateY(0) rotate(0)}}
@keyframes dcTw{0%,100%{opacity:.2;transform:scale(.6)}50%{opacity:1;transform:scale(1.2)}}
.dc-list{padding:6px 12px 0;display:flex;flex-direction:column}
.dc-row{display:grid;grid-template-columns:54px minmax(0,1fr) auto 52px;align-items:center;gap:10px;padding:8px 0;border-bottom:1px dashed rgba(60,25,10,.1)}
.dc-row:last-child{border-bottom:0}
.dc-th{width:54px;height:54px;border-radius:12px;background:#fff;display:grid;place-items:center;overflow:hidden}
.dc-th img{width:88%;height:88%;object-fit:contain}
.dc-nm{min-width:0}.dc-nm b{display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;font:700 13px/1.25 'Inter',sans-serif;color:#2A1410}
.dc-nm small{font-size:11px;color:#8C6E5C}
.dc-add{background:#fff;border:1.5px solid;border-radius:9px;font:800 12px 'Inter',sans-serif;padding:7px 14px;cursor:pointer;letter-spacing:.03em}
.dc-step{display:flex;align-items:center;border-radius:9px;color:#fff;overflow:hidden}
.dc-step button{background:none;border:0;color:#fff;padding:7px 7px;display:grid;place-items:center;cursor:pointer}
.dc-step span{font:800 12px 'Inter',sans-serif;min-width:14px;text-align:center}
.dc-pr{text-align:right;display:flex;flex-direction:column;line-height:1.15}
.dc-pr s{font-size:11px;color:#A88E7C}.dc-pr b{font:800 14px 'Inter',sans-serif;color:#2A1410}
.dc-all{display:flex;justify-content:center;align-items:center;gap:2px;font:800 13px 'Inter',sans-serif;text-decoration:none;padding:12px 0 14px;margin-top:auto}
@media (max-width:700px){
.dc-wrap{padding:0 12px}
.dc-card{flex:0 0 84%}
.dc-ban{height:140px}.kt{font-size:24px}.dc-word span{font-size:80px}
}
@media (prefers-reduced-motion: reduce){.dc-anim .bw,.dc-anim .sp{animation:none}}

.dc-mg{position:absolute;inset:0;overflow:hidden}
.dc-glow{position:absolute;right:6%;top:8%;width:52%;aspect-ratio:1;border-radius:50%;background:radial-gradient(circle,rgba(255,214,140,.55),rgba(255,170,80,.15) 45%,transparent 70%);animation:mgGlow 7s ease-in-out infinite}
.dc-stage{position:absolute;right:0;bottom:-36%;height:132%;container-type:size}
.dc-stage img{position:absolute;height:auto;will-change:transform,opacity}
.mg-base{z-index:2;filter:drop-shadow(0 14px 16px rgba(0,0,0,.4));animation:mgBowl 7s cubic-bezier(.45,.05,.3,1) infinite}
.mg-piece{z-index:3;filter:drop-shadow(0 8px 10px rgba(0,0,0,.35));animation:mgBurst 7s cubic-bezier(.2,.8,.25,1) var(--d) infinite}
.mg-specks{z-index:1;filter:none;animation-name:mgSpecks}
.dc-sweep{position:absolute;inset:-20% auto -20% -40%;width:34%;transform:skewX(-18deg);background:linear-gradient(90deg,transparent,rgba(255,255,255,.28),transparent);animation:mgSweep 7s ease-in-out infinite;z-index:4;pointer-events:none}
@keyframes mgBurst{
 0%{transform:translate(calc(var(--dx)*100cqw),calc(var(--dy)*100cqh)) scale(.15) rotate(calc(var(--r)*-2));opacity:0}
 6%{opacity:1}
 17%{transform:translate(0,0) scale(1.12) rotate(calc(var(--r)*.25))}
 24%{transform:translate(0,0) scale(1) rotate(0)}
 42%{transform:translate(calc(var(--dx)*-6cqw),calc(-3cqh + var(--dy)*-4cqh)) rotate(calc(var(--r)*.35))}
 62%{transform:translate(calc(var(--dx)*4cqw),2cqh) rotate(calc(var(--r)*-.25))}
 78%{transform:translate(0,0) scale(1) rotate(0);opacity:1}
 92%{transform:translate(calc(var(--dx)*100cqw),calc(var(--dy)*100cqh)) scale(.15) rotate(calc(var(--r)*2));opacity:0}
 100%{transform:translate(calc(var(--dx)*100cqw),calc(var(--dy)*100cqh)) scale(.15);opacity:0}}
@keyframes mgSpecks{
 0%{transform:translate(calc(var(--dx)*60cqw),calc(var(--dy)*60cqh)) scale(.3);opacity:0}
 18%{transform:translate(0,0) scale(1.08);opacity:1}
 50%{transform:translate(0,-3cqh) scale(1.02)}
 78%{transform:translate(0,1cqh) scale(1);opacity:1}
 92%,100%{transform:translate(calc(var(--dx)*60cqw),calc(var(--dy)*60cqh)) scale(.3);opacity:0}}
@keyframes mgBowl{
 0%{transform:translateY(0) scale(1)}
 4%{transform:translateY(2%) scale(1.04,.95)}
 11%{transform:translateY(-3%) scale(.98,1.03)}
 18%{transform:translateY(0) scale(1)}
 50%{transform:translateY(-1.5%)}
 86%{transform:translateY(0)}
 91%{transform:translateY(1.5%) scale(1.03,.97)}
 100%{transform:translateY(0) scale(1)}}
@keyframes mgGlow{0%,100%{opacity:.35;transform:scale(.85)}18%{opacity:1;transform:scale(1.1)}60%{opacity:.75;transform:scale(1)}}
@keyframes mgSweep{0%,20%{left:-40%}45%,100%{left:120%}}
@media (prefers-reduced-motion: reduce){.mg-base,.mg-piece,.dc-glow,.dc-sweep{animation:none}}

.dc-sr{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0)}
/* poster card */
@property --n{syntax:'<integer>';inherits:false;initial-value:0}
.dc-promo{position:relative;background:radial-gradient(120% 85% at 50% 52%,#8E2418 0,#5A120C 50%,#2E0806 100%);color:#FFF4E6;text-decoration:none;overflow:hidden;min-height:470px;justify-content:flex-start;isolation:isolate}
.pr-rays{position:absolute;left:50%;top:50%;width:190%;aspect-ratio:1;translate:-50% -50%;background:repeating-conic-gradient(from 0deg,rgba(255,200,110,.13) 0 9deg,transparent 9deg 22deg);border-radius:50%;animation:prRays 18s linear infinite;z-index:0;-webkit-mask:radial-gradient(circle,#000 20%,transparent 62%);mask:radial-gradient(circle,#000 20%,transparent 62%)}
.pr-ring{position:absolute;left:50%;top:50%;width:60%;aspect-ratio:1;translate:-50% -44%;border-radius:50%;border:3px solid rgba(242,181,68,.7);animation:prRing 6s ease-out infinite;z-index:1}
.pr-swoosh{position:absolute;inset:0;width:100%;height:100%;z-index:1}
.pr-swoosh path{fill:none;stroke-linecap:round;stroke-dasharray:760;stroke-dashoffset:760;animation:prDraw 6s cubic-bezier(.6,0,.2,1) infinite}
.pr-swoosh .w1{stroke:#F2B544;stroke-width:10}
.pr-swoosh .w2{stroke:#E8613A;stroke-width:5;animation-delay:.35s;opacity:.85}
.pr-top{position:relative;z-index:3;text-align:center;padding:26px 16px 0;animation:prTop 6s ease-out infinite}
.pr-top small{display:block;font:800 11px 'Inter',sans-serif;letter-spacing:.24em;text-transform:uppercase;color:#F2B544}
.pr-top b{display:block;font:800 26px/1.15 'Playfair Display',Georgia,serif;margin-top:6px}
.pr-big{position:relative;z-index:4;display:flex;flex-direction:column;align-items:center;margin-top:26px;rotate:-6deg;animation:prSlam 6s cubic-bezier(.2,1.6,.4,1) infinite;overflow:hidden;padding:0 10px}
.pr-big .l1,.pr-big .l2,.pr-big .l3{font-family:'Inter',sans-serif;font-weight:900;color:#fff;-webkit-text-stroke:2px #2E0806;paint-order:stroke fill;text-shadow:4px 5px 0 #C8452C,8px 10px 0 rgba(0,0,0,.28);line-height:.92}
.pr-big .l1{font-size:30px}.pr-big .l2{font-size:100px;letter-spacing:-.04em}.pr-big .l3{font-size:60px}
.pr-big .num{--n:var(--pct);animation:prCount 6s linear infinite;counter-reset:n var(--n)}
.pr-big .num::after{content:counter(n)}
.pr-big .l2{animation:prGlow 6s ease-in-out infinite}
.pr-cf{position:absolute;left:50%;top:48%;width:8px;height:14px;border-radius:2px;z-index:3;opacity:0;animation:prConf 6s cubic-bezier(.15,.7,.3,1) var(--dl) infinite}
.pr-cf.c0{background:#F2B544}.pr-cf.c1{background:#E8613A}.pr-cf.c2{background:#FFF4E6;width:6px;height:6px;border-radius:50%}.pr-cf.c3{background:#7BC67B;height:10px}
.pr-zap{position:absolute;z-index:5;color:#F2B544;fill:#F2B544;filter:drop-shadow(0 0 8px rgba(242,181,68,.8));animation:prZap 1.2s steps(2,jump-none) infinite}
.pr-zap.z1{right:9%;top:50%}.pr-zap.z2{left:10%;top:38%;animation-delay:-.4s}.pr-zap.z3{right:22%;top:30%;animation-delay:-.8s}
.pr-bw{position:absolute;z-index:2;width:30%;filter:drop-shadow(0 10px 12px rgba(0,0,0,.45));opacity:0;animation:prBowlIn 6s cubic-bezier(.25,1.7,.45,1) infinite}
.pr-bw.p0{left:-6%;bottom:15%;animation-delay:.1s}
.pr-bw.p1{right:-6%;bottom:20%;animation-delay:.25s}
.pr-bw.p2{left:6%;top:31%;width:21%;animation-delay:.4s}
.pr-bw.p3{right:4%;top:33%;width:21%;animation-delay:.55s}
.pr-bw.p4{left:36%;bottom:6%;width:26%;animation-delay:.7s;z-index:1}
.pr-cta{position:absolute;z-index:6;left:50%;bottom:22px;translate:-50% 0;display:inline-flex;align-items:center;gap:4px;white-space:nowrap;background:#F2B544;color:#3E0D0A;font:800 13px 'Inter',sans-serif;padding:11px 18px;border-radius:999px;box-shadow:0 8px 18px rgba(0,0,0,.35),0 0 0 0 rgba(242,181,68,.6);animation:prCta 1.8s ease-out infinite}
@keyframes prRays{to{rotate:360deg}}
@keyframes prRing{0%,30%{scale:.2;opacity:0}36%{opacity:1}60%,100%{scale:1.9;opacity:0}}
@keyframes prDraw{0%,8%{stroke-dashoffset:760}38%,72%{stroke-dashoffset:0}96%,100%{stroke-dashoffset:-760}}
@keyframes prTop{0%{opacity:0;translate:0 -14px}8%,90%{opacity:1;translate:0 0}100%{opacity:0;translate:0 -14px}}
@keyframes prSlam{0%,14%{scale:3.2;opacity:0;filter:blur(6px)}22%{scale:.92;opacity:1;filter:blur(0)}26%{scale:1.06}30%,88%{scale:1;opacity:1}28%{translate:-4px 2px}29%{translate:4px -2px}31%{translate:0 0}96%,100%{scale:.6;opacity:0}}
@keyframes prCount{0%,14%{--n:0}30%,100%{--n:var(--pct)}}
@keyframes prGlow{0%,40%{filter:drop-shadow(0 0 0 rgba(242,181,68,0))}50%{filter:drop-shadow(0 0 18px rgba(242,181,68,.95))}62%,100%{filter:drop-shadow(0 0 0 rgba(242,181,68,0))}}
@keyframes prConf{0%,22%{opacity:0;transform:rotate(var(--a)) translateY(0) rotate(0)}26%{opacity:1}55%{opacity:1;transform:rotate(var(--a)) translateY(-170px) rotate(420deg)}70%,100%{opacity:0;transform:rotate(var(--a)) translateY(-200px) rotate(600deg)}}
@keyframes prZap{0%{opacity:1;scale:1}50%{opacity:.25;scale:1.3}100%{opacity:1;scale:1}}
@keyframes prBowlIn{0%{opacity:0;translate:0 60px;scale:.4;rotate:-25deg}12%{opacity:1;translate:0 0;scale:1;rotate:0deg}50%{translate:0 -10px;rotate:4deg}82%{opacity:1;translate:0 0;rotate:-3deg}94%,100%{opacity:0;translate:0 50px;scale:.5}}
@keyframes prCta{0%{box-shadow:0 8px 18px rgba(0,0,0,.35),0 0 0 0 rgba(242,181,68,.6)}70%{box-shadow:0 8px 18px rgba(0,0,0,.35),0 0 0 16px rgba(242,181,68,0)}100%{box-shadow:0 8px 18px rgba(0,0,0,.35),0 0 0 0 rgba(242,181,68,0)}}
/* offers card */
.dc-offers{background:#F1E6F6;padding:0 12px 14px}
.of-head{position:relative;height:150px;overflow:hidden}
.of-a,.of-b{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center}
.of-a{animation:ofA 6s ease-in-out infinite}.of-b{animation:ofB 6s ease-in-out infinite}
.of-a b{font:900 44px/1 'Playfair Display',Georgia,serif;color:#6B1D3A;letter-spacing:.02em;transform:rotate(-4deg);text-shadow:3px 3px 0 #F2B544}
.of-a span{font:800 14px 'Inter',sans-serif;letter-spacing:.3em;text-transform:uppercase;color:#6B1D3A;margin-top:4px}
.of-a em{font:800 11px 'Inter',sans-serif;font-style:normal;background:#6B1D3A;color:#fff;padding:3px 9px;border-radius:6px;margin-top:4px;text-transform:uppercase;letter-spacing:.08em}
.of-roll{display:flex;gap:4px;background:#6B1D3A;color:#fff;padding:8px 14px;border-radius:14px;transform:rotate(-4deg);box-shadow:0 8px 18px rgba(107,29,58,.35)}
.of-roll i{font:900 34px/1 'Inter',sans-serif;font-style:normal;height:34px;overflow:hidden;display:block}
.of-roll i span{display:block;height:34px}
.of-roll .reel span:first-child{animation:ofRoll 6s cubic-bezier(.5,0,.2,1) var(--rd) infinite}
.of-cap{margin-top:12px;font:800 11px 'Inter',sans-serif;letter-spacing:.12em;text-transform:uppercase;color:#6B1D3A}
@keyframes ofA{0%,42%{opacity:1;transform:translateY(0)}50%,92%{opacity:0;transform:translateY(-30px)}100%{opacity:1;transform:translateY(0)}}
@keyframes ofB{0%,42%{opacity:0;transform:translateY(30px)}50%,92%{opacity:1;transform:translateY(0)}100%{opacity:0;transform:translateY(30px)}}
@keyframes ofRoll{0%,50%{margin-top:0}62%{margin-top:-34px}74%{margin-top:-68px}86%,100%{margin-top:-102px}}
.of-grid{display:grid;grid-template-columns:1fr 1fr;gap:10px}
.of-tile{position:relative;background:#fff;border-radius:16px;padding:12px 10px 0;min-height:136px;text-decoration:none;color:#2A1410;overflow:hidden;display:flex;flex-direction:column;transition:transform .2s}
.of-tile:hover{transform:translateY(-2px)}
.of-tile b{display:flex;gap:5px;align-items:center;font:800 12.5px/1.2 'Inter',sans-serif}
.of-tile b svg{color:#8A2A4E;flex:none}
.of-tile small{font-size:11px;color:#8C6E5C;margin-top:2px}
.of-tile img{width:68%;margin:auto -6% -12% auto;filter:drop-shadow(0 8px 8px rgba(0,0,0,.2))}
@media (prefers-reduced-motion: reduce){.pr-rays,.pr-ring,.pr-cf,.pr-shine,.pr-top,.pr-cta,.pr-big .num,.pr-swoosh path,.pr-big,.pr-zap,.pr-bw,.of-a,.of-b,.of-roll span{animation:none}.of-b{opacity:0}.pr-swoosh path{stroke-dashoffset:0}.pr-bw{opacity:1}.pr-cf,.pr-ring{display:none}}

/* ===== Banner motion graphics (7s loops) ===== */
.dc-ban{isolation:isolate}
.dc-word{position:absolute;left:0;top:50%;translate:0 -50%;display:flex;white-space:nowrap;z-index:0;pointer-events:none;animation:dcMarq 14s linear infinite}
.dc-word span{font:900 92px/1 'Playfair Display',Georgia,serif;color:transparent;-webkit-text-stroke:1.4px rgba(255,255,255,.16);padding-right:.3em;font-style:italic}
@keyframes dcMarq{to{transform:translateX(-50%)}}
.dc-flash{position:absolute;inset:0;z-index:5;pointer-events:none;background:radial-gradient(circle at 70% 50%,rgba(255,240,200,.55),transparent 60%);opacity:0;animation:dcFlash 7s ease-out infinite}
@keyframes dcFlash{0%,14%{opacity:0}17%{opacity:1}30%,100%{opacity:0}}
.dc-btx{z-index:6}
.kt{display:flex;flex-wrap:wrap;column-gap:.28em;font:900 27px/1.02 'Playfair Display',Georgia,serif;letter-spacing:-.01em;text-shadow:0 3px 12px rgba(0,0,0,.28)}
.kt-w{display:inline-flex;overflow:hidden;padding-bottom:.08em}
.kt-c{display:inline-block;background:linear-gradient(100deg,currentColor 0 40%,#FFE2A0 50%,currentColor 60% 100%) 0 0/300% 100%;-webkit-background-clip:text;background-clip:text;-webkit-text-fill-color:transparent;animation:ktIn 7s cubic-bezier(.2,1.4,.4,1) infinite,ktShine 7s ease-in-out infinite;animation-delay:calc(var(--i) * 40ms),0s}
@keyframes ktIn{0%{transform:translateY(110%) rotate(8deg);opacity:0}10%,86%{transform:translateY(0) rotate(0);opacity:1}94%,100%{transform:translateY(-110%);opacity:0}}
@keyframes ktShine{0%,30%{background-position:100% 0}55%,100%{background-position:0 0}}
.dc-pill{animation:pillPop 7s cubic-bezier(.3,1.8,.5,1) infinite}
@keyframes pillPop{0%,12%{scale:0;rotate:-12deg}20%{scale:1.15;rotate:3deg}25%,86%{scale:1;rotate:0deg}92%,100%{scale:0}}
.fx{position:absolute;inset:0;z-index:2;pointer-events:none}
.fx .bw{position:absolute;filter:drop-shadow(0 10px 12px rgba(0,0,0,.38));will-change:transform}
/* podi: colour clouds puff from each bowl in turn */
.fx-puff .q0{width:46%;right:2%;bottom:-22%;z-index:3;animation:qJump 7s ease-in-out infinite}
.fx-puff .q1{width:28%;right:42%;top:-6%;animation:qJump 7s ease-in-out -2.3s infinite}
.fx-puff .q2{width:28%;right:12%;top:-14%;animation:qJump 7s ease-in-out -4.6s infinite}
.fx-puff .cl{position:absolute;width:60%;aspect-ratio:1;border-radius:50%;filter:blur(14px);opacity:0;mix-blend-mode:screen;animation:qPuff 7s ease-out infinite}
.fx-puff .c0{right:-6%;bottom:-20%;background:radial-gradient(circle,#FF6A2B,transparent 65%)}
.fx-puff .c1{right:32%;top:-30%;background:radial-gradient(circle,#FFB23A,transparent 65%);animation-delay:2.3s}
.fx-puff .c2{right:2%;top:-34%;background:radial-gradient(circle,#9BC24A,transparent 65%);animation-delay:4.6s}
.fx-puff .dust{position:absolute;left:var(--x);bottom:-6px;width:5px;height:5px;border-radius:50%;background:#FFD27A;opacity:0;animation:qDust 3.5s ease-out var(--dl) infinite}
@keyframes qJump{0%,100%{translate:0 0}6%{translate:0 -10%;rotate:-4deg}12%{translate:0 0;rotate:0deg;scale:1.04 .96}16%{scale:1}}
@keyframes qPuff{0%{opacity:0;scale:.2}8%{opacity:.95}30%{opacity:0;scale:1.6}100%{opacity:0}}
@keyframes qDust{0%{opacity:0;translate:0 0}20%{opacity:1}100%{opacity:0;translate:-20px -150px}}
/* snacks: bowls drop in and slam, crumbs burst, card shakes */
.fx-drop .d0{width:48%;right:-2%;bottom:-26%;z-index:3;animation:dDrop 7s cubic-bezier(.5,0,.75,0) infinite}
.fx-drop .d1{width:30%;right:40%;top:-10%;animation:dDrop 7s cubic-bezier(.5,0,.75,0) .35s infinite}
.fx-drop .d2{width:30%;right:6%;top:-18%;animation:dDrop 7s cubic-bezier(.5,0,.75,0) .7s infinite}
.fx-drop .crumb{position:absolute;right:24%;bottom:20%;width:7px;height:5px;border-radius:2px;background:#F2B544;opacity:0;animation:dCrumb 7s ease-out var(--dl) infinite}
.fx-drop .crumb:nth-child(odd){background:#E8613A}
.fx-drop{animation:dShake 7s linear infinite}
@keyframes dDrop{0%{translate:0 -170%;opacity:0}3%{opacity:1}13%{translate:0 0;scale:1.08 .9;animation-timing-function:cubic-bezier(.3,1.6,.5,1)}20%{scale:1}24%,82%{translate:0 0;opacity:1}86%{translate:0 -8%}94%,100%{translate:0 160%;opacity:0}}
@keyframes dCrumb{0%,12%{opacity:0;transform:rotate(var(--a)) translateX(0)}14%{opacity:1}34%{opacity:0;transform:rotate(var(--a)) translateX(90px) rotate(200deg)}100%{opacity:0}}
@keyframes dShake{0%,12.5%,16%,100%{translate:0 0}13%{translate:-3px 2px}14%{translate:3px -2px}15%{translate:-2px 1px}}
/* sweets: halo glow, twinkling stars, bowls float like a dream */
.fx-sparkle .halo{position:absolute;right:-8%;top:-30%;width:80%;aspect-ratio:1;border-radius:50%;background:radial-gradient(circle,rgba(255,214,150,.55),transparent 62%);animation:sHalo 7s ease-in-out infinite}
.fx-sparkle .s0{width:46%;right:2%;bottom:-24%;z-index:3;animation:sFloat 7s ease-in-out infinite}
.fx-sparkle .s1{width:28%;right:42%;top:-8%;animation:sFloat 7s ease-in-out -2s infinite}
.fx-sparkle .s2{width:28%;right:12%;top:-16%;animation:sFloat 7s ease-in-out -4s infinite}
.fx-sparkle .star{position:absolute;left:var(--x);top:var(--y);width:16px;height:16px;scale:var(--s);background:#FFE7A8;clip-path:polygon(50% 0,61% 39%,100% 50%,61% 61%,50% 100%,39% 61%,0 50%,39% 39%);filter:drop-shadow(0 0 6px #FFD27A);opacity:0;animation:sTw 1.8s ease-in-out var(--dl) infinite;z-index:4}
@keyframes sHalo{0%,100%{opacity:.5;scale:.9}50%{opacity:1;scale:1.12}}
@keyframes sFloat{0%,100%{translate:0 0;rotate:-3deg}50%{translate:0 -12px;rotate:3deg}}
@keyframes sTw{0%,100%{opacity:0;transform:rotate(0) scale(.3)}50%{opacity:1;transform:rotate(90deg) scale(1)}}
/* favourites: bowls orbit a glowing thali like a 3D carousel, marigold petals fall */
.fx-orbit .plate{position:absolute;right:4%;bottom:-6%;width:64%;height:34%;border-radius:50%;background:radial-gradient(ellipse,rgba(242,181,68,.55),rgba(242,181,68,.08) 60%,transparent 70%);box-shadow:0 0 30px rgba(242,181,68,.35)}
.fx-orbit .ob{width:36%;right:18%;bottom:6%;animation:oOrbit 7s linear var(--o) infinite}
.fx-orbit .petal{position:absolute;left:var(--x);top:-14px;width:10px;height:7px;border-radius:60% 40% 60% 40%;background:#FF9F1C;opacity:0;animation:oPetal 7s linear var(--dl) infinite;z-index:4}
.fx-orbit .petal:nth-child(3n){background:#FFD23F}
@keyframes oOrbit{0%{translate:0 0;scale:1;z-index:3;filter:drop-shadow(0 10px 12px rgba(0,0,0,.4)) brightness(1)}25%{translate:62% -30%;scale:.62;z-index:1;filter:drop-shadow(0 6px 8px rgba(0,0,0,.3)) brightness(.8)}50%{translate:0 -52%;scale:.5;z-index:1}75%{translate:-62% -30%;scale:.62;z-index:1}100%{translate:0 0;scale:1;z-index:3}}
@keyframes oPetal{0%{opacity:0;transform:translate(0,0) rotate(var(--r))}10%{opacity:1}100%{opacity:0;transform:translate(-30px,180px) rotate(calc(var(--r) + 540deg))}}
/* under 199: swinging price tag, bowls pop in, confetti */
.fx-tag .tagw{position:absolute;right:5%;top:-4px;transform-origin:50% 0;animation:tSwing 3.5s ease-in-out infinite;z-index:4}
.fx-tag .tagw::before{content:'';position:absolute;left:50%;top:0;width:2px;height:22px;background:#FFE9B8;translate:-50% 0}
.fx-tag .tag{position:relative;display:flex;flex-direction:column;align-items:center;margin-top:20px;background:#F2B544;color:#13355A;font:900 22px/1 'Inter',sans-serif;padding:9px 12px 7px 16px;border-radius:6px 12px 12px 6px;clip-path:polygon(14% 0,100% 0,100% 100%,14% 100%,0 50%);box-shadow:0 8px 14px rgba(0,0,0,.3)}
.fx-tag .tag small{font:800 8px 'Inter',sans-serif;letter-spacing:.14em;text-transform:uppercase;margin-top:2px}
.fx-tag .t0{width:44%;right:-2%;bottom:-24%;z-index:3;animation:tPop 7s cubic-bezier(.3,1.8,.5,1) infinite}
.fx-tag .t1{width:26%;right:40%;bottom:-18%;animation:tPop 7s cubic-bezier(.3,1.8,.5,1) .25s infinite}
.fx-tag .t2{width:24%;right:30%;top:-14%;animation:tPop 7s cubic-bezier(.3,1.8,.5,1) .5s infinite}
.fx-tag .cf{position:absolute;left:var(--x);top:-10px;width:7px;height:11px;border-radius:2px;opacity:0;animation:tConf 7s ease-in var(--dl) infinite;z-index:5}
.fx-tag .k0{background:#F2B544}.fx-tag .k1{background:#FFFFFF}.fx-tag .k2{background:#7FD3FF}
@keyframes tSwing{0%,100%{rotate:-9deg}50%{rotate:9deg}}
@keyframes tPop{0%,8%{scale:0;rotate:-30deg}18%{scale:1.12;rotate:6deg}24%,84%{scale:1;rotate:0deg}92%,100%{scale:0}}
@keyframes tConf{0%,16%{opacity:0;transform:translateY(0) rotate(var(--r))}20%{opacity:1}60%{opacity:1}75%,100%{opacity:0;transform:translateY(170px) rotate(calc(var(--r) + 720deg))}}
@media (prefers-reduced-motion: reduce){.dc-word,.dc-flash,.kt-c,.dc-pill,.fx *,.fx-drop{animation:none!important}.kt-c{opacity:1;transform:none}.dc-flash,.dust,.crumb,.star,.petal,.cf,.cl{display:none}}

/* ===== Instamart-style banner ===== */
.qb{position:relative;height:150px;overflow:hidden;background:radial-gradient(120% 120% at 50% 0%,#fff 0,var(--bg) 70%);border-bottom:1px solid rgba(0,0,0,.04)}
.qb-glow{position:absolute;left:50%;top:50%;width:70%;aspect-ratio:1;translate:-50% -50%;border-radius:50%;background:radial-gradient(circle,rgba(255,255,255,.95),transparent 65%);animation:qbGlow 4s ease-in-out infinite}
.qb-sp{position:absolute;left:var(--x);top:var(--y);width:10px;height:10px;background:var(--c2);clip-path:polygon(50% 0,61% 39%,100% 50%,61% 61%,50% 100%,39% 61%,0 50%,39% 39%);opacity:.0;animation:qbTw 2.4s ease-in-out var(--dl) infinite}
.qb-bw{position:absolute;bottom:-14%;width:34%;filter:drop-shadow(0 8px 10px rgba(60,25,10,.25));animation:qbBob 3.6s ease-in-out infinite}
.qb-bw.l{left:-7%;rotate:-8deg}.qb-bw.r{right:-7%;rotate:8deg;animation-delay:-1.8s}
.qb-t{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;z-index:3;padding:0 26%}
.qb-title{display:flex;flex-direction:column;align-items:center;font:900 26px/.95 'Inter',system-ui,sans-serif;text-transform:uppercase;letter-spacing:-.01em;text-align:center;color:var(--c1);-webkit-text-stroke:5px #fff;paint-order:stroke fill;filter:drop-shadow(0 3px 0 var(--c2)) drop-shadow(0 6px 8px rgba(0,0,0,.15));animation:qbPop 5s cubic-bezier(.3,1.6,.5,1) infinite;white-space:nowrap}
.qb-title span:nth-child(2){font-size:30px;color:var(--c2);-webkit-text-stroke:5px #fff}
.qb-rib{margin-top:8px;background:var(--c1);color:#fff;font:800 10.5px 'Inter',sans-serif;letter-spacing:.08em;text-transform:uppercase;padding:5px 14px;border-radius:6px;white-space:nowrap;box-shadow:0 4px 10px rgba(0,0,0,.15);position:relative;overflow:hidden}
.qb-rib::after{content:'';position:absolute;inset:0 auto 0 -40%;width:30%;background:linear-gradient(90deg,transparent,rgba(255,255,255,.6),transparent);rotate:15deg;animation:qbShine 3s ease-in-out infinite}
@keyframes qbGlow{0%,100%{opacity:.7;scale:.95}50%{opacity:1;scale:1.05}}
@keyframes qbTw{0%,100%{opacity:0;scale:.4}50%{opacity:.9;scale:1}}
@keyframes qbBob{0%,100%{translate:0 0}50%{translate:0 -7px}}
@keyframes qbPop{0%,100%{scale:1}6%{scale:1.08}12%{scale:1}}
@keyframes qbShine{0%,55%{left:-40%}85%,100%{left:130%}}
@media (max-width:700px){.qb{height:136px}.qb-title{font-size:23px}.qb-title span:nth-child(2){font-size:26px}}
@media (prefers-reduced-motion: reduce){.qb-glow,.qb-sp,.qb-bw,.qb-title,.qb-rib::after{animation:none}}
`;
