'use client';
// Instamart-style deal cards: a row of themed cards that scrolls by itself.
// Each card = animated banner on top (a looping video if you add one, otherwise a built-in animation of the bowls)
// + 4 products with ADD / quantity + "See all".
// Products, prices and sizes come from Admin → Products. Videos go in public/videos/deals/ (see DEALS below).
import { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { ChevronRight, Plus, Minus, Zap, Gift, Truck, Wallet, Ticket } from 'lucide-react';
import { useShop, loadCatalog, addToCart, setQty, lineKey, rupees, api } from './shopStore';
import { storyCutoutFor as cutoutFor, photoFor, FALLBACK_IMG, useBundles, useSiteContent, siteSection, sectionOn, pick, mergeItems } from './shopKit';

// ---- Edit the cards here -------------------------------------------------------------------
// video: put the MP4 at public/videos/deals/<file>. If the file is missing, the animated banner is shown instead.
const DEALS = [
  { key: 'pickles', tags: ['Sun-cured', 'Sesame oil', 'Small batch'], art: { dir: '/images/deals/pickles/', pieces: [0, 1, 2, 3, 4, 5], sizes: [0.393, 0.215, 0.237, 0.21, 0.373, 0.366], fill: '#FFF3D6', ext: '#7A1408', rib: '#FFD23F' }, fx: 'burst', word: 'AVAKAYA', title: 'Pickle Mela', pill: 'Sun-cured in sesame oil', video: '/videos/deals/pickles.mp4', cat: 'pickles',
link: '/products?category=Prepared%20Foods#shop',
    theme: { card: '#FCE9E2', h1: '#B5321C', h2: '#E8613A', ink: '#FFF6EE', accent: '#B5321C' } },
  { key: 'podis', tags: ['Stone-ground', 'Roasted fresh', 'No colours added'], art: { dir: '/images/deals/podis/', pieces: [0, 1, 2, 3], sizes: [0.278, 0.288, 0.334, 0.193], fill: '#FFFFFF', ext: '#8A3A00', rib: '#7A1408' }, fx: 'puff', word: 'KARAM', title: 'Podi Corner', pill: 'Stone-ground fresh', video: '/videos/deals/podis.mp4', cat: 'podis', link: '/products?category=Salts,%20spices,%20soups#shop',
    theme: { card: '#FDF2D6', h1: '#B27A06', h2: '#E8A820', ink: '#3A2205', accent: '#9A6604' } },
  { key: 'snacks', tags: ['Fried fresh', 'Groundnut oil', 'Extra crunchy'], art: { dir: '/images/deals/snacks/', pieces: [0, 1, 2, 3, 4, 5], sizes: [0.38, 0.295, 0.376, 0.205, 0.149, 0.151], fill: '#FFFBE8', ext: '#14451F', rib: '#FFD23F' }, fx: 'drop', word: 'CRUNCH', title: 'Tea-time Crunch', pill: 'Fried fresh every week', video: '/videos/deals/snacks.mp4', cat: 'snacks', link: '/products?category=Ready-to-eat%20savouries#shop',
    theme: { card: '#E4F1E3', h1: '#1F5A2E', h2: '#3E8A4C', ink: '#F2FFF0', accent: '#1F6A34' } },
  { key: 'sweets', tags: ['Pure ghee', 'Jaggery sweet', 'Millet goodness'], art: { dir: '/images/deals/sweets/', pieces: [0, 1, 2, 3, 4, 5], sizes: [0.237, 0.161, 0.215, 0.202, 0.127, 0.159], fill: '#FFF1F5', ext: '#7A1240', rib: '#FFD23F' }, fx: 'sparkle', word: 'MITHAI', title: 'Sweet Moments', pill: 'Jaggery, ghee, millets', video: '/videos/deals/sweets.mp4', cat: 'sweets', link: '/products?category=Indian%20Sweets%20%26%20Snacks#shop',
    theme: { card: '#F5E4EC', h1: '#6B1D3A', h2: '#A8345F', ink: '#FFF2F7', accent: '#8A2A4E' } },
  { key: 'bestsellers', tags: ['Most loved', 'Family picks', 'Made by hand'], art: { dir: '/images/deals/favourites/', pieces: [0, 1, 2, 3, 4, 5], sizes: [0.222, 0.232, 0.166, 0.166, 0.176, 0.241], fill: '#FFE7A3', ext: '#4A0A06', rib: '#FFD23F' }, fx: 'orbit', word: 'AMMA’S', title: 'Amma’s Favourites', pill: 'Most loved this month', video: '/videos/deals/favourites.mp4', pick: 'tag', link: '/products#shop',
    theme: { card: '#FBEBD8', h1: '#5A1A12', h2: '#8E3420', ink: '#FFF4E6', accent: '#7A2E17' } },
  { key: 'budget', tags: ['Small jars', 'Try them all', 'Big taste'], art: { dir: '/images/deals/budget/', pieces: [0, 1, 2, 3, 4, 5], sizes: [0.293, 0.185, 0.227, 0.149, 0.229, 0.178], fill: '#FFFFFF', ext: '#0B2E66', rib: '#FFD23F' }, fx: 'tag', word: '₹199', title: 'Under ₹199', pill: 'Small jars, big taste', video: '/videos/deals/under199.mp4', pick: 'budget', link: '/products#shop',
    theme: { card: '#E2EEF6', h1: '#18466B', h2: '#2E73A8', ink: '#F0F8FF', accent: '#1E5A88' } },
  { key: 'groceries', tags: ['Cleaned & sorted', 'Stone-ground flours', 'Pure spices'], art: { dir: '/images/deals/groceries/', pieces: [0, 1, 2, 3], sizes: [0.2, 0.19, 0.18, 0.18], fill: '#FFFFFF', ext: '#2F4A1C', rib: '#FFD23F' }, fx: 'puff', word: 'PANTRY', title: 'Kitchen Groceries', pill: 'Flours, spices & rock salt', video: '/videos/deals/groceries.mp4', cat: 'groceries', link: '/products?category=Groceries#shop',
    theme: { card: '#E4EDD3', h1: '#2F4A1C', h2: '#5E8C3A', ink: '#F4FAEC', accent: '#3E6A26' } },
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

// Slots where the flying pieces settle (percent of the banner), around the bowl group on the right.

function BigTitle({ text, art }) {
  // Kinetic title: letters flip down one by one, wave mid-loop, then pop out. 3D extrude in the card's colour.
  const words = text.split(' ');
  const lines = words.length > 1 ? [words.slice(0, Math.ceil(words.length / 2)).join(' '), words.slice(Math.ceil(words.length / 2)).join(' ')] : [text];
  const longest = Math.max(...lines.map((l) => l.length));
  const size = Math.min(22, Math.round(112 / (longest * 0.66)));
  const ext = art.ext;
  const shadow = [1, 2, 3, 4, 5, 6].map((i) => `${i * 0.6}px ${i}px 0 ${ext}`).join(',') + `,0 10px 18px rgba(0,0,0,.35)`;
  let n = 0;
  return (
    <b className="vb-title" aria-label={text} style={{ fontSize: size, color: art.fill, textShadow: shadow }}>
      {lines.map((l, li) => (
        <span key={li} className="vb-line">
          {Array.from(l).map((ch) => { n += 1; return <span key={n} className="vb-ch" style={{ '--i': n }} aria-hidden>{ch === ' ' ? '\u00a0' : ch}</span>; })}
        </span>
      ))}
    </b>
  );
}

function ArtBanner({ d, off }) {
  const a = d.art;
  return (
    <div className="vb" aria-hidden={false}>
      <img src={`${a.dir}bg.webp`} alt="" className="vb-bg" aria-hidden />
      <span className="vb-rays" aria-hidden />
      <span className="vb-flash" aria-hidden />
      <img src={`${a.dir}hero.webp`} alt="" className="vb-hero" aria-hidden />
      <div className="vb-txt">
        <BigTitle text={d.title} art={a} />
        {d.tags?.length > 0 && (
          <span className="vb-tag" style={{ color: a.fill, '--ext': a.ext }} aria-label={d.tags.join(', ')}>
            {d.tags.map((w, i) => <span key={w} className="vb-tw" style={{ '--n': i }} aria-hidden>✦ {w}</span>)}
          </span>
        )}
        <span className="vb-rib" style={{ background: a.rib, color: a.rib === '#FFD23F' ? a.ext : '#FFF6E5' }}>{off ? `Up to ${off}% off` : d.pill}</span>
      </div>
    </div>
  );
}

function Banner({ d, items }) {
  const bowls = items.map((p) => cutoutFor(p.name)).filter(Boolean);
  const off = items.reduce((m, p) => { const v = cheapest(p); return v?.mrp > v.price ? Math.max(m, Math.round((1 - v.price / v.mrp) * 100)) : m; }, 0);
  if (d.art) return <ArtBanner d={d} off={off} />;
  const words = d.title.split(' ');
  const half = Math.ceil(words.length / 2);
  return (
    <div className="qb" style={{ '--c1': d.theme.h1, '--c2': d.theme.h2, '--bg': d.theme.card }}>
      <span className="qb-glow" aria-hidden />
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

// ---- Last card: "Offers curated for you": rich animated poster header + 4 colour tiles that pop and shine ----
function OffersCard({ pct, freeAbove, coupon }) {
  const tiles = [
    { t: 'Combo Box', s: pct ? `Save up to ${pct}%` : 'Pick any jars', big: pct ? `${pct}%` : 'Combo', href: '/combo-box', img: cutoutFor('Gongura Pickle'), cls: 'gold', Icon: Gift },
    { t: 'Free delivery', s: freeAbove ? `On orders above ${rupees(freeAbove)}` : 'On bigger orders', big: 'FREE', href: '/products#shop', img: cutoutFor('Allu Chips'), cls: 'green', Icon: Truck },
    { t: coupon ? 'Use code' : 'Today’s offers', s: coupon ? (coupon.type === 'percent' || coupon.type === 'percentage' ? `${coupon.value}% off` : 'At checkout') : 'See all coupons', big: coupon ? coupon.code : 'DEALS', href: '/offers', img: cutoutFor('Dry Fruits Laddu'), cls: 'pink', Icon: Ticket },
    { t: 'Cash on Delivery', s: 'Pay at your door', big: 'COD', href: '/products#shop', img: cutoutFor('Idli Karam Podi'), cls: 'blue', Icon: Wallet },
  ];
  const word = 'OFFERS';
  return (
    <article className="dc-card dc-offers">
      <span className="of-rays" aria-hidden />
      {Array.from({ length: 10 }).map((_, i) => <i key={i} className="of-cf" style={{ '--x': `${8 + i * 9}%`, '--dl': `${(i % 5) * 0.35}s`, '--r': `${i * 37}deg` }} aria-hidden />)}
      <div className="of-head">
        <small className="of-k">Curated for you</small>
        <b className="of-word" aria-label="Offers">{Array.from(word).map((c, i) => <span key={i} style={{ '--i': i }} aria-hidden>{c}</span>)}</b>
        <span className="of-strip">{freeAbove ? `Free delivery above ${rupees(freeAbove)}` : 'Fresh deals every day'}</span>
      </div>
      <div className="of-grid">
        {tiles.map(({ t, s: sub, big, href, img, cls, Icon }, i) => (
          <Link key={t} href={href} className={`of-tile ${cls}`} style={{ '--i': i }}>
            <span className="of-ic"><Icon size={14} /></span>
            <b className="of-big">{big}</b>
            <span className="of-t">{t}</span>
            <small>{sub}</small>
            {img && <img src={img} alt="" loading="lazy" />}
          </Link>
        ))}
      </div>
      <Link href="/offers" className="of-cta">Explore all offers<ChevronRight size={15} /></Link>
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

export default function DealCards({ title: titleProp = 'Deals from Amma’s kitchen' }) {
  const { catalog, cart } = useShop();
  // Titles, ribbon lines, taglines and on/off come from Admin → Website & App Content (empty = DEALS above)
  const site = siteSection(useSiteContent(), 'deals');
  const title = pick(site, 'heading', titleProp);
  const deals = useMemo(() => mergeItems(DEALS, site.cards), [site]);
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
    return deals.map((d) => ({ d, items: pickItems(all, d) })).filter((c) => c.items.length >= 2);
  }, [catalog, deals]);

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

  if (!cards.length || !sectionOn(site)) return null;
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
.dc-card{flex:0 0 372px;scroll-snap-align:start;border-radius:20px;overflow:hidden;display:flex;flex-direction:column;box-shadow:0 6px 18px rgba(60,25,10,.07)}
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
.dc-row{display:grid;grid-template-columns:46px minmax(0,1fr) auto 52px;align-items:center;gap:10px;padding:5px 0;border-bottom:1px dashed rgba(60,25,10,.1)}
.dc-row:last-child{border-bottom:0}
.dc-th{width:46px;height:46px;border-radius:12px;background:#fff;display:grid;place-items:center;overflow:hidden}
.dc-th img{width:88%;height:88%;object-fit:contain}
.dc-nm{min-width:0}.dc-nm b{display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;font:700 13px/1.25 'Inter',sans-serif;color:#2A1410}
.dc-nm small{font-size:11px;color:#8C6E5C}
.dc-add{background:#fff;border:1.5px solid;border-radius:9px;font:800 12px 'Inter',sans-serif;padding:7px 14px;cursor:pointer;letter-spacing:.03em}
.dc-step{display:flex;align-items:center;border-radius:9px;color:#fff;overflow:hidden}
.dc-step button{background:none;border:0;color:#fff;padding:7px 7px;display:grid;place-items:center;cursor:pointer}
.dc-step span{font:800 12px 'Inter',sans-serif;min-width:14px;text-align:center}
.dc-pr{text-align:right;display:flex;flex-direction:column;line-height:1.15}
.dc-pr s{font-size:11px;color:#A88E7C}.dc-pr b{font:800 14px 'Inter',sans-serif;color:#2A1410}
.dc-all{display:flex;justify-content:center;align-items:center;gap:2px;font:800 13px 'Inter',sans-serif;text-decoration:none;padding:8px 0 10px;margin-top:auto}
@media (max-width:700px){
.dc-wrap{padding:0 12px}
.dc-card{flex:0 0 90%}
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
.dc-promo{position:relative;background:radial-gradient(120% 85% at 50% 52%,#8E2418 0,#5A120C 50%,#2E0806 100%);color:#FFF4E6;text-decoration:none;overflow:hidden;min-height:400px;justify-content:flex-start;isolation:isolate}
.pr-rays{position:absolute;left:50%;top:50%;width:190%;aspect-ratio:1;translate:-50% -50%;background:repeating-conic-gradient(from 0deg,rgba(255,200,110,.13) 0 9deg,transparent 9deg 22deg);border-radius:50%;animation:prRays 18s linear infinite;z-index:0;-webkit-mask:radial-gradient(circle,#000 20%,transparent 62%);mask:radial-gradient(circle,#000 20%,transparent 62%)}
.pr-ring{position:absolute;left:50%;top:50%;width:60%;aspect-ratio:1;translate:-50% -44%;border-radius:50%;border:3px solid rgba(242,181,68,.7);animation:prRing 6s ease-out infinite;z-index:1}
.pr-swoosh{position:absolute;inset:0;width:100%;height:100%;z-index:1}
.pr-swoosh path{fill:none;stroke-linecap:round;stroke-dasharray:760;stroke-dashoffset:760;animation:prDraw 6s cubic-bezier(.6,0,.2,1) infinite}
.pr-swoosh .w1{stroke:#F2B544;stroke-width:10}
.pr-swoosh .w2{stroke:#E8613A;stroke-width:5;animation-delay:.35s;opacity:.85}
.pr-top{position:relative;z-index:3;text-align:center;padding:26px 16px 0;animation:prTop 6s ease-out infinite}
.pr-top small{display:block;font:800 11px 'Inter',sans-serif;letter-spacing:.24em;text-transform:uppercase;color:#F2B544}
.pr-top b{display:block;font:800 26px/1.15 'Playfair Display',Georgia,serif;margin-top:6px}
.pr-big{position:relative;z-index:4;display:flex;flex-direction:column;align-items:center;margin-top:12px;rotate:-6deg;animation:prSlam 6s cubic-bezier(.2,1.6,.4,1) infinite;overflow:hidden;padding:0 10px}
.pr-big .l1,.pr-big .l2,.pr-big .l3{font-family:'Inter',sans-serif;font-weight:900;color:#fff;-webkit-text-stroke:2px #2E0806;paint-order:stroke fill;text-shadow:4px 5px 0 #C8452C,8px 10px 0 rgba(0,0,0,.28);line-height:.92}
.pr-big .l1{font-size:26px}.pr-big .l2{font-size:84px;letter-spacing:-.04em}.pr-big .l3{font-size:50px}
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
.dc-offers{position:relative;overflow:hidden;isolation:isolate;background:radial-gradient(120% 70% at 50% 0%,#8A1E4A 0,#4E0C2C 55%,#2A0618 100%);padding:0 12px 14px;color:#fff}
.of-rays{position:absolute;left:50%;top:70px;width:180%;aspect-ratio:1;translate:-50% -50%;background:repeating-conic-gradient(rgba(255,200,120,.12) 0 8deg,transparent 8deg 20deg);-webkit-mask:radial-gradient(circle,#000 10%,transparent 55%);mask:radial-gradient(circle,#000 10%,transparent 55%);animation:prRays 20s linear infinite;z-index:0}
.of-cf{position:absolute;left:var(--x);top:-12px;width:7px;height:12px;border-radius:2px;background:#F2B544;opacity:0;z-index:1;animation:ofCf 4s linear var(--dl) infinite}
.of-cf:nth-child(3n){background:#FF6FA3}.of-cf:nth-child(4n){background:#7FD3FF}
@keyframes ofCf{0%{opacity:0;transform:translateY(0) rotate(var(--r))}10%{opacity:1}100%{opacity:0;transform:translateY(240px) rotate(calc(var(--r) + 540deg))}}
.of-head{position:relative;z-index:2;display:flex;flex-direction:column;align-items:center;padding:12px 0 10px}
.of-k{font:800 10.5px 'Inter',sans-serif;letter-spacing:.3em;text-transform:uppercase;color:#F2B544}
.of-word{display:flex;margin-top:2px;font:900 44px/1 'Inter',sans-serif;letter-spacing:.01em}
.of-word span{display:inline-block;color:#FFE7A3;text-shadow:1px 2px 0 #C8452C,2px 4px 0 #C8452C,3px 6px 0 #7A1240,4px 8px 0 #7A1240,0 12px 20px rgba(0,0,0,.45);animation:ofLetter 6s cubic-bezier(.25,1.7,.45,1) infinite;animation-delay:calc(var(--i) * 70ms)}
@keyframes ofLetter{0%{transform:translateY(-140%) rotate(-25deg) scale(.4);opacity:0}12%{transform:translateY(0) rotate(0) scale(1.15);opacity:1}18%,46%{transform:scale(1);opacity:1}50%{transform:translateY(-12%) scale(1.08) rotate(-4deg);opacity:1}54%,90%{transform:none;opacity:1}100%{transform:translateY(-140%) rotate(25deg) scale(.4);opacity:0}}
.of-strip{margin-top:10px;background:#F2B544;color:#4E0C2C;font:900 10.5px 'Inter',sans-serif;letter-spacing:.08em;text-transform:uppercase;padding:6px 14px;border-radius:6px;transform:rotate(-3deg);box-shadow:0 6px 14px rgba(0,0,0,.35);animation:ofStrip 6s cubic-bezier(.3,1.6,.5,1) infinite}
@keyframes ofStrip{0%,14%{transform:rotate(-3deg) scaleX(0)}24%,92%{transform:rotate(-3deg) scaleX(1)}100%{transform:rotate(-3deg) scaleX(0)}}
.of-grid{position:relative;z-index:2;display:grid;grid-template-columns:1fr 1fr;gap:10px}
.of-tile{position:relative;overflow:hidden;border-radius:16px;padding:9px 10px 0;min-height:112px;text-decoration:none;color:#fff;display:flex;flex-direction:column;box-shadow:0 8px 18px rgba(0,0,0,.3),inset 0 1px 0 rgba(255,255,255,.25);animation:ofTile 6s cubic-bezier(.3,1.6,.5,1) infinite;animation-delay:calc(.5s + var(--i) * .12s);transition:transform .2s}
.of-tile:hover{transform:translateY(-3px) scale(1.02)}
.of-tile.gold{background:linear-gradient(150deg,#F7C548,#D98A0B)}.of-tile.green{background:linear-gradient(150deg,#3FB36B,#1D6B3C)}
.of-tile.pink{background:linear-gradient(150deg,#FF6FA3,#B21F5C)}.of-tile.blue{background:linear-gradient(150deg,#4AA8F0,#1B4F9C)}
.of-tile::after{content:'';position:absolute;inset:-20% auto -20% -60%;width:40%;background:linear-gradient(90deg,transparent,rgba(255,255,255,.55),transparent);rotate:20deg;animation:ofShine 6s ease-in-out infinite;animation-delay:calc(1.6s + var(--i) * .25s)}
@keyframes ofShine{0%{left:-60%}18%,100%{left:140%}}
@keyframes ofTile{0%,4%{transform:scale(.6) rotate(-6deg);opacity:0}14%{transform:scale(1.06) rotate(1deg);opacity:1}20%,92%{transform:none;opacity:1}100%{transform:scale(.6);opacity:0}}
.of-ic{width:24px;height:24px;border-radius:7px;background:rgba(255,255,255,.25);display:grid;place-items:center}
.of-big{font:900 24px/1 'Inter',sans-serif;margin-top:6px;letter-spacing:-.01em;text-shadow:0 2px 0 rgba(0,0,0,.18);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.of-t{font:800 12px 'Inter',sans-serif;margin-top:3px}
.of-tile small{font-size:10.5px;opacity:.9;margin-top:1px}
.of-tile img{position:absolute;right:-12%;bottom:-16%;width:58%;filter:drop-shadow(0 8px 10px rgba(0,0,0,.35));animation:qbBob 3s ease-in-out infinite;animation-delay:calc(var(--i) * -.7s)}
.of-tile.gold .of-big,.of-tile.gold{color:#3E1A02}
.dc-offers{display:flex;flex-direction:column}.of-cta{position:relative;z-index:2;margin:auto auto 0;margin-top:14px;display:inline-flex;align-items:center;gap:4px;background:#FFE7A3;color:#4E0C2C;font:900 13px 'Inter',sans-serif;padding:11px 20px;border-radius:999px;text-decoration:none;animation:prCta 1.8s ease-out infinite}
@media (prefers-reduced-motion: reduce){.of-rays,.of-cf,.of-word span,.of-strip,.of-tile,.of-tile::after,.of-tile img,.pr-rays,.pr-ring,.pr-cf,.pr-shine,.pr-top,.pr-cta,.pr-big .num,.pr-swoosh path,.pr-big,.pr-zap,.pr-bw,.of-a,.of-b,.of-roll span{animation:none}.of-b{opacity:0}.pr-swoosh path{stroke-dashoffset:0}.pr-bw{opacity:1}.pr-cf,.pr-ring{display:none}}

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

/* ===== Video-style art banners ===== */
.vb{position:relative;height:178px;overflow:hidden;isolation:isolate;background:#222;container-type:size}
.vb-bg{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;animation:vbKen 14s ease-in-out infinite alternate}
.vb-rays{position:absolute;right:-20%;top:50%;width:110%;aspect-ratio:1;translate:0 -50%;background:repeating-conic-gradient(rgba(255,255,255,.16) 0 7deg,transparent 7deg 18deg);-webkit-mask:radial-gradient(circle,#000 12%,transparent 58%);mask:radial-gradient(circle,#000 12%,transparent 58%);animation:vbRays 18s linear infinite;mix-blend-mode:soft-light}
.vb-flash{position:absolute;right:2%;top:14%;width:58%;aspect-ratio:1;border-radius:50%;background:radial-gradient(circle,rgba(255,250,220,.85),transparent 60%);opacity:0;animation:vbFlash 7s ease-out infinite;z-index:4}
.vb-hero{position:absolute;right:0;bottom:-8%;width:50%;z-index:3;filter:drop-shadow(0 16px 18px rgba(0,0,0,.45));animation:vbHero 7s cubic-bezier(.3,1.5,.5,1) infinite}
.vb-fan{position:absolute;left:74%;top:72%;width:0;height:0;z-index:2}
.vb-f{position:absolute;left:0;top:0;translate:-50% -50%;opacity:0;animation:vbFan 7s cubic-bezier(.22,1.45,.36,1) var(--dl) infinite}
.vb-f img{display:block;width:100%;height:auto;filter:drop-shadow(0 8px 10px rgba(0,0,0,.38));animation:vbBreath 2.6s ease-in-out var(--ph) infinite alternate}
@keyframes vbFan{0%{opacity:0;transform:translate(0,4cqh) rotate(0) scale(.2)}6%{opacity:1}16%{transform:translate(var(--tx),var(--ty)) rotate(var(--rot)) scale(1.1)}22%,78%{opacity:1;transform:translate(var(--tx),var(--ty)) rotate(var(--rot)) scale(1)}90%{opacity:1;transform:translate(0,2cqh) rotate(0) scale(.35)}94%,100%{opacity:0;transform:translate(0,4cqh) scale(.2)}}
@keyframes vbBreath{from{translate:0 0;rotate:-5deg}to{translate:0 -5px;rotate:5deg}}
.vb-txt{position:absolute;left:16px;top:0;bottom:0;width:50%;display:flex;flex-direction:column;justify-content:center;align-items:flex-start;gap:11px;z-index:6}
.vb-title{display:flex;flex-direction:column;gap:2px;font-family:'Inter',system-ui,sans-serif;font-weight:900;line-height:1.02;text-transform:uppercase;letter-spacing:-.01em;perspective:400px}
.vb-line{display:flex;white-space:nowrap}
.vb-ch{display:inline-block;transform-origin:50% 100%;animation:vbCh 7s cubic-bezier(.25,1.6,.45,1) infinite;animation-delay:calc(var(--i) * 45ms)}
.vb-rib{position:relative;overflow:hidden;font:900 11px 'Inter',sans-serif;letter-spacing:.08em;text-transform:uppercase;padding:6px 12px;border-radius:7px;box-shadow:0 5px 12px rgba(0,0,0,.3);white-space:nowrap;animation:vbRib 7s cubic-bezier(.3,1.5,.5,1) infinite}
.vb-rib::after{content:'';position:absolute;inset:0 auto 0 -50%;width:35%;background:linear-gradient(90deg,transparent,rgba(255,255,255,.75),transparent);rotate:18deg;animation:vbShine 7s ease-in-out infinite}
@keyframes vbKen{from{scale:1.04;translate:0 0}to{scale:1.16;translate:-3% 2%}}
@keyframes vbRays{to{rotate:360deg}}
@keyframes vbFlash{0%,9%{opacity:0;scale:.4}12%{opacity:.95}26%,100%{opacity:0;scale:1.6}}
@keyframes vbHero{0%{translate:0 70%;scale:.7;rotate:6deg}11%{translate:0 0;scale:1.06;rotate:-2deg}16%{scale:1;rotate:0deg}50%{translate:0 -3%}86%{translate:0 0;scale:1}94%,100%{translate:0 80%;scale:.75}}
@keyframes vbFlyOld{0%,4%{opacity:0;transform:translate(var(--fx),var(--fy)) rotate(var(--rr)) scale(.3)}16%{opacity:1;transform:translate(0,0) rotate(0) scale(1.12)}22%,80%{opacity:1;transform:translate(0,0) rotate(0) scale(1)}90%,100%{opacity:0;transform:translate(calc(var(--fx) * 1.4),calc(var(--fy) * 1.4)) rotate(calc(var(--rr) * -1)) scale(.4)}}
@keyframes vbBob{0%,100%{margin-top:0}50%{margin-top:-6px}}
@keyframes vbCh{0%,3%{transform:translateY(-120%) rotateX(90deg) scale(.6);opacity:0}12%{transform:translateY(0) rotateX(0) scale(1.15);opacity:1}17%{transform:translateY(0) scale(1);opacity:1}44%{transform:translateY(0);opacity:1}47%{transform:translateY(-14%) scale(1.06);opacity:1}50%,84%{transform:translateY(0) scale(1);opacity:1}92%,100%{transform:translateY(40%) scale(0);opacity:0}}
@keyframes vbRib{0%,14%{transform:translateX(-140%) skewX(-18deg);opacity:0}22%{transform:translateX(6%) skewX(6deg);opacity:1}27%,86%{transform:translateX(0) skewX(0);opacity:1}93%,100%{transform:translateX(-140%);opacity:0}}
@keyframes vbShine{0%,30%{left:-50%}48%,100%{left:140%}}

@keyframes vbOrbit{
 0%{transform:translate(0,26cqh) scale(1.2);z-index:5;filter:none}
 25%{transform:translate(27cqw,2cqh) scale(.95);z-index:5}
 37%{z-index:1}
 50%{transform:translate(2cqw,-30cqh) scale(.62);z-index:1;filter:blur(.6px) brightness(.85)}
 63%{z-index:1}
 75%{transform:translate(-27cqw,0) scale(.92);z-index:5;filter:none}
 100%{transform:translate(0,26cqh) scale(1.2);z-index:5}}
@keyframes vbSpin{from{rotate:calc(var(--spin) * -14deg)}to{rotate:calc(var(--spin) * 14deg)}}
@media (max-width:700px){.vb{height:168px}}
@media (prefers-reduced-motion: reduce){.vb-f,.vb-f img,.vb-bg,.vb-rays,.vb-flash,.vb-hero,.vb-pc,.vb-ch,.vb-rib,.vb-rib::after{animation:none}.vb-f{opacity:1;transform:translate(var(--tx),var(--ty)) rotate(var(--rot))}.vb-flash{display:none}}

/* ===== Compact Instamart-size cards ===== */
.dc-card{flex:0 0 258px}
.vb{height:112px}
.vb-txt{left:10px;width:54%;gap:6px}
.vb-rib{font-size:8.5px;padding:4px 8px;border-radius:5px}
.dc-list{padding:4px 9px 0}
.dc-row{grid-template-columns:38px minmax(0,1fr) auto 40px;gap:7px;padding:4px 0}
.dc-th{width:38px;height:38px;border-radius:9px}
.dc-nm b{font-size:11.5px}.dc-nm small{font-size:10px}
.dc-add{font-size:10.5px;padding:5px 10px;border-radius:7px}
.dc-step button{padding:5px}.dc-step span{font-size:11px}
.dc-pr s{font-size:9.5px}.dc-pr b{font-size:12px}
.dc-all{font-size:11.5px;padding:6px 0 8px}
.dc-promo{min-height:0}
.pr-top{padding:16px 10px 0}.pr-top small{font-size:9px}.pr-top b{font-size:18px}
.pr-big{margin-top:6px}.pr-big .l1{font-size:18px}.pr-big .l2{font-size:60px}.pr-big .l3{font-size:36px}
.pr-cta{font-size:11px;padding:8px 13px;bottom:14px}
.of-head{padding:8px 0 6px}.of-k{font-size:8.5px}.of-word{font-size:32px}.of-strip{font-size:8.5px;padding:4px 10px;margin-top:6px}
.dc-offers{padding:0 9px 10px}.of-grid{gap:7px}
.of-tile{min-height:84px;padding:7px 8px 0;border-radius:12px}
.of-ic{width:18px;height:18px;border-radius:5px}.of-ic svg{width:11px;height:11px}
.of-big{font-size:16px;margin-top:4px}.of-t{font-size:10px}.of-tile small{font-size:8.5px}
.of-tile img{width:50%}
.of-cta{font-size:11px;padding:8px 14px;margin-top:10px}
@media (max-width:700px){.dc-card{flex:0 0 62%}.vb{height:108px}}

/* no flying ingredients: bigger bowls + flipping tagline */
.vb-hero{right:-2%;bottom:-10%;width:58%}
.vb-txt{gap:5px}
.vb-tag{position:relative;display:block;height:15px;width:100%;overflow:hidden}
.vb-tw{position:absolute;left:0;top:0;white-space:nowrap;font:800 10.5px/15px 'Inter',sans-serif;letter-spacing:.02em;text-shadow:1px 1.4px 0 var(--ext);opacity:0;transform:translateY(100%);animation:vbTw 7s cubic-bezier(.3,1.4,.5,1) infinite;animation-delay:calc(.84s + var(--n) * 1.73s)}
.vb-tw::after{content:'';position:absolute;left:14px;bottom:0;height:1.6px;width:0;background:#FFD23F;animation:vbTwLine 7s ease-out infinite;animation-delay:inherit}
@keyframes vbTw{0%{opacity:0;transform:translateY(100%) rotateX(80deg)}4%{opacity:1;transform:translateY(0) rotateX(0)}21%{opacity:1;transform:translateY(0)}25%,100%{opacity:0;transform:translateY(-100%)}}
@keyframes vbTwLine{0%,3%{width:0}12%,20%{width:60%}24%,100%{width:0}}
@media (prefers-reduced-motion: reduce){.vb-tw{animation:none}.vb-tw:first-child{opacity:1;transform:none}}
`;
