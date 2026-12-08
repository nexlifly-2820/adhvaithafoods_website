'use client';
// Home page shop row under the hero: offer bar with countdown + side-scrolling cards
// (category tiles, product lists with tabs, a big photo/video card, gift store).
// Everything is set in Admin → App → Shop Settings → "Website home page"; prices/stock come from the shop catalogue.
import { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { createPortal } from 'react-dom';
import { api, useShop, loadCatalog, findShopProduct, addToCart, setQty, lineKey, rupees } from './shopStore';
import { useWebProducts, photoFor, productHref, slugify, FALLBACK_IMG } from './shopKit';

const THEME = {
  maroon: { head: 'linear-gradient(135deg,#5a1a12,#8b2a1c)', ink: '#fff', accent: '#F5A623', body: '#fff8ef' },
  orange: { head: 'linear-gradient(135deg,#d9531e,#f08a24)', ink: '#fff', accent: '#5a1a12', body: '#fff3e6' },
  green: { head: 'linear-gradient(135deg,#1f5a3d,#2f7a52)', ink: '#fff', accent: '#F5C451', body: '#f2f8f1' },
  gold: { head: 'linear-gradient(135deg,#c9871a,#f2b33d)', ink: '#3b1408', accent: '#8b2a1c', body: '#fffaf0' },
  cream: { head: 'linear-gradient(135deg,#f6e3c6,#fbefdc)', ink: '#5a1a12', accent: '#c4603a', body: '#fffdf8' },
};
// catalogue category → website Products page filter
const CAT_LINK = { pickles: 'Prepared Foods', powders: 'Salts, spices, soups', snacks: 'Ready-to-eat savouries', sweets: 'Indian Sweets & Snacks' };
const catHref = (name) => {
  const k = String(name || '').toLowerCase();
  return CAT_LINK[k] ? `/products?category=${encodeURIComponent(CAT_LINK[k])}#shop` : `/products?q=${encodeURIComponent(name)}#shop`;
};
const offPct = (v) => (v && v.mrp > v.price ? Math.round(((v.mrp - v.price) / v.mrp) * 100) : 0);
const bestOff = (p) => Math.max(0, ...(p.variants || []).filter((v) => v.inStock && v.price > 0).map(offPct));
const firstVar = (p) => (p.variants || []).find((v) => v.inStock && v.price > 0);


// an Ambhujakshi Special exactly as the app shows it (its own photo, sizes and prices from Admin → Ambhujakshi Specials)
export const specialImage = (name) => `/images/specials/special_${slugify(name).replace(/-/g, '_')}.png`;
function specialAsProduct(x) {
  return {
    name: x.name,
    image: x.image || specialImage(x.name),
    categoryName: 'Specials',
    features: (x.features || []).map((f) => (typeof f === 'string' ? f : f?.text || '')).filter(Boolean),
    variants: (x.variants || []).map((v) => ({ label: v.label, price: Number(v.price) || 0, mrp: Number(v.mrp) || 0, inStock: v.inStock !== false })),
  };
}


// the cart line for a product / pairing couple
function cartItem(p, v, web) {
  const image = photoFor(web, p.name, p.image);
  if (p.kind === 'pair') {
    return { name: p.name, weight: v.label, price: v.price, category: 'Pairing', image: typeof window !== 'undefined' && image.startsWith('/') ? window.location.origin + image : image,
      note: 'PAIR:' + JSON.stringify({ id: p.id, label: v.label, a: p.a.name, b: p.b.name }) };
  }
  return { name: p.name, weight: v.label, price: v.price, image, category: p.categoryName || '' };
}

let railsCache = null;
let specialsCache = null;
let sectionsCache = null;
let bundlesCache = null;

export default function HomeShopRails({ top = false }) {
  const [cfg, setCfg] = useState(railsCache);
  const [specials, setSpecials] = useState(specialsCache);
  const [sections, setSections] = useState(sectionsCache);
  const [bundles, setBundles] = useState(bundlesCache);
  const shop = useShop();
  const web = useWebProducts();
  const catalog = shop.catalog;

  useEffect(() => {
    loadCatalog();
    let on = true;
    if (!railsCache) api('shop/home-rails').then(({ ok, data }) => { railsCache = ok && data?.cards ? data : { enabled: true, fallback: true }; on && setCfg(railsCache); });
    if (!specialsCache) api('shop/specials').then(({ ok, data }) => { specialsCache = ok ? (data?.items || []) : []; on && setSpecials(specialsCache); });
    if (!sectionsCache) api('shop/app-sections').then(({ ok, data }) => { sectionsCache = ok ? data : {}; on && setSections(sectionsCache); });
    if (!bundlesCache) api('shop/bundles').then(({ ok, data }) => { bundlesCache = ok ? data : {}; on && setBundles(bundlesCache); });
    return () => { on = false; };
  }, []);

  const products = useMemo(() => (catalog?.products || []).filter((p) => firstVar(p)), [catalog]);
  const cards = useMemo(() => {
    if (!cfg || cfg.enabled === false) return [];
    const list = cfg.fallback ? FALLBACK_CARDS : cfg.cards || [];
    return list.filter((c) => c.enabled !== false);
  }, [cfg]);

  if (cfg?.enabled === false || (cfg && catalog && (!products.length || !cards.length))) return top ? <div style={{ height: 120 }} /> : null;
  if (!cfg || !products.length) return top ? <section className="hsr hsr-top" style={{ minHeight: '85vh' }}><style>{CSS}</style></section> : null;

  const pick = (tab, limit = 4) => {
    let out = [];
    if (tab.source === 'deals') out = [...products].sort((a, b) => bestOff(b) - bestOff(a));
    else if (tab.source === 'under') { const max = Number(tab.value) || 199; out = products.filter((p) => firstVar(p).price <= max).sort((a, b) => firstVar(a).price - firstVar(b).price); }
    else if (tab.source === 'category') { const c = String(tab.value || '').toLowerCase(); out = products.filter((p) => String(p.categoryName || '').toLowerCase() === c); }
    else if (tab.source === 'specials') out = (specials || []).map((x) => ({ ...specialAsProduct(x), href: findShopProduct(catalog, x.name) ? productHref(x) : `/products?q=${encodeURIComponent(x.name)}#shop` })).filter((p) => firstVar(p));
    else if (tab.source === 'bestsellers' || tab.source === 'fresh' || tab.source === 'loved') {
      const key = { bestsellers: 'bestSellers', fresh: 'freshPicks', loved: 'mostLoved' }[tab.source];
      out = (sections?.[key] || []).map((x) => {
        const c = findShopProduct(catalog, x.name);
        if (c && firstVar(c)) return c; // same product as the shop → its real sizes and prices
        return { name: x.name, categoryName: '', variants: x.variants || [], href: `/products?q=${encodeURIComponent(x.name)}#shop` };
      }).filter((p) => firstVar(p));
    } else if (tab.source === 'pairing') {
      out = (bundles?.pairing?.couples || []).map((c) => ({
        kind: 'pair', name: `${c.a.name} + ${c.b.name}`, title: c.name, a: c.a, b: c.b, id: c.id, href: '/pairing',
        image: photoFor(web, c.a.name, c.a.image), image2: photoFor(web, c.b.name, c.b.image),
        variants: (c.weights || []).map((w) => ({ ...w, inStock: true })),
      })).filter((p) => firstVar(p));
    } else if (tab.source === 'combo') {
      const cb = bundles?.combo;
      out = cb?.enabled === false ? [] : (cb?.products || []).map((x) => ({
        kind: 'combo', name: x.name, image: photoFor(web, x.name, x.image), href: '/combo-box',
        variants: (cb.sizes || []).map((sz) => ({ label: sz, ...(x.prices?.[sz] || {}) })).filter((v) => v.price > 0),
      })).filter((p) => firstVar(p));
    }
    else out = (tab.products || []).map((n) => findShopProduct(catalog, n)).filter((p) => p && firstVar(p));
    const seen = new Set();
    return out.filter((p) => (seen.has(p.name) ? false : seen.add(p.name))).slice(0, limit);
  };

  const ob = cfg.offerBar;
  return (
    <section className={top ? 'hsr hsr-top' : 'hsr'} aria-label="Shop">
      <style>{CSS}</style>
      {ob?.enabled && ob.text && <OfferBar bar={ob} />}
      <div className="hsr-wrap">
        {(cfg.heading || cfg.fallback) && (
          <div className="hsr-head">
            <div>
                            <h2>{cfg.heading || "Shop Amma's kitchen"}</h2>
              {(cfg.subheading || cfg.fallback) && <p>{cfg.subheading || 'Small batches, made fresh and packed the week you order.'}</p>}
            </div>
            <Link href="/products" className="hsr-all">See all products →</Link>
          </div>
        )}
        <Rail>
          {cards.map((c) => {
            const t = THEME[c.theme] || THEME.cream;
            if (c.kind === 'feature') return <FeatureCard key={c.id} c={c} t={t} />;
            if (c.kind === 'categories') return <TileCard key={c.id} c={c} t={t} tiles={c.tiles?.length ? c.tiles : autoCats(products, web)} />;
            if (c.kind === 'gifts') return <TileCard key={c.id} c={c} t={t} grid tiles={c.tiles?.length ? c.tiles : autoGifts(web)} />;
            return <ProductCard key={c.id} c={c} t={t} pick={pick} web={web} cart={shop.cart} />;
          })}
        </Rail>
      </div>
      {(cfg.fallback ? FALLBACK_SHOWCASE : cfg.showcase)?.enabled !== false && (
        <Showcase sc={cfg.fallback || !cfg.showcase ? FALLBACK_SHOWCASE : cfg.showcase} pick={pick} web={web} cart={shop.cart} />
      )}
    </section>
  );
}

const FALLBACK_CARDS = [
  { image: '/images/home/range.jpg', id: 'range', kind: 'categories', title: "Explore Amma's range", badge: 'Shop by category', theme: 'maroon', tiles: [] },
  { image: '/images/home/bestsellers.jpg', id: 'deals', kind: 'products', title: 'Best sellers', badge: 'Most ordered', theme: 'cream', tabs: [{ label: 'Best sellers', source: 'bestsellers' }, { label: 'Best savings', source: 'deals' }] },
  { image: '/images/home/poster.jpg', id: 'feature', kind: 'feature', title: 'Straight from the kitchen', badge: 'Made this week', theme: 'orange', link: '/products', cta: 'Shop now' },
  { image: '/images/home/loved.jpg', id: 'loved', kind: 'products', title: 'Most loved', badge: 'The love chart', theme: 'maroon', tabs: [{ label: 'Most loved', source: 'loved' }] },
  { image: '/images/home/gongura.jpg', id: 'gongura', kind: 'feature', title: 'Gongura magic', badge: '', theme: 'green', link: '/products?q=gongura#shop', cta: 'Shop gongura' },
  { image: '/images/home/specials.jpg', id: 'specials', kind: 'products', title: 'Ambhujakshi Specials', badge: "Amma's special", theme: 'gold', tabs: [{ label: "Amma's specials", source: 'specials' }, { label: 'Fresh picks', source: 'fresh' }] },
  { id: 'film', kind: 'feature', title: 'Straight from the kitchen', badge: 'Made this week', theme: 'orange', link: '/products', cta: 'Shop now' },
  { image: '/images/home/pairing.jpg', id: 'pairing', kind: 'products', title: 'The Art of Pairing', badge: 'Two jars, one meal', theme: 'green', tabs: [{ label: 'Pairs', source: 'pairing' }] },
  { image: '/images/home/crunch.jpg', id: 'crunch', kind: 'feature', title: 'Crunch time', badge: '', theme: 'gold', link: '/products?category=Ready-to-eat%20savouries#shop', cta: 'Shop snacks' },
  { image: '/images/home/combo.jpg', id: 'combo', kind: 'products', title: "Amma's Combo Box", badge: 'Pick your jars, save more', theme: 'orange', tabs: [{ label: 'In the box', source: 'combo' }] },
];

function autoCats(products, web) {
  const g = new Map();
  for (const p of products) {
    const k = p.categoryName || 'More';
    const e = g.get(k) || { label: k, off: 0, first: p.name };
    e.off = Math.max(e.off, bestOff(p));
    g.set(k, e);
  }
  return [...g.values()].slice(0, 6).map((e) => ({ label: e.label, note: e.off ? `Upto ${e.off}% off` : 'Shop now', link: catHref(e.label), image: photoFor(web, e.first) }));
}
function autoGifts(web) {
  return [
    { label: "Amma's Combo Box", note: 'Pick your jars, save more', link: '/combo-box', image: photoFor(web, 'Gongura Pickle') },
    { label: 'The Art of Pairing', note: 'Two jars made for each other', link: '/pairing', image: photoFor(web, 'Kandi Podi') },
    { label: 'Offers & coupons', note: 'Codes you can use today', link: '/offers', image: photoFor(web, 'Tomato Pickle') },
    { label: 'All products', note: 'The full pantry', link: '/products', image: photoFor(web, 'Ariselu') },
  ];
}

function Rail({ children }) {
  const ref = useRef(null);
  const [edge, setEdge] = useState({ l: false, r: true });
  const upd = () => { const el = ref.current; if (el) setEdge({ l: el.scrollLeft > 8, r: el.scrollLeft + el.clientWidth < el.scrollWidth - 8 }); };
  useEffect(() => { upd(); window.addEventListener('resize', upd); return () => window.removeEventListener('resize', upd); }, []);
  const go = (d) => ref.current?.scrollBy({ left: d * (ref.current.clientWidth * 0.8), behavior: 'smooth' });
  return (
    <div className="hsr-railbox">
      {edge.l && <button className="hsr-arrow l" onClick={() => go(-1)} aria-label="Scroll left">‹</button>}
      <div className="hsr-rail" ref={ref} onScroll={upd}>{children}</div>
      {edge.r && <button className="hsr-arrow r" onClick={() => go(1)} aria-label="Scroll right">›</button>}
    </div>
  );
}

function CardHead({ c, t }) {
  if (c.image) {
    return (
      <div className="hsr-banner" style={{ background: t.head }}>
        <img src={c.image} alt={c.title || ''} loading="lazy" onError={(e) => { e.currentTarget.style.display = 'none'; }} />
      </div>
    );
  }
  return (
    <div className="hsr-chead" style={{ background: t.head, color: t.ink }}>
      <span className="hsr-glow" />
      {c.badge && <span className="hsr-badge" style={{ background: t.accent, color: t.ink === '#fff' ? '#3b1408' : '#fff' }}>{c.badge}</span>}
      <h3 style={{ color: t.ink }}>{c.title}</h3>
    </div>
  );
}

function ProductCard({ c, t, pick, web, cart }) {
  const tabs = (c.tabs || []).filter((x) => x.label);
  const lists = tabs.map((tb) => pick(tb, 4));
  const first = Math.max(0, lists.findIndex((l) => l.length));
  const [i, setI] = useState(first);
  const idx = lists[i]?.length ? i : first;
  const items = lists[idx] || [];
  if (!items.length) return null;
  const src = tabs[idx]?.source;
  const link = src === 'category' ? catHref(tabs[idx].value) : src === 'pairing' ? '/pairing' : src === 'combo' ? '/combo-box' : '/products';
  return (
    <article className="hsr-card" style={{ background: t.body }}>
      <CardHead c={c} t={t} />
      {tabs.length > 1 && (
        <div className="hsr-tabs">
          {tabs.map((x, k) => lists[k].length ? (
            <button key={k} onClick={() => setI(k)} className={k === idx ? 'on' : ''} style={k === idx ? { background: '#8b2a1c', borderColor: '#8b2a1c' } : undefined}>{x.label}</button>
          ) : null)}
        </div>
      )}
      <ul className="hsr-list">
        {items.map((p) => <Row key={p.name} p={p} web={web} cart={cart} />)}
      </ul>
      <Link href={link} className="hsr-see">See all ››</Link>
    </article>
  );
}

function Row({ p, web, cart }) {
  const vs = (p.variants || []).filter((v) => v.price > 0);
  const [open, setOpen] = useState(false);
  const v0 = firstVar(p);
  const item = (v) => cartItem(p, v, web);
  const inCart = vs.map((v) => cart.find((x) => lineKey(x) === lineKey(item(v)))).filter(Boolean);
  const qty = inCart.reduce((s, x) => s + x.qty, 0);
  const one = vs.filter((v) => v.inStock).length <= 1;
  const off = offPct(v0);
  const href = p.href || productHref(p);
  return (
    <li className="hsr-row">
      <Link href={href} className="hsr-img">
        <img src={photoFor(web, p.name, p.image)} alt={p.name} loading="lazy" onError={(e) => { e.currentTarget.src = FALLBACK_IMG; }} className={p.image2 ? 'half' : ''} />
        {p.image2 && <img src={p.image2} alt="" loading="lazy" className="half b" onError={(e) => { e.currentTarget.src = FALLBACK_IMG; }} />}
        {off > 0 && <span className="hsr-off">-{off}%</span>}
      </Link>
      <div className="hsr-info">
        <Link href={href} className="hsr-name">{p.name}</Link>
        <div className="hsr-price"><b>{rupees(v0.price)}</b>{v0.mrp > v0.price && <s>{rupees(v0.mrp)}</s>}<span>{v0.label}</span></div>

      </div>
      <div className="hsr-act">
        {p.kind === 'combo' ? (
          <Link href="/combo-box" className="hsr-add" style={{ textDecoration: 'none', textAlign: 'center' }}>BUILD</Link>
        ) : one && inCart[0] ? (
          <div className="hsr-step">
            <button onClick={() => setQty(lineKey(inCart[0]), inCart[0].qty - 1)} aria-label="Less">−</button>
            <span>{inCart[0].qty}</span>
            <button onClick={() => setQty(lineKey(inCart[0]), inCart[0].qty + 1)} aria-label="More">+</button>
          </div>
        ) : (
          <button className="hsr-add" onClick={() => (one ? addToCart(item(v0)) : setOpen(true))}>
            ADD{qty > 0 && <i>{qty}</i>}
          </button>
        )}
        {p.kind === 'combo' ? <small>in a box</small> : !one && <small>{vs.length} options</small>}
      </div>
      {open && !one && <OptionsModal p={p} vs={vs} item={item} cart={cart} web={web} onClose={() => setOpen(false)} />}
    </li>
  );
}

// "N options available" pop-up: one card per size with photo, saving, price and ADD / − + 
function OptionsModal({ p, vs, item, cart, web, onClose }) {
  useEffect(() => {
    const k = (e) => e.key === 'Escape' && onClose();
    document.addEventListener('keydown', k);
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => { document.removeEventListener('keydown', k); document.body.style.overflow = prev; };
  }, [onClose]);
  if (typeof document === 'undefined') return null;
  const img = photoFor(web, p.name, p.image);
  return createPortal(
    <div className="hom-back" onClick={onClose} role="dialog" aria-modal="true" aria-label={`${p.name} options`}>
      <div className="hom" onClick={(e) => e.stopPropagation()}>
        <div className="hom-head">
          <div><h3>{p.name}</h3><p>{vs.length} options available</p></div>
          <button className="hom-x" onClick={onClose} aria-label="Close">✕</button>
        </div>
        <div className="hom-grid">
          {vs.map((v) => {
            const it = item(v);
            const line = cart.find((x) => lineKey(x) === lineKey(it));
            const off = offPct(v);
            return (
              <div key={v.label} className={`hom-card${v.inStock ? '' : ' out'}`}>
                <div className="hom-pic">
                  {p.image2 ? (
                    <><img src={img} alt="" className="half" /><img src={p.image2} alt="" className="half b" /></>
                  ) : <img src={img} alt={p.name} onError={(e) => { e.currentTarget.src = FALLBACK_IMG; }} />}
                  {off > 0 && <span className="hom-off">{off}% OFF</span>}
                  <div className="hom-btn">
                    {!v.inStock ? <span className="hom-sold">Sold out</span> : line ? (
                      <div className="hsr-step">
                        <button onClick={() => setQty(lineKey(line), line.qty - 1)} aria-label="Less">−</button>
                        <span>{line.qty}</span>
                        <button onClick={() => setQty(lineKey(line), line.qty + 1)} aria-label="More">+</button>
                      </div>
                    ) : <button className="hsr-add" onClick={() => addToCart(it)}>ADD</button>}
                  </div>
                </div>
                <div className="hom-info">
                  <div className="hom-size">{v.label || 'Pack'}{p.kind === 'pair' ? ' each' : ''}</div>
                  <div className="hom-price"><b>{rupees(v.price)}</b>{v.mrp > v.price && <s>{rupees(v.mrp)}</s>}</div>
                  {off > 0 && <div className="hom-save">Save {off}%</div>}
                </div>
              </div>
            );
          })}
        </div>
        {cart.some((x) => vs.some((v) => lineKey(x) === lineKey(item(v)))) && (
          <Link href="/cart" className="hom-cart" onClick={onClose}>View cart →</Link>
        )}
      </div>
    </div>,
    document.body,
  );
}

function TileCard({ c, t, tiles, grid }) {
  if (!tiles.length) return null;
  return (
    <article className="hsr-card" style={{ background: t.body }}>
      <CardHead c={c} t={t} />
      <div className={grid ? 'hsr-tiles g2' : 'hsr-tiles'}>
        {tiles.map((x, k) => (
          <Link key={k} href={x.link || '/products'} className="hsr-tile">
            <span className="hsr-tl">{x.label}</span>
            <span className="hsr-ti"><img src={x.image || FALLBACK_IMG} alt="" loading="lazy" onError={(e) => { e.currentTarget.src = FALLBACK_IMG; }} /></span>
            {x.note && <span className="hsr-tn">{x.note}</span>}
          </Link>
        ))}
      </div>
    </article>
  );
}

// the home banner's jars, played as a little looping film inside the card (used when no video/photo is set in the admin)
const FILM = [
  { title: 'MANGO AVAKAYA', bg: '#C83820', jar: '/images/hero/mango-avakaya.png' },
  { title: 'GONGURA PACHADI', bg: '#2E6930', jar: '/images/hero/gongura-pachadi-bottle.png' },
  { title: 'USIRI & NIMMAKAYA', bg: '#D4751A', jar: '/images/hero/lemon.png' },
  { title: 'KANDI PODI', bg: '#8B261C', jar: '/images/hero/kandi-podi.png' },
];

function JarFilm() {
  const [i, setI] = useState(0);
  const box = useRef(null);
  useEffect(() => {
    let id = null;
    const io = new IntersectionObserver(([e]) => {
      clearInterval(id);
      if (e.isIntersecting) id = setInterval(() => setI((n) => (n + 1) % FILM.length), 3200);
    }, { threshold: 0.2 });
    if (box.current) io.observe(box.current);
    return () => { clearInterval(id); io.disconnect(); };
  }, []);
  const f = FILM[i];
  return (
    <span className="hsr-film" ref={box} style={{ background: `radial-gradient(circle at 50% 42%, ${f.bg}cc 0%, ${f.bg} 55%, #2a0a04 130%)` }}>
      <svg className="hsr-fshape" viewBox="0 0 400 400" aria-hidden="true">
        <rect x="90" y="90" width="220" height="220" transform="rotate(45 200 200)" fill="none" stroke="rgba(255,248,237,.28)" strokeWidth="3" />
        <rect x="115" y="115" width="170" height="170" transform="rotate(30 200 200)" fill="none" stroke="rgba(255,248,237,.18)" strokeWidth="2" />
        <circle cx="200" cy="200" r="150" fill="none" stroke="rgba(255,248,237,.3)" strokeWidth="2" strokeDasharray="6 10" />
      </svg>
      {[0, 1, 2, 3].map((k) => <span key={k} className={`hsr-spark s${k}`}>✦</span>)}
      <span key={'t' + i} className="hsr-ftitle">{f.title}</span>
      <img key={'j' + i} className="hsr-fjar" src={f.jar} alt={f.title} onError={(e) => { e.currentTarget.src = FALLBACK_IMG; }} />
      <span className="hsr-fdots">{FILM.map((_, k) => <i key={k} className={k === i ? 'on' : ''} />)}</span>
    </span>
  );
}

function FeatureCard({ c, t }) {
  const vref = useRef(null);
  useEffect(() => {
    const v = vref.current;
    if (!v) return;
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) v.play().catch(() => {}); else v.pause(); }, { threshold: 0.25 });
    io.observe(v);
    return () => io.disconnect();
  }, [c.video]);
  return (
    <Link href={c.link || '/products'} className="hsr-card hsr-feature" style={{ background: t.head }}>
      {c.video ? (
        <video ref={vref} src={c.video} poster={c.image || undefined} muted loop playsInline preload="metadata" />
      ) : c.image ? (
        <>
          <img src={c.image} alt="" aria-hidden="true" className="hsr-fbg" loading="lazy" />
          <img src={c.image} alt={c.title || ''} className="hsr-ffit" loading="lazy" onError={(e) => { e.currentTarget.src = FALLBACK_IMG; }} />
        </>
      ) : <JarFilm />}
      {c.image && !c.video ? (
        <span className="hsr-ftext only">{c.cta && <span className="hsr-cta">{c.cta} →</span>}</span>
      ) : (
        <>
          <span className="hsr-fshade" />
          <span className="hsr-ftext" style={{ color: '#fff' }}>
            {c.badge && <span className="hsr-badge" style={{ background: '#F5A623', color: '#3b1408' }}>{c.badge}</span>}
            <b>{c.title}</b>
            {c.cta && <span className="hsr-cta">{c.cta} →</span>}
          </span>
        </>
      )}
    </Link>
  );
}


const FALLBACK_SHOWCASE = {
  enabled: true,
  title: "Amma's Favourites",
  tabs: [
    { label: 'Best sellers', source: 'bestsellers' }, { label: 'Fresh picks', source: 'fresh' }, { label: 'Most loved', source: 'loved' },
    { label: "Amma's specials", source: 'specials' }, { label: 'Art of Pairing', source: 'pairing' }, { label: 'Under ₹199', source: 'under', value: '199' },
    { label: 'Pickles', source: 'category', value: 'Pickles' }, { label: 'Podis', source: 'category', value: 'Powders' },
    { label: 'Snacks', source: 'category', value: 'Snacks' }, { label: 'Sweets', source: 'category', value: 'Sweets' },
  ],
};
const PETAL_COLORS = ['#0f7a86', '#c4603a', '#2f7a52', '#8b2a1c', '#d4751a'];

// Big product section: round-picture tabs + large bowl photos on a flower, like the Products page
function Showcase({ sc, pick, web, cart }) {
  const tabs = (sc.tabs || []).filter((t) => t.label);
  const lists = tabs.map((t) => pick(t, 12));
  const first = Math.max(0, lists.findIndex((l) => l.length));
  const [i, setI] = useState(first);
  const idx = lists[i]?.length ? i : first;
  const items = lists[idx] || [];
  if (!items.length) return null;
  const t = tabs[idx];
  const seeAll = t?.source === 'category' ? catHref(t.value) : t?.source === 'pairing' ? '/pairing' : t?.source === 'combo' ? '/combo-box' : '/products#shop';
  return (
    <div className="hss">
      <h2 className="hss-title"><span>🎉</span>{sc.title || "Amma's Favourites"}<span>🎉</span></h2>
      <div className="hss-tabbar">
        <div className="hss-tabs">
          {tabs.map((x, k) => lists[k].length ? (
            <button key={k} onClick={() => setI(k)} className={k === idx ? 'on' : ''}>
              <img src={photoFor(web, lists[k][0].name, lists[k][0].image)} alt="" onError={(e) => { e.currentTarget.src = FALLBACK_IMG; }} />
              <span>{x.label}</span>
            </button>
          ) : null)}
        </div>
      </div>
      <div className="hss-wrap">
        <Rail>
          {items.map((p, k) => <BowlCard key={tabs[idx].label + p.name} p={p} web={web} cart={cart} color={PETAL_COLORS[k % PETAL_COLORS.length]} />)}
        </Rail>
        <div style={{ textAlign: 'center' }}><Link href={seeAll} className="hsr-all">View all {t?.label} →</Link></div>
      </div>
    </div>
  );
}

function Flower({ color }) {
  return (
    <svg viewBox="0 0 200 200" className="hss-flower" aria-hidden="true">
      {Array.from({ length: 12 }).map((_, k) => (
        <ellipse key={k} cx="100" cy="38" rx="22" ry="40" transform={`rotate(${k * 30} 100 100)`} fill={color} />
      ))}
      <circle cx="100" cy="100" r="62" fill={color} />
      <circle cx="100" cy="100" r="82" fill="none" stroke="#fff" strokeOpacity=".5" strokeWidth="2" strokeDasharray="5 9" />
    </svg>
  );
}

function BowlCard({ p, web, cart, color }) {
  const vs = (p.variants || []).filter((v) => v.price > 0);
  const inStock = vs.filter((v) => v.inStock);
  const [sel, setSel] = useState((inStock[0] || vs[0]).label);
  const v = vs.find((x) => x.label === sel) || vs[0];
  const item = cartItem(p, v, web);
  const line = cart.find((x) => lineKey(x) === lineKey(item));
  const off = offPct(v);
  const href = p.href || productHref(p);
  const feats = (p.features || []).slice(0, 2);
  return (
    <article className="hss-card" style={{ '--pc': color }}>
      <Link href={href} className="hss-pic">
        <Flower color={color} />
        {p.image2 ? (
          <>
            <img src={p.image} alt={p.a?.name || ''} loading="lazy" className="hss-pair a" onError={(e) => { e.currentTarget.src = FALLBACK_IMG; }} />
            <img src={p.image2} alt={p.b?.name || ''} loading="lazy" className="hss-pair b" onError={(e) => { e.currentTarget.src = FALLBACK_IMG; }} />
          </>
        ) : <img src={photoFor(web, p.name, p.image)} alt={p.name} loading="lazy" onError={(e) => { e.currentTarget.src = FALLBACK_IMG; }} />}
        {off > 0 && <span className="hss-off">{off}% OFF</span>}
      </Link>
      <Link href={href} className="hss-name">{p.name}</Link>
      {feats.length > 0 && <ul className="hss-feats">{feats.map((f) => <li key={f}>{f}</li>)}</ul>}
      {vs.length > 1 && (
        <div className="hss-sizes">
          {vs.map((x) => <button key={x.label} disabled={!x.inStock} className={x.label === v.label ? 'on' : ''} onClick={() => setSel(x.label)}>{x.label}</button>)}
        </div>
      )}
      <div className="hss-buy">
        <div className="hss-price"><b>{rupees(v.price)}</b>{v.mrp > v.price && <s>{rupees(v.mrp)}</s>}</div>
        {p.kind === 'combo' ? <Link href="/combo-box" className="hsr-add" style={{ textDecoration: 'none' }}>BUILD BOX</Link> : !v.inStock ? <span className="hss-sold">Sold out</span> : line ? (
          <div className="hsr-step">
            <button onClick={() => setQty(lineKey(line), line.qty - 1)} aria-label="Less">−</button>
            <span>{line.qty}</span>
            <button onClick={() => setQty(lineKey(line), line.qty + 1)} aria-label="More">+</button>
          </div>
        ) : <button className="hsr-add" onClick={() => addToCart(item)}>ADD</button>}
      </div>
    </article>
  );
}

function OfferBar({ bar }) {
  const end = bar.endsAt ? Date.parse(bar.endsAt) : 0;
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => { if (!end) return; const id = setInterval(() => setNow(Date.now()), 1000); return () => clearInterval(id); }, [end]);
  const left = end ? end - now : 1;
  if (left <= 0) return null;
  const s = Math.floor(left / 1000);
  const d = Math.floor(s / 86400);
  const p = (n) => String(n).padStart(2, '0');
  const clock = `${d ? d + 'd ' : ''}${p(Math.floor((s % 86400) / 3600))}:${p(Math.floor((s % 3600) / 60))}:${p(s % 60)}`;
  const inner = (
    <>
      <span>🔥 {bar.text}</span>
      {end > 0 && <span className="hsr-clock"><small>Ends in</small><b suppressHydrationWarning>{clock}</b></span>}
    </>
  );
  return bar.link ? <Link href={bar.link} className="hsr-bar">{inner}</Link> : <div className="hsr-bar">{inner}</div>;
}

const CSS = `
.hsr{background:linear-gradient(180deg,#fdf3e3 0%,#fff9f0 100%);padding:0 0 clamp(40px,6vw,72px);font-family:"Inter",system-ui,sans-serif;position:relative;z-index:2}
.hsr-bar{display:flex;justify-content:center;align-items:center;gap:14px;flex-wrap:wrap;background:#1f3d2b;color:#fff;padding:10px 16px;font-weight:700;font-size:15px;text-decoration:none}
.hsr-clock{display:inline-flex;align-items:center;gap:8px}.hsr-clock small{opacity:.85;font-weight:600}
.hsr-clock b{background:#e53935;padding:4px 10px;border-radius:8px;font-variant-numeric:tabular-nums;letter-spacing:.04em}
.hsr-wrap{max-width:1400px;margin:0 auto;padding:10px clamp(14px,3vw,32px) 0}
.hsr-head{display:flex;justify-content:space-between;align-items:center;gap:12px;margin-bottom:10px;flex-wrap:wrap}
.hsr-eyebrow{color:#c4603a;font-weight:900;letter-spacing:.2em;font-size:12px}
.hsr-head h2{font-family:'Oswald','Bebas Neue',system-ui,sans-serif;font-size:clamp(24px,2.6vw,36px);line-height:1;margin:4px 0 4px;color:#3b1408;text-transform:uppercase;letter-spacing:.01em}
.hsr-head p{margin:0;color:#7a4a35;font-size:14px}
.hsr-all{font-weight:800;color:#8b2a1c;text-decoration:none;border:2px solid #8b2a1c;border-radius:999px;padding:6px 16px;font-size:14px;white-space:nowrap;transition:.2s}
.hsr-all:hover{background:#8b2a1c;color:#fff}
.hsr-railbox{position:relative}
.hsr-rail{display:flex;gap:18px;overflow-x:auto;scroll-snap-type:x mandatory;padding:6px 4px 18px;scrollbar-width:none;-webkit-overflow-scrolling:touch}
.hsr-rail::-webkit-scrollbar{display:none}
.hsr-arrow{position:absolute;top:44%;z-index:5;width:46px;height:46px;border-radius:50%;border:0;background:#fff;color:#3b1408;font-size:28px;line-height:1;box-shadow:0 6px 20px rgba(59,20,8,.22);cursor:pointer;transition:transform .2s}
.hsr-arrow:hover{transform:scale(1.08)}.hsr-arrow.l{left:-10px}.hsr-arrow.r{right:-10px}
.hsr-card{flex:0 0 calc((100% - 54px) / 4);min-width:0;height:clamp(340px,calc(100vh - 250px),470px);scroll-snap-align:start;border-radius:22px;overflow:hidden;box-shadow:0 10px 30px rgba(90,26,18,.10);display:flex;flex-direction:column;text-decoration:none;color:inherit;transition:transform .25s ease,box-shadow .25s ease;animation:hsrIn .5s ease both}
.hsr-card:hover{transform:translateY(-4px);box-shadow:0 18px 40px rgba(90,26,18,.16)}
@keyframes hsrIn{from{opacity:0;transform:translateY(14px)}to{opacity:1;transform:none}}
.hsr-chead{position:relative;padding:10px 16px 10px;overflow:hidden;min-height:64px;display:flex;flex-direction:column;justify-content:flex-end}
.hsr-glow{position:absolute;right:-40px;top:-40px;width:140px;height:140px;border-radius:50%;background:rgba(255,255,255,.14)}
.hsr-chead h3{color:inherit;margin:6px 0 0;font-family:'Oswald','Bebas Neue',system-ui,sans-serif;font-size:clamp(20px,1.7vw,25px);line-height:1.05;text-transform:uppercase;letter-spacing:.01em;position:relative}
.hsr-badge{align-self:flex-start;font-size:11px;font-weight:800;letter-spacing:.08em;text-transform:uppercase;padding:4px 10px;border-radius:999px;position:relative}
.hsr-tabs{display:flex;gap:6px;padding:10px 14px 2px;overflow-x:auto;scrollbar-width:none}
.hsr-tabs::-webkit-scrollbar{display:none}
.hsr-tabs button{flex:0 0 auto;border:1.5px solid #8b2a1c;color:#8b2a1c;background:#fff;border-radius:10px;padding:5px 10px;font-weight:800;font-size:12px;cursor:pointer;transition:.2s}
.hsr-tabs button.on{color:#fff}
.hsr-list{list-style:none;margin:0;padding:4px 14px;flex:1;min-height:0;overflow-y:auto;scrollbar-width:thin;scrollbar-color:rgba(139,42,28,.25) transparent}
.hsr-row{display:grid;grid-template-columns:52px 1fr auto;gap:10px;align-items:center;padding:5px 0;border-bottom:1px dashed rgba(139,42,28,.15)}
.hsr-row:last-child{border-bottom:0}
.hsr-img{position:relative;width:52px;height:52px;border-radius:12px;overflow:hidden;background:#f6e8d4;display:block}
.hsr-img img{width:100%;height:100%;object-fit:cover;transition:transform .35s}
.hsr-row:hover .hsr-img img{transform:scale(1.07)}
.hsr-off{position:absolute;left:0;top:0;background:#c62828;color:#fff;font-size:9px;line-height:1;font-weight:900;padding:3px 5px;border-bottom-right-radius:7px;white-space:nowrap;letter-spacing:.02em}
.hsr-info{min-width:0}
.hsr-name{display:block;color:#2b1308;font-weight:700;font-size:14px;line-height:1.2;text-decoration:none;overflow:hidden;text-overflow:ellipsis;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical}
.hsr-name:hover{color:#8b2a1c}
.hsr-price{display:flex;align-items:baseline;gap:6px;margin-top:3px;flex-wrap:nowrap;white-space:nowrap;overflow:hidden}
.hsr-price b{font-size:15px;color:#2b1308}.hsr-price s{color:#9a8579;font-size:12px}.hsr-price span{overflow:hidden;text-overflow:ellipsis;font-size:11px;color:#8a6a5a;background:#f6e8d4;padding:1px 6px;border-radius:6px}
.hsr-sizes{display:flex;flex-wrap:wrap;gap:6px;margin-top:8px}
.hsr-sizes button{border:1px solid #c4603a;background:#fff;color:#8b2a1c;font-size:12px;font-weight:700;border-radius:8px;padding:5px 8px;cursor:pointer}
.hsr-sizes button:hover:not(:disabled){background:#c4603a;color:#fff}.hsr-sizes button:disabled{opacity:.45;cursor:not-allowed}
.hsr-act{display:flex;flex-direction:column;align-items:center;gap:3px}
.hsr-act small{font-size:10px;color:#8a6a5a}
.hsr-add{position:relative;min-width:64px;border:2px solid #1f5a3d;color:#1f5a3d;background:#fff;border-radius:10px;padding:5px 10px;font-weight:900;font-size:13px;letter-spacing:.04em;cursor:pointer;transition:.2s}
.hsr-add:hover{background:#1f5a3d;color:#fff}
.hsr-add i{position:absolute;top:-8px;right:-8px;background:#1f5a3d;color:#fff;font-style:normal;font-size:10px;width:18px;height:18px;border-radius:50%;display:grid;place-items:center;border:2px solid #fff}
.hsr-step{display:flex;align-items:center;background:#1f5a3d;border-radius:10px;overflow:hidden;min-width:64px}
.hsr-step button{border:0;background:transparent;color:#fff;width:26px;height:34px;font-size:18px;font-weight:800;cursor:pointer}
.hsr-step span{color:#fff;font-weight:800;min-width:22px;text-align:center}
.hsr-see{display:block;text-align:center;padding:8px 0 12px;color:#8b2a1c;font-weight:800;text-decoration:none}
.hsr-see:hover{text-decoration:underline}
.hsr-tiles{display:grid;grid-template-columns:repeat(2,1fr);grid-auto-rows:1fr;gap:10px;padding:12px;flex:1;min-height:0}
.hsr-tiles.g2{grid-template-columns:repeat(2,1fr)}
.hsr-tile{display:flex;min-height:0;flex-direction:column;border-radius:14px;overflow:hidden;background:linear-gradient(180deg,#fde9cf,#f8d9b0);text-decoration:none;transition:transform .2s}
.hsr-tile:hover{transform:translateY(-3px)}
.hsr-tl{padding:6px 6px 2px;text-align:center;color:#8b2a1c;font-weight:800;font-size:13px;line-height:1.15;min-height:28px;display:grid;place-items:center}
.hsr-ti{flex:1;min-height:0;overflow:hidden;display:block}
.hsr-ti img{width:100%;height:100%;object-fit:cover}
.hsr-tn{background:#8b2a1c;color:#fff;text-align:center;font-size:11px;font-weight:800;padding:6px 4px}
.hsr-card.hsr-feature{position:relative;min-height:0;justify-content:flex-end}
.hsr-feature>img,.hsr-feature>video{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;transition:transform .6s}
.hsr-feature:hover>img,.hsr-feature:hover>video{transform:scale(1.04)}
.hsr-fshade{position:absolute;inset:0;background:linear-gradient(180deg,rgba(0,0,0,0) 40%,rgba(40,10,4,.78) 100%)}
.hsr-ftext{position:relative;padding:16px 18px;display:flex;flex-direction:column;gap:8px}
.hsr-ftext b{font-family:'Oswald','Bebas Neue',system-ui,sans-serif;font-size:clamp(18px,1.5vw,24px);line-height:1;text-transform:uppercase}
.hsr-cta{align-self:flex-start;background:#F5A623;color:#3b1408;font-weight:900;padding:7px 14px;border-radius:999px;font-size:13px}
.hsr-film{position:absolute;inset:0;overflow:hidden;transition:background .9s ease;display:block}
.hsr-fshape{position:absolute;left:50%;top:44%;width:120%;max-width:520px;transform:translate(-50%,-50%);animation:hsrSpin 26s linear infinite}
@keyframes hsrSpin{to{transform:translate(-50%,-50%) rotate(360deg)}}
.hsr-ftitle{position:absolute;top:22px;left:0;right:0;text-align:center;font-family:'Oswald','Bebas Neue',system-ui,sans-serif;font-weight:700;color:#fff8ed;font-size:clamp(18px,1.6vw,26px);line-height:1;letter-spacing:.01em;animation:hsrTitle .8s cubic-bezier(.2,.8,.2,1) both;padding:0 14px}
@keyframes hsrTitle{from{opacity:0;transform:translateY(-18px) scale(.94)}to{opacity:1;transform:none}}
.hsr-fjar{position:absolute;left:50%;top:46%;right:auto;bottom:auto;width:56%;height:auto;max-height:46%;object-fit:contain;transform:translate(-50%,-50%);filter:drop-shadow(0 24px 30px rgba(0,0,0,.35));animation:hsrJar 3.2s ease both}
@keyframes hsrJar{0%{opacity:0;transform:translate(-50%,-30%) scale(.7) rotate(-8deg)}14%{opacity:1;transform:translate(-50%,-50%) scale(1.04) rotate(2deg)}22%{transform:translate(-50%,-50%) scale(1) rotate(0)}55%{transform:translate(-50%,-53%) scale(1)}88%{opacity:1;transform:translate(-50%,-50%) scale(1)}100%{opacity:0;transform:translate(-50%,-50%) scale(.92)}}
.hsr-spark{position:absolute;color:#F5C451;font-size:30px;animation:hsrTw 2.4s ease-in-out infinite;text-shadow:0 0 14px rgba(245,196,81,.7)}
.hsr-spark.s0{left:12%;top:30%}.hsr-spark.s1{right:12%;top:26%;font-size:40px;animation-delay:.6s}.hsr-spark.s2{left:16%;top:62%;color:#fff3e0;animation-delay:1.2s}.hsr-spark.s3{right:16%;top:58%;color:#fff3e0;font-size:24px;animation-delay:1.8s}
@keyframes hsrTw{0%,100%{opacity:.35;transform:scale(.7) rotate(0)}50%{opacity:1;transform:scale(1.15) rotate(20deg)}}
.hsr-fdots{position:absolute;left:0;right:0;top:calc(46% + 31%);display:flex;justify-content:center;gap:6px}
.hsr-fdots i{width:7px;height:7px;border-radius:99px;background:rgba(255,255,255,.45);transition:width .3s}.hsr-fdots i.on{width:22px;background:#fff}
.hsr-feature:hover .hsr-fjar{transform:translate(-50%,-50%)}
.hss{margin-top:clamp(40px,6vw,72px)}
.hss-title{display:flex;justify-content:center;align-items:center;gap:14px;font-family:'Playfair Display',Georgia,serif;font-weight:800;font-size:clamp(28px,3.6vw,44px);color:#2b1308;margin:0 0 18px;padding:0 16px;text-align:center}
.hss-title span{font-size:.8em}
.hss-tabbar{background:linear-gradient(180deg,#fdebc8,#fbe2b4);border-top:1px solid #f0d29c;border-bottom:1px solid #f0d29c}
.hss-tabs{max-width:1400px;margin:0 auto;display:flex;gap:10px;overflow-x:auto;padding:12px clamp(14px,3vw,32px);scrollbar-width:none}
.hss-tabs::-webkit-scrollbar{display:none}
.hss-tabs button{flex:0 0 auto;display:flex;align-items:center;gap:10px;background:#fff8ec;border:1.5px solid #ecd2a6;border-radius:16px;padding:7px 16px 7px 7px;font-weight:800;font-size:15px;color:#2b1308;cursor:pointer;transition:.2s}
.hss-tabs button img{width:42px;height:42px;border-radius:50%;object-fit:cover;background:#f6e8d4;border:2px solid #fff;box-shadow:0 2px 6px rgba(0,0,0,.12)}
.hss-tabs button:hover{border-color:#c4603a}
.hss-tabs button.on{background:#fff;border-color:#8b2a1c;box-shadow:0 6px 16px rgba(139,42,28,.18);transform:translateY(-2px)}
.hss-wrap{max-width:1400px;margin:0 auto;padding:26px clamp(14px,3vw,32px) 0}
.hss-card{flex:0 0 clamp(250px,21vw,300px);scroll-snap-align:start;display:flex;flex-direction:column;text-align:center;animation:hsrIn .5s ease both}
.hss-pic{position:relative;display:block;aspect-ratio:1/1;margin-bottom:10px}
.hss-flower{position:absolute;inset:4%;width:92%;height:92%;opacity:.13;transition:opacity .4s,transform 1.2s cubic-bezier(.2,.8,.2,1)}
.hss-card:hover .hss-flower{opacity:1;transform:rotate(30deg)}
.hss-pic img{position:absolute;left:12%;top:12%;width:76%;height:76%;object-fit:contain;filter:drop-shadow(0 14px 18px rgba(80,40,10,.25));transition:transform .4s}
.hss-card:hover .hss-pic img{transform:scale(1.06) translateY(-4px)}
.hss-off{position:absolute;left:6%;top:6%;background:#c62828;color:#fff;font-weight:900;font-size:12px;padding:4px 10px;border-radius:999px;box-shadow:0 4px 10px rgba(198,40,40,.3)}
.hss-name{font-family:'Playfair Display',Georgia,serif;font-weight:800;font-size:21px;color:#1c0d05;text-decoration:none;line-height:1.2;min-height:2.4em;display:flex;align-items:center;justify-content:center}
.hss-name:hover{color:var(--pc)}
.hss-feats{list-style:none;margin:6px 0 0;padding:0;font-size:13px;color:#5d4537}
.hss-feats li::before{content:'✓ ';color:#2f7a52;font-weight:900}
.hss-sizes{display:flex;justify-content:center;flex-wrap:wrap;gap:6px;margin-top:10px}
.hss-sizes button{border:1.5px solid #e2c9a3;background:#fff;border-radius:8px;padding:4px 10px;font-size:12px;font-weight:700;color:#5a1a12;cursor:pointer}
.hss-sizes button.on{border-color:#8b2a1c;background:#8b2a1c;color:#fff}.hss-sizes button:disabled{opacity:.4;text-decoration:line-through}
.hss-buy{display:flex;justify-content:space-between;align-items:center;gap:10px;margin-top:12px;padding:10px 12px;background:#fff;border:1px solid #f0dcc0;border-radius:14px}
.hss-price{display:flex;align-items:baseline;gap:6px}.hss-price b{font-size:19px;color:#1c0d05}.hss-price s{font-size:13px;color:#9a8579}
.hss-sold{font-size:12px;font-weight:800;color:#9a8579}
.hsr-top{padding-top:124px}
.hsr-img img.half{position:absolute;left:0;top:0;width:62%;height:100%;object-fit:cover}.hsr-img img.half.b{left:auto;right:0;border-left:2px solid #fff}
.hss-pic img.hss-pair{width:54%;height:54%;top:24%}.hss-pic img.hss-pair.a{left:6%}.hss-pic img.hss-pair.b{left:40%;top:30%}
.hsr-feature>img.hsr-fbg{object-fit:cover;filter:blur(18px) saturate(1.2);transform:scale(1.15)}.hsr-feature>img.hsr-ffit{object-fit:contain}.hsr-feature:hover>img.hsr-fbg{transform:scale(1.15)}.hsr-ftext.only{align-items:center;padding-bottom:16px}.hsr-ftext.only .hsr-cta{align-self:center;box-shadow:0 8px 20px rgba(0,0,0,.3)}
.hsr-banner{overflow:hidden;flex:0 0 auto;line-height:0}.hsr-banner img{width:100%;height:auto;display:block}
.hom-back{position:fixed;inset:0;z-index:9999;background:rgba(30,12,4,.55);display:flex;align-items:center;justify-content:center;padding:16px;animation:homFade .2s ease;font-family:"Inter",system-ui,sans-serif}
@keyframes homFade{from{opacity:0}to{opacity:1}}
.hom{background:#fff;border-radius:22px;width:min(760px,100%);max-height:88vh;overflow:auto;padding:22px;box-shadow:0 30px 80px rgba(0,0,0,.35);animation:homUp .25s cubic-bezier(.2,.8,.2,1)}
@keyframes homUp{from{transform:translateY(24px);opacity:0}to{transform:none;opacity:1}}
.hom-head{display:flex;justify-content:space-between;align-items:flex-start;gap:12px;margin-bottom:16px}
.hom-head h3{margin:0;font-size:22px;font-weight:800;color:#1c0d05}.hom-head p{margin:4px 0 0;color:#7a6457;font-size:14px}
.hom-x{width:42px;height:42px;border-radius:50%;border:0;background:#f4ece4;font-size:18px;cursor:pointer;flex:0 0 auto}.hom-x:hover{background:#ead9c9}
.hom-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(200px,1fr));gap:14px}
.hom-card{border:1px solid #eedfcf;border-radius:16px;overflow:hidden;background:#fff;transition:box-shadow .2s}
.hom-card:hover{box-shadow:0 10px 26px rgba(90,26,18,.12)}.hom-card.out{opacity:.6}
.hom-pic{position:relative;aspect-ratio:1/1;background:radial-gradient(circle at 50% 45%,#fff7ea,#f3dfc4)}
.hom-pic img{position:absolute;inset:8%;width:84%;height:84%;object-fit:contain}
.hom-pic img.half{inset:auto;top:14%;width:52%;height:66%}.hom-pic img.half:not(.b){left:4%}.hom-pic img.half.b{right:4%}
.hom-off{position:absolute;left:10px;top:10px;background:#c62828;color:#fff;font-weight:900;font-size:12px;padding:4px 9px;border-radius:8px}
.hom-btn{position:absolute;right:10px;bottom:10px}
.hom-btn .hsr-add{background:#fff;min-width:96px;padding:8px 14px;font-size:14px;box-shadow:0 4px 12px rgba(0,0,0,.12)}
.hom-btn .hsr-add:hover{background:#1f5a3d}.hom-btn .hsr-step{min-width:96px}
.hom-sold{background:#fff;border-radius:10px;padding:7px 12px;font-weight:800;font-size:13px;color:#8a6a5a}
.hom-info{padding:12px 14px 14px}
.hom-size{font-size:15px;color:#2b1308}
.hom-price{display:flex;align-items:baseline;gap:8px;margin-top:4px}.hom-price b{font-size:19px;color:#1c0d05}.hom-price s{font-size:13px;color:#9a8579}
.hom-save{margin-top:10px;background:#e8f3ea;color:#1f5a3d;font-weight:800;font-size:13px;padding:7px 10px;border-radius:8px}
.hom-cart{display:block;text-align:center;margin-top:16px;background:#8b2a1c;color:#fff;font-weight:800;padding:12px;border-radius:12px;text-decoration:none}
@media (max-width:520px){.hom{padding:16px;border-radius:18px}.hom-grid{grid-template-columns:1fr 1fr;gap:10px}.hom-btn .hsr-add,.hom-btn .hsr-step{min-width:74px}.hom-head h3{font-size:18px}}
@media (max-width:1180px){.hsr-card{flex-basis:calc((100% - 36px) / 3)}}
@media (max-width:900px){.hsr-card{flex-basis:calc((100% - 18px) / 2)}}
@media (max-width:768px){
  .hsr-top{padding-top:96px}
  .hss-card{flex-basis:72vw}
  .hss-tabs button{font-size:13px;padding:5px 12px 5px 5px}
  .hss-tabs button img{width:34px;height:34px}
  .hsr-card{flex-basis:86%;height:auto;max-height:none}
  .hsr-card.hsr-feature{height:380px}
  .hsr-list{overflow:visible}
  .hsr-arrow{display:none}

  .hsr-all{padding:7px 14px;font-size:14px}
  .hsr-bar{font-size:13px;gap:8px}
}
@media (prefers-reduced-motion:reduce){.hsr-fshape,.hsr-spark,.hsr-fjar,.hsr-ftitle{animation:none!important}.hsr-card{animation:none}.hsr-card,.hsr-img img,.hsr-feature>img,.hsr-feature>video{transition:none}}
`;
