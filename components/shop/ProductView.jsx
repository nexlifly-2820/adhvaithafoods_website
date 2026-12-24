'use client';
// The interactive part of a product page: photos, sizes, price, add to cart / buy now, delivery check,
// pairings and similar products. Same sizes & prices as the app (Admin → Products).
import { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Check, ShoppingBag, Heart, Minus, Plus, ShieldCheck, Truck, RotateCcw, PackageCheck, MapPin, ChevronRight, ChevronLeft, ChevronDown, ChevronUp, Leaf, Clock, Sun, Home, Star, BadgeCheck, Bell, Play, Link2, MessageCircle, Phone, Camera, Send } from 'lucide-react';
import EmojiIcon from './EmojiIcon';
import OptionsModal from './OptionsModal';
import ShopShell from './ShopShell';
import { useShop, loadCatalog, findShopProduct, addToCart, setQty, lineKey, rupees, toggleWish, inWish, api } from './shopStore';
import { useWebProducts, useBundles, useShopSettings, useContactInfo, slugify, productHref, photoFor, checkPincode, fmtDate, FALLBACK_IMG } from './shopKit';
import LotusSvg from './LotusBg';
import DeliveryETA from './DeliveryETA';

const font = '"Inter", system-ui, sans-serif';
const PIN_KEY = 'aj_web_pin';
// maker details shown on every product page (Legal Metrology: name & address of the maker, country of origin, customer care).
// Phone, email and address come from Admin → Website → Contact; these are the same details as the footer.
const MAKER = { address: 'Plot No. 261, Survey No. 1, 9, Deshmukhi Road, Deshmukhi, Yadadri Bhuvanagiri, Telangana – 508284', phone: '+91 93939 34200', email: 'adhvaithafoods6@gmail.com', fssai: '23626046000228' };

// spice level icon (drawn, not an emoji)
function ChilliIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M14.6 6.6C17.4 6.2 19.6 8.4 19 11.4C18.2 15.4 13.6 19.6 7.4 21.2C5.6 21.7 4.4 21.4 4.2 20.8C4 20.2 5 19.6 6.4 18.8C9.8 16.8 11.8 13.8 12.6 10.6C13 8.6 13.4 6.8 14.6 6.6Z" fill="#D7261E" />
      <path d="M13.1 7.5C13.5 5.9 15.1 5 16.8 5.4C18 5.7 18.9 6.6 19.2 7.8C17.9 7 16.6 6.8 15.4 7.1C14.6 7.3 13.8 7.6 13.1 7.5Z" fill="#2E7D32" />
      <path d="M16.5 5.5C16.6 4.1 17.4 2.9 18.8 2.3" fill="none" stroke="#2E7D32" strokeWidth="1.7" strokeLinecap="round" />
    </svg>
  );
}

// small gold sparkle drawn on the photo card
function Spark() {
  return <svg viewBox="0 0 24 24" width="100%" height="100%" aria-hidden="true"><path d="M12 0c.7 6.2 5.8 11.3 12 12-6.2.7-11.3 5.8-12 12-.7-6.2-5.8-11.3-12-12C6.2 11.3 11.3 6.2 12 0Z" fill="currentColor" /></svg>;
}

// product group names as customers know them
const CAT_LABEL = { 'Prepared Foods': 'Pickles', 'Salts, spices, soups': 'Podis & Powders', 'Ready-to-eat savouries': 'Snacks', 'Indian Sweets & Snacks': 'Sweets', 'Groceries': 'Groceries' };

// "250g" → 250 g, "1kg" → 1000 g, "500ml" → 500 ml, "1L" → 1000 ml (used for the price per 100 g / 100 ml)
function packSize(label) {
  const m = /^\s*(\d+(?:\.\d+)?)\s*(kgs?|g|gms?|grams?|ml|l|ltrs?|litres?|liters?)\s*$/i.exec(String(label || ''));
  if (!m || !(parseFloat(m[1]) > 0)) return null;
  const n = parseFloat(m[1]);
  const u = m[2].toLowerCase();
  if (u.startsWith('k')) return { qty: n * 1000, unit: 'g' };
  if (u === 'ml') return { qty: n, unit: 'ml' };
  if (u.startsWith('l')) return { qty: n * 1000, unit: 'ml' };
  return { qty: n, unit: 'g' };
}
// size shown as "250 g", "1 kg", "1 L"
const sizeText = (label) => String(label || '').replace(/^\s*(\d+(?:\.\d+)?)\s*(kg|g|ml|l)\s*$/i, (_, n, u) => `${n} ${u.toLowerCase() === 'l' ? 'L' : u.toLowerCase()}`);
// price per 100 g: 63.6, 57.2, 120
const per100 = (n) => (n >= 100 ? Math.round(n) : Math.round(n * 10) / 10);

// price per 100 g for every size, the cheapest one ("Best value") and what it saves against the smallest pack
function unitPrices(variants) {
  const rows = variants.map((x) => ({ x, p: packSize(x.label) }));
  if (!rows.length || rows.some((r) => !r.p) || new Set(rows.map((r) => r.p.unit)).size > 1) return { per: {}, best: '', save: 0, unit: '' };
  const per = {};
  rows.forEach((r) => { per[r.x.label] = (r.x.price / r.p.qty) * 100; });
  let best = '';
  let save = 0;
  const live = rows.filter((r) => r.x.inStock);
  if (live.length > 1) {
    const sorted = [...live].sort((a, b) => per[a.x.label] - per[b.x.label]);
    const lo = sorted[0];
    if (per[lo.x.label] < per[sorted[sorted.length - 1].x.label] * 0.99) {
      best = lo.x.label;
      const small = [...rows].sort((a, b) => a.p.qty - b.p.qty)[0];
      if (small !== lo && lo.p.qty % small.p.qty === 0) {
        const s = Math.round((lo.p.qty / small.p.qty) * small.x.price - lo.x.price);
        if (s >= 1) save = s;
      }
    }
  }
  return { per, best, save, unit: rows[0].p.unit };
}

// the round stamp's ring text, repeated so it goes once around the circle
const ringText = (ring) => { const one = `${ring} • `; return one.repeat(Math.max(1, Math.round(270 / (one.length * 8)))); };

// short description under the name: two lines, "Read more" opens the rest
function Tagline({ text }) {
  const ref = useRef(null);
  const [open, setOpen] = useState(false);
  const [long, setLong] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el || open) return undefined;
    const check = () => setLong(el.scrollHeight > el.clientHeight + 2);
    check();
    window.addEventListener('resize', check);
    return () => window.removeEventListener('resize', check);
  }, [text, open]);
  return (
    <div className={`pv-descw${open ? ' open' : ''}`}>
      <p ref={ref} className="pv-desc">{text}</p>
      {(long || open) && <button type="button" className="pv-more" onClick={() => setOpen(!open)} aria-expanded={open}>{open ? 'Show less' : 'Read more'}</button>}
    </div>
  );
}

// one bold colour per product page (Admin colour → else a colour that suits the product)
// every product page gets its own colour [background, darker splash]
const PRODUCT_COLORS = {
  'bellam-avakaya': ['#C8401E', '#8E2810'], 'mango-pickle': ['#E07B12', '#A4550A'], 'maagaya-pickle': ['#E07B12', '#A4550A'],
  'gongura-pickle': ['#2E6930', '#1C4A1F'], 'allam-velluli-pickle': ['#B5651D', '#7C4210'], 'allam-avakaya': ['#9C4A1A', '#6A2E0E'],
  'usiri-pickle': ['#6B8E23', '#4A6516'], 'usirikaya-pickle': ['#6B8E23', '#4A6516'], 'lemon-pickle': ['#E8B10E', '#B48606'],
  'pandu-mirchi': ['#C43424', '#8A1F14'], 'pandu-mirapakaya': ['#C43424', '#8A1F14'], 'tomato-pickle': ['#D9453B', '#9E2B23'],
  'uppava': ['#7A5230', '#53361D'],
  'idli-karam-podi': ['#B8312F', '#7F1E1C'], 'special-idli-karam': ['#B8312F', '#7F1E1C'], 'special-idli-karam-podi': ['#B8312F', '#7F1E1C'],
  'allam-velluli-karam-podi': ['#A0522D', '#6E361C'], 'allam-velluli-karam': ['#A0522D', '#6E361C'],
  'karvepaku-karam-podi': ['#3F6B3A', '#284826'], 'karvepaku-karam': ['#3F6B3A', '#284826'],
  'munagaku-karam-podi': ['#557A2E', '#3A541E'], 'munagaku-karam': ['#557A2E', '#3A541E'], 'munagaku-powder': ['#557A2E', '#3A541E'],
  'kura-karam-podi': ['#8B2F1C', '#5E1E11'], 'special-kura-karam': ['#8B2F1C', '#5E1E11'], 'special-kura-karam-podi': ['#8B2F1C', '#5E1E11'],
  'putnala-karam-podi': ['#C99A3C', '#957026'], 'putnala-karam': ['#C99A3C', '#957026'], 'menthi-podi': ['#8F7A2A', '#62531A'],
  'sambhar-masala': ['#B4532A', '#7C381A'], 'garam-masala': ['#5C2E1F', '#3D1D13'], 'chicken-masala': ['#A63A1E', '#712612'],
  'mutton-masala': ['#7B2D26', '#521C17'], 'mutton-masala-powder': ['#7B2D26', '#521C17'], 'daniya-powder': ['#7D8C3C', '#576228'],
  'haldi-powder': ['#E0A80E', '#A97E06'], 'biryani-masala': ['#8A3B12', '#5E270A'], 'mirchi-powder': ['#C0281E', '#861A13'],
  'aamchur-powder': ['#C9A227', '#937517'], 'all-powder': ['#9B3A22', '#6A2716'], 'kandi-podi': ['#A86A2C', '#74481B'],
  'chakinalu': ['#D2862B', '#9A6019'], 'chakralu': ['#D2862B', '#9A6019'], 'khara-mixture': ['#C1561E', '#873B12'],
  'karam-janthukalu': ['#B9402A', '#80291A'], 'allu-chips': ['#E3A32B', '#AA7819'], 'bundhi': ['#D9701E', '#9F4F12'],
  'onion-whills': ['#9C4F8B', '#6C3560'], 'nuvvula-papad': ['#B98E4E', '#866535'], 'rice-papad': ['#C7A46A', '#937646'],
  'tomato-chilli-papad': ['#CF3E33', '#952A22'], 'muthyala-chudwa': ['#C9862E', '#93611C'], 'chakodi': ['#B8742A', '#86531A'],
  'makha-chips': ['#7E6A9E', '#58496F'], 'masala-murmura': ['#D08A2E', '#985F1C'], 'all-snacks': ['#C2621E', '#884312'],
  'chekkalu': ['#C27A2B', '#8D561A'], 'kaju-mixture': ['#B0702E', '#7C4E1D'],
  'sunnunda-laddu': ['#8E5A2B', '#613D1B'], 'dry-fruits-laddu': ['#7A3E2E', '#532A1F'], 'gondh-laddu': ['#B07A3A', '#7E5626'],
  'kova-gulab-jamun': ['#8C2F39', '#601F27'], 'kova-gulam-jamun': ['#8C2F39', '#601F27'], 'millets-laddu': ['#9A7B3F', '#6C5629'],
  'palli-patti': ['#B5763A', '#825325'], 'thill-patti': ['#A88A55', '#78623A'], 'sweet-chekki': ['#C08A3E', '#8C6328'],
  'ariselu': ['#9B4E2A', '#6B351B'],
};
// any product not listed gets a stable colour from this set
const FALLBACK_COLORS = [['#C8401E', '#8E2810'], ['#2E6930', '#1C4A1F'], ['#8B261C', '#5C150F'], ['#B5651D', '#7C4210'], ['#A8326E', '#6E1C48'], ['#1F6F8B', '#134C61'], ['#6B4BA1', '#473170'], ['#D9661E', '#9E4410'], ['#3E7C59', '#28553C'], ['#9C3D54', '#6A2938']];
function hexLum(h) {
  const m = /^#?([0-9a-f]{6})$/i.exec(String(h || ''));
  if (!m) return 0;
  const n = parseInt(m[1], 16);
  const c = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; });
  return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
}
function pageTheme(name, info) {
  const k = slugify(name || '');
  let pair = PRODUCT_COLORS[k];
  if (!pair) {
    let h = 0;
    for (const ch of k) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
    pair = FALLBACK_COLORS[h % FALLBACK_COLORS.length];
  }
  let [bg, bg2] = pair;
  // a colour chosen in the admin (website colour) wins
  if (info?.webColor && /^#[0-9a-f]{6}$/i.test(info.webColor)) { bg = info.webColor; bg2 = info.webColor2 && /^#[0-9a-f]{6}$/i.test(info.webColor2) ? info.webColor2 : bg; }
  const light = hexLum(bg) > 0.42;
  return { bg, bg2, light, fg: light ? '#2b1308' : '#fffaf0', acc: light ? '#2b1308' : '#F5C451' };
}

export default function ProductView({ slug }) {
  const router = useRouter();
  const { catalog, cart, wish, hydrated } = useShop();
  const list = useWebProducts();
  const { data: bundles } = useBundles();
  const settings = useShopSettings();
  const contact = useContactInfo();
  const [reviews, setReviews] = useState(null);
  const [pick, setPick] = useState('');
  const [qty, setQ] = useState(1);
  const [img, setImg] = useState(0);
  const [added, setAdded] = useState(false);
  const touch = useRef(null);

  useEffect(() => { loadCatalog(); }, []);

  const product = useMemo(() => {
    const hit = (list || []).find((p) => slugify(p.name) === slug);
    if (hit) return hit;
    // not in the website list yet, but sold in the shop → still show its page
    const c = (catalog?.products || []).find((p) => slugify(p.name) === slug);
    if (!c) return null;
    const img = /^https?:\/\//.test(c.image || '') ? c.image : photoFor(list || [], c.name, '');
    return { name: c.name, img, images: [img], desc: c.description || '', category: '', variants: c.variants, shopCategory: c.category, shared: true };
  }, [list, slug, catalog]);
  const shop = useMemo(() => {
    if (!product) return null;
    if (product.shared && Array.isArray(product.variants)) return { name: product.name, category: product.shopCategory || '', variants: product.variants };
    return findShopProduct(catalog, product.name);
  }, [product, catalog]);

  // the full admin product (ingredients, shelf life, storage …) — same as the app shows
  const info = useMemo(() => (product ? findShopProduct(catalog, product.name) : null), [catalog, product]);
  useEffect(() => {
    if (!product) return;
    let on = true;
    api(`shop/reviews?product=${encodeURIComponent(product.name)}`).then(({ ok, data }) => on && setReviews(ok ? data : { count: 0, average: 0, dist: [0, 0, 0, 0, 0], items: [] }));
    return () => { on = false; };
  }, [product]);
  const theme = useMemo(() => pageTheme(product?.name, info), [product, info]);
  const stamp = useMemo(() => {
    const f = (info?.features || []).map((x) => x.toLowerCase());
    if (isGroc(info, product)) return { ring: 'CLEANED • SORTED • PACKED FRESH', big: '100%', small: 'NATURAL' };
    if (f.some((x) => x.includes('preserv'))) return { ring: 'NO PRESERVATIVES', big: '100%', small: 'VEG' };
    const sun = (info?.features || []).find((x) => /sun/i.test(x));
    if (sun) return { ring: sun.length <= 22 ? sun.toUpperCase() : 'SUN CURED', big: 'AMMA', small: 'RECIPE' };
    // made at our unit in Deshmukhi, Telangana, from Andhra family recipes
    return { ring: 'ANDHRA RECIPE • MADE IN DESHMUKHI', big: 'AMMA', small: 'RECIPE' };
  }, [info, product]);
  const groc = isGroc(info, product);
  const variants = (shop?.variants || []).filter((v) => v.price > 0);
  const v = variants.find((x) => x.label === pick) || variants.find((x) => x.inStock) || variants[0];
  const [extra, setExtra] = useState([]);
  // more pictures of the same product that already exist on the site (Ambhujakshi Specials photo, home-banner jar)
  useEffect(() => {
    if (!product) return;
    const k = slugify(product.name);
    const jar = /avakaya|maagaya|mango/.test(k) ? 'mango-avakaya.png' : /gongura/.test(k) ? 'gongura-pachadi-bottle.png' : /lemon|nimma|usiri/.test(k) ? 'lemon.png' : /kandi/.test(k) ? 'kandi-podi.png' : '';
    const cands = [`/images/specials/special_${k.replace(/-/g, '_')}.png`, jar && `/images/hero/${jar}`].filter(Boolean);
    let on = true;
    Promise.all(cands.map((src) => new Promise((ok) => { const im = new window.Image(); im.onload = () => ok(src); im.onerror = () => ok(null); im.src = src; })))
      .then((r) => on && setExtra(r.filter(Boolean)));
    return () => { on = false; };
  }, [product]);
  const photos = useMemo(() => {
    const arr = [...new Set([...(product?.images || []), product?.img, ...extra].filter(Boolean))];
    return arr.length ? arr : [FALLBACK_IMG];
  }, [product, extra]);
  // optional product video (website product "video" / admin product "video" link) shown as the last thumbnail
  const video = String(product?.video || info?.video || '').trim();
  const media = useMemo(() => [...photos.map((src) => ({ type: 'img', src })), ...(/^(https:\/\/|\/)/.test(video) ? [{ type: 'video', src: video }] : [])], [photos, video]);
  const go = (d) => setImg((i) => (i + d + media.length) % media.length);

  const shopOff = catalog?.shopEnabled === false;
  const absImg = (src) => (src && src.startsWith('/') && typeof window !== 'undefined' ? window.location.origin + src : src || '');
  const item = v && product ? { name: shop?.name || product.name, weight: v.label, price: v.price, category: shop?.category || '', image: absImg(product.img) } : null;
  const inCart = item ? cart.find((x) => lineKey(x) === lineKey(item)) : null;
  const off = v && v.mrp > v.price ? Math.round((1 - v.price / v.mrp) * 100) : 0;
  const units = unitPrices(variants);
  // buttons in the product colour; pale colours use the brand maroon so the white text stays readable
  const btnColor = theme.light ? '#7A1426' : theme.bg;
  const loved = hydrated && product ? inWish(wish, product.name) : false;

  const pairs = useMemo(() => {
    const n = slugify(product?.name);
    return (bundles?.pairing?.couples || []).filter((c) => slugify(c.a.name) === n || slugify(c.b.name) === n || n.includes(slugify(c.a.name)) || n.includes(slugify(c.b.name))).slice(0, 3);
  }, [bundles, product]);
  const similar = useMemo(() => (list || []).filter((p) => p !== product && p.category === product?.category).slice(0, 10), [list, product]);

  const add = (go) => {
    if (!item) return;
    if (inCart) setQty(lineKey(item), inCart.qty + qty);
    else addToCart(item, qty);
    if (go) { router.push('/checkout'); return; }
    setAdded(true);
    setTimeout(() => setAdded(false), 2200);
  };

  if (list === null || (!product && !catalog)) return <ShopShell><Skeleton /></ShopShell>;
  if (!product) {
    return (
      <ShopShell max={720}>
        <div style={{ textAlign: 'center', padding: '3rem 1rem' }}>
          
          <h1 style={{ fontFamily: 'Playfair Display, serif', fontWeight: 900, color: 'var(--rich-brown)', fontSize: '2rem', margin: '0.6rem 0' }}>We couldn’t find this product</h1>
          <p style={{ fontFamily: font, color: 'var(--aged-wood)' }}>It may have been renamed or is no longer available.</p>
          <Link href="/products#shop" className="pv-btn pv-primary" style={{ display: 'inline-flex', marginTop: '1.4rem' }}>Browse all products</Link>
        </div>
        <style>{css}</style>
      </ShopShell>
    );
  }

  const catLabel = product.category ? (CAT_LABEL[product.category] || product.category) : '';
  // small line above the name: what it is made with (Admin → product → highlight), else its group
  const kicker = String(info?.highlight || '').trim() || String(info?.categoryName || '').trim() || catLabel;
  const spice = Math.min(5, Math.max(0, Math.round(Number(info?.spice ?? product.spice) || 0)));
  // description under the name; a first sentence that only repeats the name is skipped
  const tagline = (() => {
    const d = String(product.desc || '').trim();
    const m = /^([^.!?]+[.!?])\s+([\s\S]+)$/.exec(d);
    if (m && m[1].trim().split(/\s+/).length <= 5 && m[1].toLowerCase().includes(String(product.name).toLowerCase())) return m[2].trim();
    return d;
  })();

  return (
    <ShopShell max={1180}>
      <div className={`pv-band${theme.light ? ' light' : ''}`} style={{ '--bg': theme.bg, '--bg2': theme.bg2, '--fg': theme.fg, '--acc': theme.acc, '--btn': btnColor }}>
      <div className="pv-band-in">
      <section className="pv-grid">
        {/* photos: one colour card per product, a gold lotus opens behind the bowl */}
        <div className="pv-gallery">
          <div className="pv-stage"
            onTouchStart={(e) => { touch.current = { x: e.touches[0].clientX, y: e.touches[0].clientY }; }}
            onTouchEnd={(e) => {
              // swipe left / right on the photo to see the next one
              const s = touch.current; touch.current = null;
              if (!s || media.length < 2) return;
              const dx = e.changedTouches[0].clientX - s.x; const dy = e.changedTouches[0].clientY - s.y;
              if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy) * 1.5) go(dx < 0 ? 1 : -1);
            }}>
            <LotusSvg key={slug} line light={theme.light} opening fit="card" className="pv-blob" />
            {['s1', 's2', 's3'].map((k) => <span key={k} className={`pv-spark ${k}`} aria-hidden><Spark /></span>)}
            {stamp && <span className="pv-stamp" aria-hidden><svg viewBox="0 0 120 120"><defs><path id="pvc" d="M60 60 m-44 0 a44 44 0 1 1 88 0 a44 44 0 1 1 -88 0" /></defs><circle cx="60" cy="60" r="58" /><circle className="in" cx="60" cy="60" r="31" /><text><textPath href="#pvc" textLength="270" lengthAdjust="spacing">{ringText(stamp.ring)}</textPath></text><g><text x="60" y="62" textAnchor="middle" className="big">{stamp.big}</text><text x="60" y="77" textAnchor="middle" className="sm">{stamp.small}</text></g></svg></span>}
            {media[img]?.type === 'video' ? (
              /youtube\.com|youtu\.be/.test(media[img].src) ? (
                <iframe className="pv-video" src={media[img].src.replace('watch?v=', 'embed/').replace('youtu.be/', 'www.youtube.com/embed/')} title={`${product.name} video`} allow="autoplay; encrypted-media" allowFullScreen />
              ) : <video className="pv-video" src={media[img].src} controls autoPlay muted playsInline />
            ) : (
              <img key={img} src={media[img]?.src || FALLBACK_IMG} alt={product.name} className="pv-hero" onError={(e) => { e.currentTarget.src = FALLBACK_IMG; }} />
            )}
            {product.badge && <span className="pv-badge">{product.badge}</span>}
            {spice > 0 && <span className="pv-chili pv-heat" role="img" aria-label={`Spice level ${spice} of 5`}><small aria-hidden>Spice</small>{[1, 2, 3, 4, 5].map((i) => <i key={i} aria-hidden className={i <= spice ? 'on' : ''}><ChilliIcon /></i>)}</span>}
            {media.length > 1 && (
              <>
                <button type="button" className="pv-arrow l" onClick={() => go(-1)} aria-label="Previous photo"><ChevronLeft size={22} /></button>
                <button type="button" className="pv-arrow r" onClick={() => go(1)} aria-label="Next photo"><ChevronRight size={22} /></button>
                {/* phones: small dots instead of the photo strip */}
                <div className="pv-dots" aria-hidden="true">{media.map((m, i) => <span key={m.src + i} className={i === img ? 'on' : ''} />)}</div>
              </>
            )}
          </div>
          {media.length > 1 && (
            <div className="pv-thumbs" role="tablist" aria-label="Product photos">
              {media.map((m, i) => (
                <button key={m.src + i} type="button" role="tab" aria-selected={i === img} onClick={() => setImg(i)} className={`pv-thumb${i === img ? ' on' : ''}${m.type === 'video' ? ' vid' : ''}`} aria-label={m.type === 'video' ? 'Video' : `Photo ${i + 1}`}>
                  {m.type === 'video' ? <><img src={photos[0]} alt="" /><span className="pv-play"><Play size={16} fill="currentColor" /></span></> : <img src={m.src} alt="" onError={(e) => { e.currentTarget.src = FALLBACK_IMG; }} />}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* details: everything needed to buy fits in the first screen */}
        <div className="pv-info">
          <nav aria-label="Breadcrumb" className="pv-crumbs">
            <Link href="/">Home</Link><ChevronRight size={14} />
            <Link href="/products#shop">Products</Link><ChevronRight size={14} />
            {product.category && <><Link href={`/products?category=${encodeURIComponent(product.category)}#shop`}>{catLabel}</Link><ChevronRight size={14} /></>}
            <span aria-current="page">{product.name}</span>
          </nav>
          {kicker && <p className="pv-kicker">{kicker}</p>}
          <h1 className="pv-title">{product.name}</h1>
          {reviews?.count > 0 && (
            <div className="pv-meta">
              <a href="#reviews" className="pv-rating"><Star size={15} fill="currentColor" aria-hidden /> {reviews.average.toFixed(1)} · {reviews.count} review{reviews.count === 1 ? '' : 's'}</a>
            </div>
          )}
          {tagline && <Tagline text={tagline} />}
          {info?.features?.length > 0 && (
            <ul className="pv-ticks">{info.features.slice(0, 3).map((f) => <li key={f}><i aria-hidden><Check size={12} strokeWidth={3.4} /></i>{f}</li>)}</ul>
          )}

          {shopOff ? (
            <div className="pv-note">Online orders are paused right now. Please check back soon.</div>
          ) : !v ? (
            <div className="pv-note">{catalog ? 'This product is not available to order online yet.' : 'Loading prices…'}</div>
          ) : (
            <div className="pv-buybox">
              <div className="pv-price">
                <b>{rupees(v.price)}</b>
                {v.mrp > v.price && <span className="pv-mrp">MRP <s>{rupees(v.mrp)}</s></span>}
                {off > 0 && <em>{off}% OFF</em>}
                <span className="pv-tax">{v.mrp > v.price ? 'Inclusive of all taxes' : 'MRP · Inclusive of all taxes'}</span>
              </div>
              <div className="pv-sizes" role="radiogroup" aria-label="Size">
                {variants.map((x) => {
                  const best = units.best === x.label;
                  return (
                    <button key={x.label} type="button" role="radio" aria-checked={x.label === v.label} disabled={!x.inStock}
                      onClick={() => setPick(x.label)} className={`pv-size${x.label === v.label ? ' on' : ''}`}>
                      {best && <em className="pv-best">Best value{units.save > 0 && <span className="sv"> · save {rupees(units.save)}</span>}</em>}
                      <span>{sizeText(x.label)}</span>
                      <b>{x.inStock ? rupees(x.price) : 'Sold out'}</b>
                      {units.per[x.label] > 0 && <small>₹{per100(units.per[x.label])} / 100 {units.unit}</small>}
                      {best && units.save > 0 && <small className="pv-save">Save {rupees(units.save)}</small>}
                    </button>
                  );
                })}
              </div>
              {v.inStock ? (
                <div className="pv-buy">
                  <div className="pv-qty" aria-label="Quantity">
                    <button type="button" aria-label="Less" onClick={() => setQ(Math.max(1, qty - 1))}><Minus size={16} /></button>
                    <span>{qty}</span>
                    <button type="button" aria-label="More" onClick={() => setQ(Math.min(20, qty + 1))}><Plus size={16} /></button>
                  </div>
                  <button type="button" className="pv-btn pv-primary" onClick={() => add(false)}>{added ? <><Check size={18} strokeWidth={3} aria-hidden /> Added</> : <><ShoppingBag size={18} aria-hidden /> Add to cart</>}</button>
                  <button type="button" className="pv-btn pv-dark" onClick={() => add(true)}>Buy now</button>
                  <button type="button" className={`pv-heart${loved ? ' on' : ''}`} aria-pressed={loved} aria-label={loved ? 'Remove from wishlist' : 'Add to wishlist'}
                    onClick={() => toggleWish({ name: product.name, image: absImg(product.img), price: v.price, category: product.category || '' })}>
                    <Heart size={20} fill={loved ? '#C2273A' : 'none'} color={loved ? '#C2273A' : 'currentColor'} />
                  </button>
                </div>
              ) : (
                <NotifyMe product={product.name} size={v.label} />
              )}
              {inCart && <p className="pv-incart">{inCart.qty} in your cart · <Link href="/cart">View cart →</Link></p>}
              <ul className="pv-facts">
                <li><Truck size={16} aria-hidden />{catalog?.delivery?.free ? `Free delivery above ${rupees(catalog.delivery.free)}` : 'Delivered across India'}</li>
                {info?.shelfLife && <li><Clock size={16} aria-hidden />Shelf life {info.shelfLife}</li>}
                <li><MapPin size={16} aria-hidden />Made in India</li>
              </ul>
              {v.inStock && <DeliveryETA />}
            </div>
          )}
          <Share name={product.name} />
        </div>
      </section>
      </div>
      </div>

      {/* delivery check, promises, quick answers */}
      <section className="pv-service">
        <div className="pv-service-l">
          {v && !shopOff && <PinCheck />}
          <p className="pv-fssai"><BadgeCheck size={16} /><span>Ambhujakshi™ — manufactured &amp; marketed by Adhvaitha Foods, {String(contact?.address || '').trim() || MAKER.address} · FSSAI Reg. No. {settings?.fssai || MAKER.fssai}</span></p>
          <p className="pv-fssai pv-care"><Phone size={15} /><span>Customer care: <a href={`tel:${String(contact?.phone || MAKER.phone).replace(/[^\d+]/g, '')}`}>{contact?.phone || MAKER.phone}</a> · <a href={`mailto:${contact?.email || MAKER.email}`}>{contact?.email || MAKER.email}</a></span></p>
        </div>
        <div className="pv-service-r">
          <ul className="pv-trust">
            <li><Truck size={18} />{catalog?.delivery?.free ? `Free delivery above ${rupees(catalog.delivery.free)}` : 'Delivered across India'}</li>
            <li><ShieldCheck size={18} />Secure payment · UPI, cards{catalog?.codEnabled !== false ? ', COD' : ''}</li>
            <li><RotateCcw size={18} />Cancel any time before it ships</li>
            <li><PackageCheck size={18} />{groc ? 'Damaged pack?' : 'Damaged jar?'} Report within 48 hours</li>
          </ul>
          <div className="pv-asks" aria-label="Quick answers">
            {info?.ingredients?.length > 0 && <a href="#inside">What are the ingredients?</a>}
            {pairs.length > 0 && <a href="#pairs">What pairs well with this?</a>}
            <a href="#faqs">Questions &amp; answers</a>
            <a href="#reviews">What do customers say?</a>
          </div>
        </div>
      </section>

      {info?.about && <About text={info.about} />}

      {info && <Difference product={product} info={info} />}
      {info && <Quality product={product} info={info} />}

      <Faqs product={product} info={info} variants={variants} pairs={pairs} settings={settings} />

      <Reviews product={product.name} data={reviews} onSent={() => {}} />

      {pairs.length > 0 && (
        <section className="pv-section" id="pairs" style={{ scrollMarginTop: 130 }}>
          <h2 className="pv-h2">Goes beautifully with</h2>
          <div className="pv-pairs">
            {pairs.map((c) => (
              <Link key={c.id} href={`/pairing#${c.id}`} className="pv-pair">
                <div className="pv-pair-imgs">
                  <img src={photoFor(list, c.a.name, c.a.image)} alt={c.a.name} onError={(e) => { e.currentTarget.src = FALLBACK_IMG; }} />
                  <span>+</span>
                  <img src={photoFor(list, c.b.name, c.b.image)} alt={c.b.name} onError={(e) => { e.currentTarget.src = FALLBACK_IMG; }} />
                </div>
                <b>{c.a.name} + {c.b.name}</b>
                <small>{c.mealName ? <><EmojiIcon e={c.mealIcon} size={12} /> {c.mealName} · </> : ''}from {rupees(Math.min(...c.weights.map((w) => w.price)))}</small>
              </Link>
            ))}
          </div>
        </section>
      )}

      {similar.length > 0 && <Recommends items={similar} catalog={catalog} cart={cart} list={list} />}

      {/* phone: price + add button stay at the bottom */}
      {v && v.inStock && !shopOff && (
        <div className="pv-sticky" style={{ '--btn': btnColor }}>
          <div><b>{rupees(v.price)}</b><small>{sizeText(v.label)}{v.mrp > v.price ? ` · ${off}% OFF` : ''}</small></div>
          <button type="button" className="pv-btn pv-primary" onClick={() => add(false)}>{added ? <><Check size={18} strokeWidth={3} aria-hidden /> Added</> : <><ShoppingBag size={18} aria-hidden /> Add to cart</>}</button>
        </div>
      )}
      <style>{css}</style>
    </ShopShell>
  );
}

// "Amma recommends" — same flower-bowl look as the Products page, big heading like the reference
const REC_FLOWER = ['#B5401F', '#2E6930', '#8B261C', '#D9661E', '#A8326E', '#C8941A'];
function RecFlower({ color }) {
  return (
    <svg viewBox="0 0 200 200" className="pv-rf" aria-hidden="true" style={{ '--rf': color }}>
      {Array.from({ length: 12 }).map((_, k) => <ellipse key={k} cx="100" cy="36" rx="23" ry="42" transform={`rotate(${k * 30} 100 100)`} />)}
      <circle cx="100" cy="100" r="64" />
    </svg>
  );
}
function Recommends({ items, catalog, cart, list }) {
  const [opt, setOpt] = useState(null);
  const rows = items.map((p) => {
    const sp = findShopProduct(catalog, p.name);
    const vs = (sp?.variants || p.variants || []).filter((x) => x.price > 0);
    return { p, sp, vs, v0: vs.find((x) => x.inStock !== false) || vs[0] };
  }).filter((r) => r.v0);
  if (!rows.length) return null;
  const itemOf = (r) => (x) => ({ name: r.sp?.name || r.p.name, weight: x.label, price: x.price, category: r.sp?.categoryName || r.p.category || '', image: photoFor(list, r.p.name, r.p.img) });
  const scroll = (d) => document.getElementById('pv-rec')?.scrollBy({ left: d * 340, behavior: 'smooth' });
  const cat = rows[0]?.p?.category;
  return (
    <section className="pv-section pv-recs">
      <h2 className="pv-big">Amma recommends</h2>
      <div className="pv-recs-top">
        <Link href={cat ? `/products?category=${encodeURIComponent(cat)}#shop` : '/products#shop'} className="pv-blackbtn">View more products <span aria-hidden>›</span></Link>
      </div>
      <div className="pv-recs-wrap">
        <button type="button" className="pv-recs-arrow l" onClick={() => scroll(-1)} aria-label="Scroll left"><ChevronLeft size={20} /></button>
        <div className="pv-rec" id="pv-rec">
          {rows.map((r, idx) => {
            const { p, sp, vs, v0 } = r;
            const off = v0.mrp > v0.price ? Math.round((1 - v0.price / v0.mrp) * 100) : 0;
            const one = vs.filter((x) => x.inStock !== false).length <= 1;
            const it = itemOf(r)(v0);
            const line = cart.find((x) => lineKey(x) === lineKey(it));
            const multiQty = cart.filter((x) => vs.some((y) => lineKey(x) === lineKey(itemOf(r)(y)))).reduce((s2, x) => s2 + x.qty, 0);
            const feats = (sp?.features || []).slice(0, 3);
            return (
              <article key={p.name} className="pv-rc">
                <Link href={productHref(p)} className="pv-rc-img">
                  <RecFlower color={REC_FLOWER[idx % REC_FLOWER.length]} />
                  <img src={photoFor(list, p.name, p.img)} alt={p.name} loading="lazy" onError={(e) => { e.currentTarget.src = FALLBACK_IMG; }} />
                  {off > 0 && <span>{off}% OFF</span>}
                </Link>
                <Link href={productHref(p)} className="pv-rc-name">{p.name}</Link>
                {feats.length > 0 && <ul className="pv-rc-ticks">{feats.map((f) => <li key={f}><i aria-hidden>✓</i>{f}</li>)}</ul>}
                <div className="pv-rc-buy">
                  <div className="pv-rc-price"><b>{rupees(v0.price)}</b>{v0.mrp > v0.price && <s>{rupees(v0.mrp)}</s>}<small>{v0.label}</small></div>
                  {one && line ? (
                    <div className="pv-rc-step">
                      <button type="button" onClick={() => setQty(lineKey(line), line.qty - 1)} aria-label="Less">−</button>
                      <span>{line.qty}</span>
                      <button type="button" onClick={() => setQty(lineKey(line), line.qty + 1)} aria-label="More">+</button>
                    </div>
                  ) : (
                    <button type="button" className="pv-rc-add" onClick={() => (one ? addToCart(it) : setOpt(r))}>
                      ADD{!one && <small>{vs.length} options</small>}{multiQty > 0 && !one && <i>{multiQty}</i>}
                    </button>
                  )}
                </div>
              </article>
            );
          })}
        </div>
        <button type="button" className="pv-recs-arrow r" onClick={() => scroll(1)} aria-label="Scroll right"><ChevronRight size={20} /></button>
      </div>
      {opt && <OptionsModal p={{ name: opt.p.name, image: photoFor(list, opt.p.name, opt.p.img) }} vs={opt.vs.map((x) => ({ ...x, inStock: x.inStock !== false }))} item={itemOf(opt)} cart={cart} web={list} onClose={() => setOpt(null)} />}
    </section>
  );
}

// groceries (flours, whole spices, salt) get their own wording instead of the pickle/podi text
const isGroc = (info, product) => info?.category === 'groceries' || /grocer/i.test(String(info?.categoryName || product?.category || ''));

// "THE ADHVAITHA Difference" — what you get with this product
const FEAT_DESC = [
  [/preserv/, 'Nothing artificial — salt, oil and spices do the work.'],
  [/sun/, 'Cured slowly under the sun, the traditional Andhra way.'],
  [/cold|oil/, 'Cold-pressed oil for a real, rich flavour.'],
  [/natural/, 'Only real ingredients you would find in Amma’s kitchen.'],
  [/tradition|recipe|amma/, 'The same recipe, passed down through generations.'],
  [/hand/, 'Mixed and packed by hand, never rushed.'],
  [/fresh/, 'Made fresh in small batches every week.'],
];
function Chilli() {
  return (
    <svg viewBox="0 0 40 40" className="pv-dif-ic" aria-hidden="true">
      <path d="M24 9c2-3 5-4 7-3-1 1-2 3-2 5" fill="none" stroke="#1d5b2e" strokeWidth="2.6" strokeLinecap="round" />
      <path d="M27 12c3 3 2 9-3 14-5 6-12 8-17 7 4-2 8-6 10-11 2-6 6-12 10-10z" fill="#2f7a3e" stroke="#123f1f" strokeWidth="2" strokeLinejoin="round" />
      <path d="M20 17c-1 3-3 6-6 9" fill="none" stroke="#7fc08b" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  );
}
const GROC_DESC = [
  [/preserv/, 'Nothing added — no colours, no preservatives.'],
  [/clean|sort/, 'Cleaned and sorted by hand before packing.'],
  [/natural|pure/, 'Pure and natural, just as it comes from the farm.'],
  [/stone|ground|mill/, 'Ground fresh for a natural aroma and taste.'],
];
function Difference({ product, info }) {
  const items = [];
  const groc = isGroc(info, product);
  for (const f of (info.features || []).slice(0, 3)) {
    const hit = (groc ? GROC_DESC : FEAT_DESC).find(([re]) => re.test(f.toLowerCase()));
    items.push({ t: f, d: hit ? hit[1] : groc ? 'Pure, everyday kitchen quality.' : 'Made the way Amma makes it at home.' });
  }
  if (info.process || info.processText) items.push({ t: info.process || 'Handmade', d: info.processText || 'Made in small batches with care.' });
  if (info.origin && !groc) items.push({ t: 'Amma’s recipe', d: `A traditional recipe from ${info.origin}.` });
  if (info.shelfLife) items.push({ t: 'Stays fresh', d: `${info.shelfLife}.${info.storage ? ' ' + info.storage : ''}` });
  const extra = groc ? [
    { t: 'Fresh stock', d: 'Packed fresh in small lots, so it reaches you full of aroma.' },
    { t: 'Sealed pack', d: 'Packed in sealed, food-safe packs to keep out moisture.' },
    { t: 'Everyday staple', d: 'A kitchen essential for daily cooking.' },
  ] : [
    { t: 'Small batches', d: 'Cooked in small quantities so every jar tastes homemade.' },
    { t: 'Sealed & safe', d: 'Leak-proof sealed jars, packed with care for the journey.' },
    { t: 'Real spices', d: 'Whole spices, roasted and ground in our own kitchen.' },
  ];
  for (const e of extra) if (items.length < 6) items.push(e);
  return (
    <section className="pv-section pv-dif">
      <h2 className="pv-duo"><span className="pv-duo-a">The Ambhujakshi</span><span className="pv-duo-b">Difference</span></h2>
      <div className="pv-dif-card">
        <span className="pv-dif-tag">★ WHAT YOU GET ★</span>
        <div className="pv-dif-grid">
          {items.slice(0, 6).map((it, i) => (
            <div key={i} className="pv-dif-item">
              <Chilli />
              <div><h3>{it.t}</h3><p>{it.d}</p></div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

// "QUALITY Ingredients" — what goes into the jar
function Seal({ top, big }) {
  return (
    <div className="pv-seal">
      <svg viewBox="0 0 120 120" aria-hidden="true">
        <path d={Array.from({ length: 24 }).map((_, k) => { const a = (k / 24) * Math.PI * 2; const r = k % 2 ? 52 : 59; return `${k ? 'L' : 'M'}${(60 + r * Math.cos(a)).toFixed(1)} ${(60 + r * Math.sin(a)).toFixed(1)}`; }).join(' ') + 'Z'} />
      </svg>
      <span><b>{big}</b>{top && <small>{top}</small>}</span>
    </div>
  );
}
function Quality({ product, info }) {
  const groc = isGroc(info, product);
  const ings = info.ingredients || [];
  const feats = info.features || [];
  const f = feats.map((x) => x.toLowerCase());
  const seals = [];
  if (f.some((x) => x.includes('preserv'))) seals.push({ big: 'NO', top: 'PRESERVATIVES' });
  if (f.some((x) => x.includes('sun'))) seals.push({ big: 'SUN', top: 'CURED' });
  if (f.some((x) => x.includes('oil') || x.includes('cold'))) seals.push({ big: 'COLD', top: 'PRESSED OIL' });
  const fill = groc
    ? [{ big: '100%', top: 'NATURAL' }, { big: 'CLEAN', top: '& SORTED' }, { big: 'FRESH', top: 'PACKED' }, { big: '100%', top: 'VEG' }]
    : [{ big: 'HAND', top: 'MADE' }, { big: 'SMALL', top: 'BATCH' }, { big: 'AMMA’S', top: 'RECIPE' }, { big: '100%', top: 'VEG' }];
  for (const d of fill) if (seals.length < 4) seals.push(d);
  const text = ings.length
    ? `We start with ${ings.slice(0, -1).join(', ')}${ings.length > 1 ? ' and ' : ''}${ings[ings.length - 1]}${info.highlight ? `, made with ${info.highlight}` : ''}. ${info.processText || 'Cooked slowly in small batches, the way Amma does it at home.'}`
    : (info.about ? info.about.split(/(?<=\.)\s/).slice(0, 2).join(' ') : groc ? `${product.name}, cleaned and packed fresh for your kitchen.` : `${product.name} is made in small batches with real ingredients, the way Amma does it at home.`);
  return (
    <section className="pv-section pv-qual" id="inside" style={{ scrollMarginTop: 130 }}>
      <h2 className="pv-duo"><span className="pv-duo-a">Quality</span><span className="pv-duo-b">Ingredients</span></h2>
      <div className="pv-qual-card">
        <div className="pv-qual-l">
          <h3>{groc ? 'Pure and natural. Nothing added.' : 'Real ingredients. Amma’s recipe.'}</h3>
          <p>{text}</p>
          {ings.length > 0 && <div className="pv-qual-pills">{ings.slice(0, 8).map((g) => <span key={g}>{g}</span>)}</div>}
          {feats.length > 0 && <div className="pv-qual-pills feat">{feats.slice(0, 3).map((g) => <span key={g}>{g}</span>)}</div>}
          {!groc && <Link href="/how-we-make-it" className="pv-qual-link">See how we make it</Link>}
        </div>
        <div className="pv-qual-r">
          {seals.slice(0, 4).map((x, i) => <Seal key={i} big={x.big} top={x.top} />)}
        </div>
      </div>
    </section>
  );
}

// "About the product" (Admin → Shop catalogue → product → About)
function About({ text }) {
  const [open, setOpen] = useState(true);
  return (
    <section className="pv-section pv-about">
      <button type="button" className="pv-about-h" onClick={() => setOpen(!open)} aria-expanded={open}>
        <h2 className="pv-h2" style={{ margin: 0 }}>About the product</h2>
        <span aria-hidden="true">{open ? '−' : '+'}</span>
      </button>
      {open && <div className="pv-about-b">{String(text).split(/\n{2,}/).map((p, i) => <p key={i}>{p}</p>)}</div>}
    </section>
  );
}

// FAQs: from Admin → Shop catalogue → product → FAQs, or made from the product's own details
function buildFaqs(product, info, variants, pairs) {
  const name = product.name;
  const cat = String(info?.categoryName || product.category || '').toLowerCase();
  const kind = isGroc(info, product) ? 'grocery' : /pickle|prepared/.test(cat) ? 'pickle' : /powder|spice|salt/.test(cat) ? 'podi' : /snack|savour/.test(cat) ? 'snack' : /sweet/.test(cat) ? 'sweet' : 'other';
  const feats = (info?.features || []).map((f) => f.toLowerCase());
  const spice = Number(info?.spice ?? product.spice) || 0;
  const out = [];
  if (kind === 'pickle' || kind === 'podi' || kind === 'snack') {
    const lvl = spice >= 4 ? 'Yes — it is on the spicy side, the way Andhra homes like it.' : spice >= 2 ? 'It is medium spicy — full of flavour without being too hot.' : 'It is mild, so most people (and children) enjoy it.';
    out.push({ q: `Is ${name} very spicy?`, a: `${lvl}${kind !== 'snack' ? ' Mixing it with ghee or curd rice makes it gentler.' : ''}` });
  }
  if (info?.ingredients?.length) out.push({ q: 'What is it made with?', a: `${info.ingredients.join(', ')}.${info.highlight ? ` Made with ${info.highlight}.` : ''}` });
  const serve = {
    pickle: `Mix a spoonful with hot rice and ghee, or have it with curd rice, dal rice, idli, dosa or chapati.`,
    podi: `Mix it with hot rice and a spoon of ghee or sesame oil, or sprinkle it over idli, dosa and upma.`,
    snack: `Enjoy it with evening tea or coffee, pack it for travel, or serve it to guests.`,
    sweet: `Enjoy it after a meal or with a cup of milk, tea or coffee — it also makes a lovely gift.`,
    grocery: `Use it in your everyday cooking — ${info?.description ? info.description.split(/(?<=\.)\s/).slice(1).join(' ') || 'just the way you would at home.' : 'just the way you would at home.'}`,
    other: `Use it in your everyday cooking just the way you would at home.`,
  }[kind];
  out.push({ q: kind === 'sweet' || kind === 'snack' ? 'How do I enjoy it best?' : kind === 'grocery' ? 'How do I use it?' : 'How do I eat it?', a: serve });
  if (info?.shelfLife) out.push({ q: 'How long does it last?', a: `${info.shelfLife} from the date of packing.${kind === 'pickle' ? ' Always use a dry spoon and keep the pieces under the oil.' : ''}` });
  if (info?.storage) out.push({ q: 'How should I store it?', a: info.storage });
  if (feats.some((f) => f.includes('preserv'))) out.push({ q: 'Does it have preservatives?', a: 'No. It is made the traditional way, without added preservatives.' });
  if (variants?.length > 1) out.push({ q: 'Which sizes can I buy?', a: `${variants.map((v) => v.label).join(', ')}. Pick the size above before adding to cart.` });
  if (pairs?.length) out.push({ q: 'What goes well with it?', a: `Try it as ${pairs.slice(0, 2).map((c) => `${c.a.name} + ${c.b.name}`).join(' or ')} — see “Goes beautifully with” below.` });
  out.push(kind === 'grocery'
    ? { q: 'Will the pack arrive safely?', a: 'Every pack is sealed and packed with care. If anything arrives damaged, tell us within 48 hours from My Orders and we will make it right.' }
    : { q: 'Will the jar arrive safely?', a: 'Every jar is sealed and packed with care. If anything arrives damaged, tell us within 48 hours from My Orders and we will make it right.' });
  return out.slice(0, 8);
}

const FAQ_COLORS = ['#C5B4E3', '#FFC72C', '#FF4A00', '#3DB7E4', '#9BD770', '#F7A6C3', '#FFC72C', '#C5B4E3'];

function Faqs({ product, info, variants, pairs }) {
  const list = (info?.faqs?.length ? info.faqs : buildFaqs(product, info, variants, pairs)).filter((f) => f.q && f.a);
  const [open, setOpen] = useState(-1);
  if (!list.length) return null;
  return (
    <section className="pv-section pv-faq" id="faqs" style={{ scrollMarginTop: 130 }}>
      <h2 className="pv-faq-title">FAQS</h2>
      <div className="pv-faq-list">
        {list.map((f, i) => {
          const on = open === i;
          const bg = FAQ_COLORS[i % FAQ_COLORS.length];
          return (
            <div key={i} className="pv-faq-item">
              <button type="button" className="pv-faq-q" style={{ background: bg }} onClick={() => setOpen(on ? -1 : i)} aria-expanded={on} aria-controls={`faq-${i}`}>
                <span>{f.q}</span>
                <i aria-hidden="true">{on ? <ChevronUp size={16} /> : <ChevronDown size={16} />}</i>
              </button>
              {on && <div id={`faq-${i}`} className="pv-faq-a" style={{ background: bg }}>{f.a}</div>}
            </div>
          );
        })}
      </div>
    </section>
  );
}

// share this product
function Share({ name }) {
  const [copied, setCopied] = useState(false);
  const url = typeof window !== 'undefined' ? window.location.href.split('#')[0] : '';
  const text = `${name} by Ambhujakshi — homemade, small batch`;
  const e = encodeURIComponent;
  const copy = async () => { try { await navigator.clipboard.writeText(url); setCopied(true); setTimeout(() => setCopied(false), 1800); } catch {} };
  return (
    <div className="pv-share">
      <span>Share</span>
      <a href={`https://wa.me/?text=${e(text + ' ' + url)}`} target="_blank" rel="noopener noreferrer" aria-label="Share on WhatsApp" className="wa"><MessageCircle size={17} /></a>
      <a href={`https://www.facebook.com/sharer/sharer.php?u=${e(url)}`} target="_blank" rel="noopener noreferrer" aria-label="Share on Facebook">f</a>
      <a href={`https://twitter.com/intent/tweet?text=${e(text)}&url=${e(url)}`} target="_blank" rel="noopener noreferrer" aria-label="Share on X">𝕏</a>
      <a href={`https://t.me/share/url?url=${e(url)}&text=${e(text)}`} target="_blank" rel="noopener noreferrer" aria-label="Share on Telegram"><Send size={15} /></a>
      <button type="button" onClick={copy} aria-label="Copy link"><Link2 size={16} /></button>
      {copied && <em>Link copied</em>}
    </div>
  );
}

function PinCheck() {
  const [pin, setPin] = useState('');
  const [busy, setBusy] = useState(false);
  const [r, setR] = useState(null);
  useEffect(() => { try { const p = localStorage.getItem(PIN_KEY); if (p) { setPin(p); run(p); } } catch {} }, []); // eslint-disable-line react-hooks/exhaustive-deps
  const run = async (p = pin) => {
    setBusy(true);
    const res = await checkPincode(p);
    setBusy(false);
    setR(res);
    if (!res.error) { try { localStorage.setItem(PIN_KEY, String(p)); } catch {} }
  };
  return (
    <div className="pv-pin">
      <div className="pv-label"><MapPin size={15} /> Check delivery</div>
      <form onSubmit={(e) => { e.preventDefault(); run(); }} className="pv-pin-row">
        <input inputMode="numeric" maxLength={6} placeholder="Enter pincode" value={pin} onChange={(e) => { const x = e.target.value.replace(/\D/g, '').slice(0, 6); setPin(x); if (x.length === 6) run(x); }} aria-label="Pincode" />
        <button type="submit" disabled={busy}>{busy ? '…' : 'Check'}</button>
      </form>
      {r?.error && <p className="pv-pin-msg bad">{r.error}</p>}
      {r && !r.error && (r.deliverable ? (
        <p className="pv-pin-msg good">
          <b>Delivers {r.minDays === r.maxDays ? `by ${fmtDate(r.toDate)}` : `${fmtDate(r.fromDate)} – ${fmtDate(r.toDate)}`}</b>
          <span>{[r.place, r.cod ? 'Cash on Delivery available' : 'Pay online for this pincode'].filter(Boolean).join(' · ')}</span>
          {r.note && <span>{r.note}</span>}
        </p>
      ) : <p className="pv-pin-msg bad">{r.note || 'Sorry, we don’t deliver to this pincode yet.'}</p>)}
    </div>
  );
}

function NotifyMe({ product, size }) {
  const { user } = useShop();
  const [email, setEmail] = useState(user?.email || '');
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState('');
  const [err, setErr] = useState('');
  useEffect(() => { setMsg(''); setErr(''); }, [size]);
  const send = async (e) => {
    e.preventDefault();
    setErr('');
    setBusy(true);
    const { ok, data } = await api('shop/stock-alert', { method: 'POST', body: { email: email.trim(), product, size } });
    setBusy(false);
    if (!ok) { setErr(data?.error || 'Could not save. Please try again.'); return; }
    setMsg(data?.message || 'We will email you when it is back.');
  };
  return (
    <div className="pv-notify">
      <div className="pv-dhead"><Bell size={17} /> {size} is sold out</div>
      {msg ? <p className="pv-notify-ok">✓ {msg}</p> : (
        <>
          <p>Leave your email and we’ll tell you the moment it’s back.</p>
          <form onSubmit={send} className="pv-pin-row">
            <input type="email" required placeholder="you@example.com" value={email} onChange={(e) => setEmail(e.target.value)} aria-label="Email" style={{ letterSpacing: 0 }} />
            <button type="submit" disabled={busy}>{busy ? '…' : 'Notify me'}</button>
          </form>
          {err && <p className="pv-pin-msg bad">{err}</p>}
        </>
      )}
    </div>
  );
}

function Reviews({ product, data }) {
  const { user, token, hydrated } = useShop();
  const [bought, setBought] = useState(null); // null = checking / logged out, true / false
  useEffect(() => {
    if (!hydrated) return;
    if (!token) { setBought(false); return; }
    let on = true;
    const n = (x) => String(x || '').toLowerCase().replace(/[^a-z0-9]/g, '');
    const me = n(product);
    api('me/orders').then(({ ok, data: d }) => {
      if (!on) return;
      const orders = Array.isArray(d) ? d : d?.orders || d?.items || [];
      const has = ok && orders.some((o) => !/cancel/i.test(String(o?.status || '')) && (o?.items || o?.lines || []).some((it) => {
        const m = n(it?.name);
        return m && (m === me || (m.length >= 5 && me.length >= 5 && (m.includes(me) || me.includes(m))));
      }));
      setBought(!!has);
    });
    return () => { on = false; };
  }, [hydrated, token, product]);
  const canReview = bought === true;
  const [open, setOpen] = useState(false);
  const [stars, setStars] = useState(5);
  const [name, setName] = useState('');
  const [city, setCity] = useState('');
  const [text, setText] = useState('');
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState('');
  const [err, setErr] = useState('');
  const [more, setMore] = useState(false);
  useEffect(() => { if (user?.name && !name) setName(user.name); }, [user]); // eslint-disable-line react-hooks/exhaustive-deps
  const send = async (e) => {
    e.preventDefault();
    setErr('');
    if (name.trim().length < 2) { setErr('Please enter your name.'); return; }
    if (text.trim().length < 10) { setErr('Please write a few more words.'); return; }
    setBusy(true);
    const { ok, data: r } = await api('reviews/submit', { method: 'POST', body: { name: name.trim(), city: city.trim(), text: text.trim(), stars, productName: product, productId: product.toLowerCase().replace(/ /g, '_'), userId: user?.id || '' } });
    setBusy(false);
    if (!ok) { setErr(r?.error || 'Could not send. Please try again.'); return; }
    setDone('Thank you! Your review will appear here once Amma’s team has read it.');
    setOpen(false); setText('');
  };
  if (!data) return null;
  const items = more ? data.items : data.items.slice(0, 4);
  return (
    <section className="pv-section" id="reviews" style={{ scrollMarginTop: 130 }}>
      <div className="pv-rv-head">
        <h2 className="pv-h2" style={{ marginBottom: 0 }}>Rating and reviews</h2>
        {!open && canReview && data.count > 0 && <button type="button" className="pv-btn pv-dark" style={{ flex: '0 0 auto', height: 44 }} onClick={() => { setOpen(true); setDone(''); }}>Write a review</button>}
      </div>
      {done && <p className="pv-notify-ok" style={{ marginTop: '.8rem' }}>✓ {done}</p>}
      {open && (
        <form onSubmit={send} className="pv-rv-form">
          <div className="pv-dhead">Your rating</div>
          <div className="pv-rv-pick" role="radiogroup" aria-label="Rating">
            {[1, 2, 3, 4, 5].map((n) => (
              <button key={n} type="button" role="radio" aria-checked={stars === n} aria-label={`${n} star${n > 1 ? 's' : ''}`} onClick={() => setStars(n)} className={n <= stars ? 'on' : ''}>★</button>
            ))}
          </div>
          <div className="pv-rv-row">
            <input placeholder="Your name" value={name} onChange={(e) => setName(e.target.value.slice(0, 40))} />
            <input placeholder="City (optional)" value={city} onChange={(e) => setCity(e.target.value.slice(0, 40))} />
          </div>
          <textarea placeholder={`What did you love about ${product}?`} value={text} onChange={(e) => setText(e.target.value.slice(0, 600))} rows={4} />
          {err && <p className="pv-pin-msg bad">{err}</p>}
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            <button type="submit" className="pv-btn pv-primary" style={{ flex: '0 0 auto' }} disabled={busy}>{busy ? 'Sending…' : 'Submit review'}</button>
            <button type="button" className="pv-btn" style={{ background: 'transparent', color: 'var(--rich-brown)', border: '1.8px solid rgba(61,31,10,.25)', flex: '0 0 auto' }} onClick={() => setOpen(false)}>Cancel</button>
          </div>
          <p className="pv-dnote">Reviews are checked before they appear.</p>
        </form>
      )}
      {data.count === 0 ? (
        !open && !done && (
          <div className="pv-rv-box">
            <svg viewBox="0 0 200 110" className="pv-rv-art" aria-hidden="true">
              <g fill="#F3E6D3">{[18, 34, 50, 66, 82].map((y, i) => <rect key={y} x={i % 2 ? 10 : 30} y={y} width={i % 2 ? 180 : 140} height="8" rx="4" />)}</g>
              <g stroke="#B48C6A" strokeWidth="3" strokeLinecap="round"><path d="M86 22l-5-7" /><path d="M100 18v-9" /><path d="M114 22l5-7" /><path d="M74 30l-8-4" /><path d="M126 30l8-4" /></g>
              <rect x="56" y="38" width="88" height="36" rx="8" fill="#fff" stroke="#8B5E3C" strokeWidth="2.5" />
              <path d="M94 74l6 9 6-9" fill="#fff" stroke="#8B5E3C" strokeWidth="2.5" strokeLinejoin="round" />
              <g fill="#E8A820">{[70, 85, 100, 115, 130].map((x) => <path key={x} transform={`translate(${x} 56)`} d="M0-6l1.8 3.8 4.2.5-3.1 2.9.8 4.1L0 3.3-3.7 5.3l.8-4.1L-6-1.7l4.2-.5z" />)}</g>
            </svg>
            <p className="pv-rv-q">Want to rate this product?</p>
            {canReview ? (
              <>
                <p className="pv-rv-a">You bought this from us — tell others what you think.</p>
                <button type="button" className="pv-btn pv-primary" style={{ flex: '0 0 auto', marginTop: '.8rem' }} onClick={() => { setOpen(true); setDone(''); }}>Write a review</button>
              </>
            ) : (
              <>
                <p className="pv-rv-a">You can rate or review this product only after buying it from Ambhujakshi.</p>
                {!token && <Link href="/account" className="pv-rv-login">Already bought it? Log in</Link>}
              </>
            )}
          </div>
        )
      ) : (
        <div className="pv-rv-grid">
          <div className="pv-rv-sum">
            <b>{data.average.toFixed(1)}</b>
            <span className="pv-stars big" aria-label={`${data.average} out of 5`}>{'★'.repeat(Math.round(data.average))}<i>{'★'.repeat(5 - Math.round(data.average))}</i></span>
            <small>{data.count} review{data.count === 1 ? '' : 's'}</small>
            <div className="pv-rv-bars">
              {[5, 4, 3, 2, 1].map((n, i) => (
                <div key={n}><span>{n}★</span><i><em style={{ width: `${data.count ? (data.dist[i] / data.count) * 100 : 0}%` }} /></i><span>{data.dist[i]}</span></div>
              ))}
            </div>
          </div>
          <div className="pv-rv-list">
            {items.map((r) => (
              <article key={r.id} className="pv-rv">
                <div className="pv-rv-top">
                  <span className="pv-rv-av" aria-hidden>{(r.name || '?')[0].toUpperCase()}</span>
                  <span style={{ minWidth: 0 }}>
                    <b>{r.name}</b>
                    <small>{r.meta}{r.verified && !/verified/i.test(r.meta) ? ' · Verified buyer' : ''}</small>
                  </span>
                  <span className="pv-stars" aria-label={`${r.stars} stars`}>{'★'.repeat(r.stars)}<i>{'★'.repeat(5 - r.stars)}</i></span>
                </div>
                <p>{r.text}</p>
                {r.photo && <img src={r.photo} alt="" className="pv-rv-photo" />}
              </article>
            ))}
            {!canReview && <p className="pv-dnote">Only customers who bought this product can write a review.</p>}
            {data.items.length > 4 && <button type="button" className="pv-more" onClick={() => setMore(!more)}>{more ? 'Show less' : `Show all ${data.items.length} reviews`}</button>}
          </div>
        </div>
      )}
    </section>
  );
}

function Skeleton() {
  return (
    <div className="pv-grid" aria-busy="true">
      <div className="pv-sk" style={{ aspectRatio: '1 / 1' }} />
      <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
        <div className="pv-sk" style={{ height: 18, width: '30%' }} />
        <div className="pv-sk" style={{ height: 44, width: '80%' }} />
        <div className="pv-sk" style={{ height: 80 }} />
        <div className="pv-sk" style={{ height: 52, width: '60%' }} />
      </div>
      <style>{css}</style>
    </div>
  );
}

const css = `
.pv-crumbs{display:flex;flex-wrap:wrap;align-items:center;gap:6px;font-family:${font};font-size:.82rem;color:var(--aged-wood);margin-bottom:1.4rem}
.pv-crumbs a{color:var(--aged-wood);text-decoration:none}.pv-crumbs a:hover{color:var(--terracotta)}
.pv-crumbs span{color:var(--rich-brown);font-weight:700}
.pv-grid{display:grid;grid-template-columns:minmax(0,1.05fr) minmax(0,1fr);gap:clamp(1.5rem,4vw,3.5rem);align-items:start}
.pv-gallery{position:sticky;top:130px}
.pv-stage{position:relative;aspect-ratio:1/1;border-radius:28px;background:radial-gradient(circle at 50% 42%,#FFF8EA 0%,#F6E6C4 62%,#EED6A6 100%);display:flex;align-items:center;justify-content:center;overflow:hidden;box-shadow:inset 0 0 0 1px rgba(139,94,60,.12),0 24px 60px -30px rgba(61,31,10,.35)}
.pv-ring{position:absolute;width:78%;aspect-ratio:1/1;border-radius:50%;border:2px dashed rgba(196,96,58,.22);animation:pvspin 60s linear infinite}
.pv-hero{position:relative;width:74%;height:74%;object-fit:contain;filter:drop-shadow(0 26px 30px rgba(61,31,10,.28));transition:transform .5s cubic-bezier(.2,.9,.3,1)}
.pv-stage:hover .pv-hero{transform:scale(1.05) rotate(-1deg)}
.pv-badge{position:absolute;top:18px;left:18px;background:var(--forest-green);color:#fff;font:800 .72rem ${font};letter-spacing:.08em;text-transform:uppercase;padding:.4rem .8rem;border-radius:999px}
.pv-off{position:absolute;top:18px;right:18px;background:var(--terracotta);color:#fff;font:800 .74rem ${font};padding:.4rem .7rem;border-radius:999px}
.pv-duo{display:flex;align-items:center;justify-content:center;flex-wrap:wrap;gap:.2em .45em;margin:0 0 clamp(1.4rem,3vw,2.4rem);text-align:center}
.pv-duo-a{font-family:'Playfair Display',system-ui,sans-serif;font-weight:700;text-transform:uppercase;font-size:clamp(2.6rem,6vw,5rem);line-height:.9;letter-spacing:-.01em;color:#111;transform:scaleY(1.08)}
.pv-duo-b{font-family:'Playfair Display','Pacifico',cursive;font-size:clamp(2.6rem,6vw,5rem);line-height:1;color:#1f7a3a;transform:rotate(-4deg) translateY(.08em)}
.pv-dif{background:#EEF7E1;border-radius:28px;padding:clamp(1.6rem,4vw,3rem) clamp(1rem,3vw,2.4rem)}
.pv-dif-card{position:relative;background:#fff;border:2px solid #111;border-radius:22px;box-shadow:0 5px 0 #111;padding:clamp(2.2rem,4vw,3rem) clamp(1.2rem,4vw,3.5rem) clamp(1.6rem,3vw,2.4rem)}
.pv-dif-tag{position:absolute;top:0;left:50%;transform:translate(-50%,-50%);background:#D7143A;color:#fff;font:900 clamp(.85rem,1.4vw,1.1rem) ${font};letter-spacing:.02em;padding:.55rem 1.2rem;border:2px solid #111;white-space:nowrap}
.pv-dif-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:clamp(1.4rem,3vw,2.6rem) clamp(1.2rem,3vw,2.6rem)}
.pv-dif-item{display:flex;gap:.9rem;align-items:flex-start}
.pv-dif-ic{flex:0 0 auto;width:46px;height:46px}
.pv-dif-item h3{margin:0 0 .4rem;font-family:'Playfair Display',system-ui,sans-serif;font-weight:700;text-transform:uppercase;font-size:clamp(1.3rem,2.2vw,1.9rem);line-height:1;letter-spacing:-.01em;color:#111}
.pv-dif-item p{margin:0;font:500 clamp(.95rem,1.3vw,1.15rem) ${font};line-height:1.6;color:#333}
.pv-qual{background:#F6DFA0;border-radius:28px;padding:clamp(1.6rem,4vw,3rem) clamp(1rem,3vw,2.4rem)}
.pv-qual-card{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:clamp(1.2rem,3vw,2.6rem);align-items:center;background:#25793D;border:2px solid #111;border-radius:26px;box-shadow:0 5px 0 #111;padding:clamp(1.4rem,4vw,3.2rem)}
.pv-qual-l h3{margin:0 0 1.1rem;font:900 clamp(1.7rem,3.2vw,2.8rem) ${font};text-transform:uppercase;letter-spacing:.01em;line-height:1.1;color:#fff}
.pv-qual-l p{margin:0 0 1.3rem;font:500 clamp(1rem,1.4vw,1.2rem) ${font};line-height:1.65;color:#fff}
.pv-qual-pills{display:flex;flex-wrap:wrap;gap:.6rem;margin-bottom:.7rem}
.pv-qual-pills span{background:#EEF7E1;color:#1f6b35;border:2px solid #111;border-radius:999px;padding:.5rem 1.1rem;font:900 clamp(.78rem,1.1vw,.95rem) ${font};text-transform:uppercase;letter-spacing:.02em}
.pv-qual-pills.feat span{background:#F5C451;color:#3b1408}
.pv-qual-link{display:inline-block;margin-top:.8rem;color:#fff;font:800 clamp(1rem,1.4vw,1.2rem) ${font};text-decoration:underline;text-underline-offset:5px}
.pv-qual-r{display:grid;grid-template-columns:1fr 1fr;gap:clamp(1rem,3vw,2rem);background:#fff;border:2px solid #111;border-radius:22px;padding:clamp(1.2rem,3vw,2.4rem);justify-items:center}
.pv-seal{position:relative;width:min(100%,170px);aspect-ratio:1/1;display:grid;place-items:center;transition:transform .3s}
.pv-seal:hover{transform:rotate(-8deg) scale(1.05)}
.pv-seal svg{position:absolute;inset:0;width:100%;height:100%}
.pv-seal svg path{fill:#8CC63F;stroke:#D8EEC0;stroke-width:5;paint-order:stroke}
.pv-seal span{position:relative;display:flex;flex-direction:column;align-items:center;text-align:center;line-height:1}
.pv-seal b{font-family:'Playfair Display',system-ui,sans-serif;font-weight:700;font-size:clamp(1.9rem,3.4vw,2.8rem);color:#111}
.pv-seal small{font:900 clamp(.6rem,.95vw,.82rem) ${font};color:#111;letter-spacing:.02em;margin-top:.25rem;max-width:90%}
@media (max-width:900px){.pv-dif-grid{grid-template-columns:1fr 1fr}.pv-qual-card{grid-template-columns:1fr}}
@media (max-width:560px){.pv-dif-grid{grid-template-columns:1fr}.pv-dif-tag{font-size:.8rem}}
.pv-faq{background:#EFE4D6;border-radius:28px;padding:clamp(1.4rem,3vw,2.4rem) clamp(1rem,3vw,2.2rem)}
.pv-faq-title{text-align:center;font-family:'Playfair Display',system-ui,sans-serif;font-weight:900;font-size:clamp(3rem,8vw,6rem);line-height:1;letter-spacing:-.02em;color:#000;margin:0 0 clamp(1.2rem,3vw,2rem)}
.pv-faq-list{display:flex;flex-direction:column;gap:10px}
.pv-faq-item{display:flex;flex-direction:column;gap:10px}
.pv-faq-q{display:flex;align-items:center;justify-content:space-between;gap:1rem;width:100%;border:0;border-radius:20px;padding:1.15rem 1.4rem;cursor:pointer;text-align:left;font:800 clamp(1rem,1.6vw,1.2rem) ${font};letter-spacing:-.02em;color:#111;transition:filter .2s,transform .15s}
.pv-faq-q:hover{filter:brightness(1.04);transform:translateY(-1px)}
.pv-faq-q i{flex:0 0 auto;width:32px;height:32px;border-radius:9px;background:#222;color:#fff;display:grid;place-items:center}
.pv-faq-a{border-radius:20px;padding:1.4rem 1.4rem 2.6rem;font:500 clamp(1.05rem,2vw,1.5rem) ${font};letter-spacing:-.02em;line-height:1.4;color:#111;animation:pvFaq .25s ease}
@keyframes pvFaq{from{opacity:0;transform:translateY(-6px)}to{opacity:1;transform:none}}
.pv-about{background:#fff;border:1px solid rgba(139,94,60,.14);border-radius:22px;padding:1.2rem 1.4rem}
.pv-about-h{display:flex;width:100%;justify-content:space-between;align-items:center;background:none;border:0;cursor:pointer;padding:0;text-align:left;color:var(--rich-brown)}
.pv-about-h span{font:400 1.8rem ${font};line-height:1;color:var(--rich-brown)}
.pv-about-b{margin-top:.9rem;padding-top:.9rem;border-top:1px dashed rgba(139,94,60,.25)}
.pv-about-b p{font-family:${font};color:#4a3a2e;font-size:1rem;line-height:1.8;margin:0 0 .8rem;max-width:80ch}.pv-about-b p:last-child{margin:0}
.pv-gal{display:grid;grid-template-columns:84px 1fr;gap:12px;align-items:start}
.pv-ph{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;border:2px dashed rgba(139,94,60,.25)!important;background:#FBF3E4!important;cursor:default}
.pv-ph span{font-size:1.1rem;opacity:.45;display:flex;color:#8B5E3C}.pv-ph small{font:700 .62rem "Inter",system-ui,sans-serif;color:#a58a73;letter-spacing:.06em;text-transform:uppercase}
.pv-thumbs{display:flex;flex-direction:column;gap:10px;max-height:560px;overflow-y:auto;scrollbar-width:none}
.pv-thumbs::-webkit-scrollbar{display:none}
.pv-thumb{position:relative}
.pv-thumb.vid img{opacity:.55}.pv-play{position:absolute;inset:0;display:grid;place-items:center;color:#fff}.pv-play svg{background:rgba(0,0,0,.55);border-radius:50%;padding:8px;width:34px;height:34px}
.pv-arrow{position:absolute;top:50%;transform:translateY(-50%);width:46px;height:46px;border-radius:50%;border:0;background:#fff;color:var(--rich-brown);display:grid;place-items:center;cursor:pointer;box-shadow:0 8px 20px rgba(61,31,10,.18);transition:transform .2s;z-index:2}
.pv-arrow:hover{transform:translateY(-50%) scale(1.08)}.pv-arrow.l{left:14px}.pv-arrow.r{right:14px}
.pv-video{position:absolute;inset:0;width:100%;height:100%;border:0;object-fit:cover;background:#000}
.pv-hero{animation:pvIn .35s ease}@keyframes pvIn{from{opacity:0;transform:scale(.96)}to{opacity:1}}
.pv-share{display:flex;align-items:center;gap:8px;margin-top:14px;font:700 .8rem ${font};color:var(--aged-wood)}
.pv-share span{margin-right:4px;letter-spacing:.08em;text-transform:uppercase;font-size:.72rem}
.pv-share a,.pv-share button{width:36px;height:36px;border-radius:50%;border:1px solid rgba(139,94,60,.2);background:#fff;color:var(--rich-brown);display:grid;place-items:center;text-decoration:none;font-weight:900;cursor:pointer;transition:background .2s,color .2s}
.pv-share a:hover,.pv-share button:hover{background:var(--rich-brown);color:#fff}.pv-share a.wa{color:#1f9d55}.pv-share a.wa:hover{background:#1f9d55;color:#fff}
.pv-share em{font-style:normal;color:var(--forest-green)}
.pv-asks{display:flex;gap:8px;overflow-x:auto;scrollbar-width:none;margin:0 0 1.2rem;padding-bottom:2px}
.pv-asks::-webkit-scrollbar{display:none}
.pv-asks a{flex:0 0 auto;font:700 .84rem ${font};color:var(--rich-brown);text-decoration:none;border:1.5px solid #E7C27A;background:#FFF8EA;border-radius:12px;padding:.55rem .9rem;transition:background .2s}
.pv-asks a{display:inline-flex;align-items:center;gap:6px}.pv-asks a::before{content:'';width:14px;height:14px;flex-shrink:0;background:currentColor;-webkit-mask:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='black' stroke-width='2.2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M7.9 20A9 9 0 1 0 4 16.1L2 22Z'/%3E%3C/svg%3E") center/contain no-repeat;mask:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='black' stroke-width='2.2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M7.9 20A9 9 0 1 0 4 16.1L2 22Z'/%3E%3C/svg%3E") center/contain no-repeat}
.pv-asks a:hover{background:#F8E6C2}
.pv-big{text-align:center;font-family:'Playfair Display',system-ui,sans-serif;font-weight:900;text-transform:uppercase;font-size:clamp(2.6rem,7.5vw,6.4rem);line-height:.9;letter-spacing:-.04em;color:#000;margin:0 0 1.4rem}
.pv-recs-top{display:flex;justify-content:center;margin-bottom:clamp(1.6rem,4vw,3rem)}
.pv-blackbtn{display:inline-flex;align-items:center;gap:.7rem;background:#1c1512;color:#fff;font:800 1rem ${font};letter-spacing:-.02em;padding:.95rem 1.4rem;border-radius:12px;text-decoration:none;transition:transform .15s}
.pv-blackbtn span{width:26px;height:26px;border-radius:7px;background:#fff;color:#1c1512;display:grid;place-items:center;font-size:1.1rem;line-height:1}
.pv-blackbtn:hover{transform:translateY(-2px)}
.pv-recs-wrap{position:relative}
.pv-recs-arrow{position:absolute;top:30%;z-index:3;width:46px;height:46px;border-radius:50%;border:0;background:#fff;box-shadow:0 8px 20px rgba(0,0,0,.15);display:grid;place-items:center;cursor:pointer;color:#1c1512}
.pv-recs-arrow.l{left:-10px}.pv-recs-arrow.r{right:-10px}
.pv-rec{display:flex;gap:clamp(12px,2vw,28px);overflow-x:auto;scroll-snap-type:x mandatory;padding:4px 2px 12px;scrollbar-width:none}
.pv-rec::-webkit-scrollbar{display:none}
.pv-rc{flex:0 0 calc((100% - 56px) / 3);min-width:250px;scroll-snap-align:start;display:flex;flex-direction:column;align-items:center;text-align:center;gap:.7rem}
.pv-rc-img{position:relative;width:100%;aspect-ratio:1/1;display:grid;place-items:center}
.pv-rf{position:absolute;inset:4%;width:92%;height:92%;transition:transform 1s cubic-bezier(.2,.8,.2,1)}
.pv-rf ellipse,.pv-rf circle{fill:#EFE4D3;transition:fill .45s}
.pv-rf .pv-rf-dash{fill:none!important;stroke:rgba(255,255,255,.7);stroke-width:2;stroke-dasharray:6 10;opacity:0;transition:opacity .4s}
.pv-rc:hover .pv-rf{transform:rotate(30deg)}
.pv-rc:hover .pv-rf ellipse,.pv-rc:hover .pv-rf circle{fill:var(--rf)}
.pv-rc:hover .pv-rf-dash{opacity:1}
.pv-rc-img img{position:relative;width:70%;height:70%;object-fit:contain;filter:drop-shadow(0 18px 20px rgba(61,31,10,.28));transition:transform .4s}
.pv-rc:hover .pv-rc-img img{transform:scale(1.06) translateY(-4px)}
.pv-rc-img span{position:absolute;top:8%;right:8%;background:#c62828;color:#fff;font:900 .72rem ${font};padding:.3rem .6rem;border-radius:999px}
.pv-rc-name{font-family:'Playfair Display',system-ui,sans-serif;font-weight:900;text-transform:uppercase;font-size:clamp(1.5rem,2.4vw,2.2rem);line-height:.95;letter-spacing:-.035em;color:#000;text-decoration:none;margin-top:.4rem}
.pv-rc-ticks{list-style:none;display:flex;flex-wrap:wrap;justify-content:center;gap:.3rem 1rem;padding:0;margin:0}
.pv-rc-ticks li{display:flex;align-items:center;gap:.4rem;font:800 clamp(.95rem,1.3vw,1.15rem) ${font};letter-spacing:-.02em;color:#111}
.pv-rc-ticks i{font-style:normal;width:22px;height:22px;border-radius:50%;background:#E8590C;color:#fff;display:grid;place-items:center;font-size:.72rem;font-weight:900}
.pv-rc-buy{display:flex;align-items:center;justify-content:center;gap:1rem;margin-top:.3rem}
.pv-rc-price{display:flex;align-items:baseline;gap:.4rem;font-family:${font}}.pv-rc-price b{font-size:1.3rem;color:#000}.pv-rc-price s{font-size:.85rem;color:#9a8a7d}.pv-rc-price small{font-size:.78rem;color:#7a6457}
.pv-rc-add{position:relative;min-width:92px;border:2px solid #1c1512;color:#1c1512;background:#fff;border-radius:12px;padding:.45rem .8rem;font:900 .9rem ${font};cursor:pointer;display:flex;flex-direction:column;align-items:center;line-height:1.1;transition:.2s}
.pv-rc-add small{font:600 .62rem ${font}}.pv-rc-add:hover{background:#1c1512;color:#fff}
.pv-rc-add i{position:absolute;top:-8px;right:-8px;width:20px;height:20px;border-radius:50%;background:#c62828;color:#fff;font:800 .68rem ${font};font-style:normal;display:grid;place-items:center;border:2px solid #fff}
.pv-rc-step{display:flex;align-items:center;background:#1c1512;border-radius:12px;overflow:hidden;min-width:92px;justify-content:space-between}
.pv-rc-step button{border:0;background:transparent;color:#fff;width:30px;height:40px;font-size:1.1rem;font-weight:800;cursor:pointer}
.pv-rc-step span{color:#fff;font-weight:800}
.pv-thumb{width:72px;height:72px;border-radius:14px;border:2px solid transparent;background:#FBF1DC;padding:6px;cursor:pointer;flex-shrink:0}
.pv-thumb.on{border-color:var(--terracotta)}.pv-thumb img{width:100%;height:100%;object-fit:contain}
.pv-eyebrow{font:800 .74rem ${font};letter-spacing:.16em;text-transform:uppercase;color:var(--terracotta)}
.pv-title{font-family:'Playfair Display',serif;font-weight:900;color:var(--rich-brown);font-size:clamp(2rem,4.4vw,3.1rem);line-height:1.05;margin:.35rem 0 .7rem}
.pv-spice{display:flex;align-items:center;gap:3px;font:700 .8rem ${font};color:var(--aged-wood);margin-bottom:.9rem}
.pv-spice span{margin-right:6px}.pv-spice i{font-style:normal;filter:grayscale(1);opacity:.3}.pv-spice i.on{filter:none;opacity:1}
.pv-desc{font-family:${font};color:#5a4636;font-size:1rem;line-height:1.7;margin-bottom:1.3rem}
.pv-price{display:flex;flex-wrap:wrap;align-items:baseline;gap:.6rem;padding:1rem 0;border-top:1px solid rgba(139,94,60,.15)}
.pv-price b{font-family:'Playfair Display',serif;font-size:2.1rem;font-weight:900;color:var(--rich-brown)}
.pv-price s{font-family:${font};color:#9a8a7a;font-size:1.05rem}
.pv-mrp{font-family:${font};color:#9a8a7a;font-size:1.05rem}.pv-mrp s{font-size:inherit}
.pv-price em{font:800 .82rem ${font};font-style:normal;color:var(--forest-green);background:#E8F3E5;padding:.25rem .6rem;border-radius:999px}
.pv-tax{flex-basis:100%;font:500 .78rem ${font};color:var(--aged-wood)}
.pv-block{margin:.4rem 0 1.2rem}
.pv-label{display:flex;align-items:center;gap:6px;font:800 .78rem ${font};letter-spacing:.1em;text-transform:uppercase;color:var(--rich-brown);margin-bottom:.6rem}
.pv-sizes{display:flex;flex-wrap:wrap;gap:10px}
.pv-size{min-width:96px;display:flex;flex-direction:column;align-items:flex-start;gap:2px;padding:.7rem .95rem;border-radius:14px;border:1.8px solid rgba(61,31,10,.18);background:#fff;cursor:pointer;font-family:${font};transition:all .2s}
.pv-size span{font-weight:800;color:var(--rich-brown)}.pv-size small{color:var(--aged-wood);font-weight:600}
.pv-size:hover:not(:disabled){border-color:var(--terracotta)}
.pv-size.on{border-color:var(--terracotta);background:#FFF4EC;box-shadow:0 0 0 3px rgba(196,96,58,.15)}
.pv-size:disabled{opacity:.45;cursor:not-allowed;text-decoration:line-through}
.pv-buy{display:flex;flex-wrap:wrap;align-items:center;gap:10px;margin:.2rem 0 .6rem}
.pv-qty{display:inline-flex;align-items:center;border:1.8px solid rgba(61,31,10,.2);border-radius:999px;background:#fff;height:50px}
.pv-qty button{width:42px;height:100%;border:none;background:none;cursor:pointer;color:var(--rich-brown);display:flex;align-items:center;justify-content:center}
.pv-qty span{min-width:26px;text-align:center;font:800 1rem ${font};color:var(--rich-brown)}
.pv-btn{height:50px;padding:0 1.5rem;border-radius:999px;border:none;cursor:pointer;font:800 .9rem ${font};letter-spacing:.04em;display:inline-flex;align-items:center;justify-content:center;text-decoration:none;transition:transform .15s,box-shadow .2s}
.pv-btn:hover{transform:translateY(-1px)}
.pv-primary{background:var(--terracotta);color:#fff;box-shadow:0 12px 24px -12px rgba(196,96,58,.8);flex:1;min-width:150px}
.pv-dark{background:var(--rich-brown);color:#fff;flex:1;min-width:120px}
.pv-heart{width:50px;height:50px;border-radius:50%;border:1.8px solid rgba(61,31,10,.2);background:#fff;display:flex;align-items:center;justify-content:center;cursor:pointer;color:var(--rich-brown)}
.pv-heart.on{border-color:#C2273A;background:#FFF0F2}
.pv-incart{font:600 .85rem ${font};color:var(--forest-green)}.pv-incart a{color:var(--terracotta);font-weight:800}
.pv-note{font:600 .92rem ${font};color:#8A5A00;background:#FFF3DC;border-radius:14px;padding:.9rem 1rem;margin:.6rem 0}
.pv-pin{margin-top:1.2rem;padding:1rem;border-radius:18px;background:#fff;border:1px solid rgba(139,94,60,.14)}
.pv-pin-row{display:flex;gap:8px}
.pv-pin-row input{flex:1;height:46px;border-radius:12px;border:1.5px solid rgba(139,94,60,.3);padding:0 .9rem;font:700 1rem ${font};letter-spacing:.14em;color:var(--rich-brown);background:#FFFDF8;outline:none}
.pv-pin-row input:focus{border-color:var(--terracotta)}
.pv-pin-row button{height:46px;padding:0 1.2rem;border-radius:12px;border:none;background:var(--forest-green);color:#fff;font:800 .85rem ${font};cursor:pointer}
.pv-pin-msg{display:flex;flex-direction:column;gap:2px;margin-top:.6rem;font:500 .84rem ${font}}
.pv-pin-msg.good{color:#5a4636}.pv-pin-msg.good b{color:var(--forest-green)}.pv-pin-msg.bad{color:#B3261E;font-weight:700}
.pv-trust{list-style:none;padding:0;margin:1.2rem 0 0;display:grid;grid-template-columns:1fr 1fr;gap:10px}
.pv-trust li{display:flex;align-items:center;gap:8px;font:600 .82rem ${font};color:var(--rich-brown);background:rgba(255,255,255,.6);border-radius:12px;padding:.65rem .75rem}
.pv-trust svg{color:var(--terracotta);flex-shrink:0}
.pv-section{margin-top:clamp(3rem,7vw,5rem)}
.pv-h2{font-family:'Playfair Display',serif;font-weight:900;color:var(--rich-brown);font-size:clamp(1.5rem,3vw,2.1rem);margin-bottom:1.2rem}
.pv-pairs{display:grid;grid-template-columns:repeat(auto-fill,minmax(260px,1fr));gap:16px}
.pv-pair{display:flex;flex-direction:column;gap:6px;padding:1.1rem;border-radius:20px;background:#fff;border:1px solid rgba(139,94,60,.12);text-decoration:none;transition:transform .2s,box-shadow .2s}
.pv-pair:hover,.pv-card:hover{transform:translateY(-3px);box-shadow:0 18px 40px -24px rgba(61,31,10,.45)}
.pv-pair-imgs{display:flex;align-items:center;justify-content:center;gap:6px;background:#FBF1DC;border-radius:14px;padding:.8rem}
.pv-pair-imgs img{width:84px;height:84px;object-fit:contain}.pv-pair-imgs span{font:900 1.3rem ${font};color:var(--terracotta)}
.pv-pair b,.pv-card b{font-family:'Playfair Display',serif;color:var(--rich-brown);font-size:1.05rem}
.pv-pair small,.pv-card small{font:600 .8rem ${font};color:var(--aged-wood)}
.pv-similar{display:grid;grid-template-columns:repeat(auto-fill,minmax(200px,1fr));gap:16px}
.pv-card{display:flex;flex-direction:column;gap:6px;padding:1rem;border-radius:20px;background:#fff;border:1px solid rgba(139,94,60,.12);text-decoration:none;transition:transform .2s,box-shadow .2s}
.pv-card-img{aspect-ratio:1/1;border-radius:14px;background:radial-gradient(circle,#FFF8EA,#F3E1BC);display:flex;align-items:center;justify-content:center}
.pv-card-img img{width:78%;height:78%;object-fit:contain}
.pv-rating{display:inline-flex;align-items:center;gap:6px;font:600 .88rem ${font};color:var(--aged-wood);text-decoration:none;margin:-.3rem 0 .8rem}
.pv-rating b{color:var(--rich-brown)}
.pv-stars{color:#E8A820;letter-spacing:1px}.pv-stars i{font-style:normal;color:rgba(139,94,60,.25)}.pv-stars.big{font-size:1.3rem}
.pv-feats{list-style:none;padding:0;margin:-.4rem 0 1.2rem;display:flex;flex-wrap:wrap;gap:8px}
.pv-feats li{display:inline-flex;align-items:center;gap:5px;font:700 .78rem ${font};color:var(--forest-green);background:#E8F3E5;border-radius:999px;padding:.35rem .75rem}
.pv-fssai{display:flex;align-items:flex-start;gap:6px;font:700 .8rem/1.45 ${font};color:var(--aged-wood);margin-top:.9rem;letter-spacing:.03em;overflow-wrap:anywhere}.pv-fssai svg{color:var(--forest-green);flex-shrink:0;margin-top:1px}
.pv-care{margin-top:.45rem}.pv-care a{color:inherit;text-decoration:underline;text-underline-offset:2px}
.pv-details{display:grid;grid-template-columns:repeat(auto-fill,minmax(230px,1fr));gap:12px}
.pv-detail{background:#fff;border-radius:20px;padding:1.1rem 1.2rem;border:1px solid rgba(139,94,60,.12)}
.pv-detail.wide{grid-column:1/-1}
.pv-detail p{font:500 .92rem ${font};color:#5a4636;line-height:1.6;margin-top:.3rem}
.pv-dhead{display:flex;align-items:center;gap:8px;font:800 .8rem ${font};letter-spacing:.08em;text-transform:uppercase;color:var(--rich-brown)}
.pv-dhead svg{color:var(--terracotta)}
.pv-ings{display:flex;flex-wrap:wrap;gap:8px;margin-top:.7rem}
.pv-ings span{font:700 .86rem ${font};color:var(--rich-brown);background:#FBF1DC;border:1px solid rgba(139,94,60,.15);border-radius:999px;padding:.45rem .9rem}
.pv-dnote{font:500 .8rem ${font} !important;color:var(--aged-wood) !important;margin-top:.6rem}
.pv-notify{margin:.6rem 0;padding:1rem;border-radius:16px;background:#FFF6EC;border:1px dashed rgba(196,96,58,.45)}
.pv-notify p{font:500 .86rem ${font};color:#5a4636;margin:.35rem 0 .6rem}
.pv-notify-ok{font:700 .88rem ${font};color:var(--forest-green);background:#E8F3E5;border-radius:12px;padding:.7rem .9rem}
.pv-rv-head{display:flex;align-items:center;justify-content:space-between;gap:1rem;flex-wrap:wrap}
.pv-rv-empty{font:500 .95rem ${font};color:var(--aged-wood);margin-top:.9rem}
.pv-rv-form{margin-top:1rem;padding:1.2rem;border-radius:20px;background:#fff;border:1px solid rgba(139,94,60,.14);display:flex;flex-direction:column;gap:.7rem;max-width:640px}
.pv-rv-form input,.pv-rv-form textarea{width:100%;border:1.5px solid rgba(139,94,60,.3);border-radius:12px;padding:.75rem .9rem;font:500 .95rem ${font};color:var(--rich-brown);background:#FFFDF8;outline:none;resize:vertical}
.pv-rv-form input:focus,.pv-rv-form textarea:focus{border-color:var(--terracotta)}
.pv-rv-row{display:grid;grid-template-columns:1fr 1fr;gap:.6rem}
.pv-rv-pick{display:flex;gap:2px}
.pv-rv-pick button{border:none;background:none;font-size:1.9rem;line-height:1;cursor:pointer;color:rgba(139,94,60,.25);padding:0 2px;transition:transform .15s}
.pv-rv-pick button.on{color:#E8A820}.pv-rv-pick button:hover{transform:scale(1.15)}
.pv-rv-box{margin-top:1rem;background:#fff;border:1px solid rgba(139,94,60,.16);border-radius:18px;padding:1.6rem 1rem 1.8rem;display:flex;flex-direction:column;align-items:center;text-align:center}
.pv-rv-art{width:200px;height:110px}
.pv-rv-q{font:500 .95rem ${font};color:#8a7768;margin:.6rem 0 .3rem}
.pv-rv-a{font:500 1.05rem ${font};color:#3d2b1f;max-width:440px;line-height:1.5;margin:0}
.pv-rv-login{margin-top:.8rem;font:800 .9rem ${font};color:var(--terracotta);text-decoration:none}
.pv-rv-grid{display:grid;grid-template-columns:260px minmax(0,1fr);gap:1.4rem;margin-top:1.2rem;align-items:start}
.pv-rv-sum{display:flex;flex-direction:column;align-items:center;gap:4px;background:#fff;border-radius:20px;padding:1.3rem;border:1px solid rgba(139,94,60,.12);position:sticky;top:130px}
.pv-rv-sum>b{font:900 3rem 'Playfair Display',serif;color:var(--rich-brown);line-height:1}
.pv-rv-sum small{font:600 .82rem ${font};color:var(--aged-wood)}
.pv-rv-bars{width:100%;margin-top:.8rem;display:flex;flex-direction:column;gap:5px}
.pv-rv-bars div{display:grid;grid-template-columns:30px 1fr 24px;align-items:center;gap:6px;font:700 .76rem ${font};color:var(--aged-wood)}
.pv-rv-bars i{display:block;height:8px;border-radius:8px;background:rgba(139,94,60,.12);overflow:hidden}
.pv-rv-bars em{display:block;height:100%;background:#E8A820;border-radius:8px}
.pv-rv-list{display:flex;flex-direction:column;gap:12px}
.pv-rv{background:#fff;border-radius:20px;padding:1.1rem 1.2rem;border:1px solid rgba(139,94,60,.12)}
.pv-rv-top{display:flex;align-items:center;gap:10px}
.pv-rv-top>span:nth-child(2){flex:1;display:flex;flex-direction:column;font-family:${font}}
.pv-rv-top b{color:var(--rich-brown);font-size:.95rem}.pv-rv-top small{color:var(--aged-wood);font-size:.78rem}
.pv-rv-av{width:40px;height:40px;border-radius:50%;background:var(--turmeric);color:var(--rich-brown);display:flex;align-items:center;justify-content:center;font:900 1rem 'Playfair Display',serif;flex-shrink:0}
.pv-rv p{font:500 .94rem ${font};color:#4a3a2c;line-height:1.65;margin-top:.7rem;white-space:pre-line}
.pv-rv-photo{margin-top:.7rem;max-height:160px;border-radius:12px}
.pv-more{align-self:flex-start;border:none;background:none;font:800 .88rem ${font};color:var(--terracotta);cursor:pointer;padding:.3rem 0}
.pv-sticky{display:none}
.pv-sk{border-radius:18px;background:linear-gradient(90deg,#efe3c8 25%,#f7eedb 50%,#efe3c8 75%);background-size:200% 100%;animation:pvsk 1.2s infinite}
@keyframes pvsk{to{background-position:-200% 0}}
@keyframes pvspin{to{transform:rotate(360deg)}}
@media (max-width:860px){
 .pv-grid{grid-template-columns:1fr}.pv-gallery{position:static}.pv-gal{grid-template-columns:1fr}.pv-thumbs{flex-direction:row;order:2;max-height:none;overflow-x:auto}.pv-rc{flex-basis:80%}.pv-recs-arrow{display:none}.pv-arrow{width:38px;height:38px}
 .pv-rv-grid{grid-template-columns:1fr}.pv-rv-sum{position:static}.pv-rv-row{grid-template-columns:1fr}
 .pv-trust{grid-template-columns:1fr}
 .pv-sticky{display:flex;position:fixed;left:0;right:0;bottom:0;z-index:60;align-items:center;justify-content:space-between;gap:12px;padding:.7rem 16px calc(.7rem + env(safe-area-inset-bottom));background:#FFFDF8;box-shadow:0 -10px 30px rgba(61,31,10,.12)}
 .pv-sticky div{display:flex;flex-direction:column}.pv-sticky b{font:800 1.25rem ${font};color:#2b1308;letter-spacing:-.01em}.pv-sticky small{font:600 .75rem ${font};color:var(--aged-wood)}
 .pv-sticky .pv-btn{flex:0 0 auto;min-width:150px;display:inline-flex;align-items:center;justify-content:center;gap:8px;background:var(--btn,#7A1426);color:#fff;box-shadow:none}
}
@media (prefers-reduced-motion:reduce){.pv-ring{animation:none}}
/* ---- product hero: cream page, photo on a colour card, everything needed to buy in the first screen ---- */
.pv-band{position:relative;width:100vw;margin-left:calc(50% - 50vw);margin-top:calc(-1 * clamp(130px, 18vw, 160px));background:linear-gradient(180deg,#FFF9EF 0%,#FFF4E4 74%,#F4ECD8 100%);color:#241815;overflow:hidden;overflow:clip}
.pv-band-in{position:relative;max-width:1200px;margin:0 auto;padding:114px clamp(16px,4vw,40px) clamp(1.6rem,3vw,2.4rem)}
.pv-band .pv-grid{grid-template-columns:minmax(0,1fr) minmax(0,1fr);grid-template-areas:none;gap:clamp(1.5rem,3.6vw,2.9rem);align-items:start}
.pv-band .pv-gallery{position:sticky;top:110px;min-width:0}
.pv-band .pv-info{min-width:0}
/* photo card in the product's colour */
.pv-band .pv-stage{position:relative;width:100%;margin:0;aspect-ratio:1/.84;border-radius:32px;overflow:hidden;display:grid;place-items:center;background:radial-gradient(circle at 50% 60%,rgba(246,213,122,.55) 0,rgba(246,213,122,0) 56%),radial-gradient(circle at 18% 8%,rgba(255,255,255,.12),transparent 42%),var(--bg);box-shadow:0 30px 60px -32px rgba(80,25,15,.6)}
.pv-band.light .pv-stage{background:radial-gradient(circle at 50% 60%,rgba(255,255,255,.7) 0,rgba(255,255,255,0) 58%),var(--bg);box-shadow:0 30px 60px -34px rgba(80,25,15,.45)}
.pv-band .pv-ring{display:none}
/* gold lotus: opens petal by petal when the page appears (LotusSvg "opening"), then breathes slowly */
.pv-band .pv-blob{position:absolute;width:112%;height:112%;left:-6%;top:6%;overflow:visible;transform-origin:50% 70%;animation:pvBlob 7s ease-in-out 2s infinite alternate;pointer-events:none}
@keyframes pvBlob{from{transform:scale(1)}to{transform:scale(1.03)}}
.pv-band .pv-hero{position:relative;z-index:2;width:72%;height:72%;object-fit:contain;margin-top:6%;filter:drop-shadow(0 28px 26px rgba(0,0,0,.4));animation:pvIn .35s ease,pvFloat 5s ease-in-out .35s infinite alternate}
.pv-band .pv-stage:hover .pv-hero{transform:none}
@keyframes pvFloat{to{transform:translateY(-8px)}}
.pv-band .pv-video{z-index:2;border-radius:inherit}
.pv-spark{position:absolute;z-index:1;display:block;color:#F6D57A;width:20px;height:20px;pointer-events:none;animation:pvTw 2.8s ease-in-out infinite}
.pv-band.light .pv-spark{color:rgba(122,20,38,.42)}
.pv-spark.s1{right:9%;top:11%;width:22px;height:22px}.pv-spark.s2{left:11%;bottom:15%;width:14px;height:14px;animation-delay:.9s}.pv-spark.s3{right:15%;bottom:21%;width:12px;height:12px;animation-delay:1.6s}
@keyframes pvTw{0%,100%{transform:scale(.75) rotate(0);opacity:.6}50%{transform:scale(1.1) rotate(15deg);opacity:1}}
/* gold stamp; the ring turns, the words in the middle stay upright */
.pv-stamp{position:absolute;top:22px;left:22px;width:clamp(84px,8.4vw,108px);aspect-ratio:1/1;z-index:3;animation:pvSpin2 24s linear infinite}
.pv-stamp svg{display:block;width:100%;height:100%;overflow:visible;filter:drop-shadow(0 8px 14px rgba(0,0,0,.22))}
.pv-stamp circle{fill:#F6D57A;stroke:none}
.pv-stamp circle.in{fill:none;stroke:rgba(90,26,18,.35);stroke-width:1.2}
.pv-stamp text{fill:#5A1A12;font:800 10px ${font};letter-spacing:2px}
.pv-stamp g text.big{font:900 21px 'Playfair Display',Georgia,serif;letter-spacing:0}.pv-stamp g text.sm{font:800 8.5px ${font};letter-spacing:2px}
.pv-stamp g{animation:pvSpinBack 24s linear infinite;transform-origin:60px 60px}
@keyframes pvSpin2{to{transform:rotate(360deg)}}@keyframes pvSpinBack{to{transform:rotate(-360deg)}}
.pv-band .pv-badge{top:20px;right:20px;left:auto;z-index:3}
.pv-band .pv-arrow{display:grid;z-index:4;width:42px;height:42px;background:rgba(255,255,255,.92)}
.pv-band .pv-thumbs{display:flex;flex-direction:row;justify-content:center;gap:10px;margin-top:12px;max-height:none;overflow-x:auto;scrollbar-width:none}
.pv-band .pv-thumb{flex:none;width:64px;height:64px;border-radius:14px;background:var(--bg);border:2px solid transparent;padding:6px}
.pv-band .pv-thumb.on{border-color:var(--btn);box-shadow:0 0 0 3px color-mix(in srgb,var(--btn) 18%,transparent)}
.pv-dots{display:none}
/* details */
.pv-band .pv-crumbs{margin:0 0 10px;font-size:.8rem}
.pv-band .pv-crumbs,.pv-band .pv-crumbs a,.pv-band .pv-crumbs svg{color:#8a7568;opacity:1}
.pv-band .pv-crumbs span[aria-current]{color:#2b1308;font-weight:700;opacity:1}
.pv-kicker{font:800 .72rem ${font};letter-spacing:.16em;text-transform:uppercase;color:var(--btn);margin:0 0 6px}
.pv-band .pv-title{font-family:'Playfair Display',Georgia,serif;font-weight:900;text-transform:none;color:#2b1308;font-size:clamp(2.1rem,3.7vw,3rem);line-height:1.02;letter-spacing:-.02em;margin:0 0 8px;overflow-wrap:anywhere}
.pv-meta{display:flex;flex-wrap:wrap;align-items:center;gap:6px 18px;margin:0 0 10px}
.pv-band .pv-rating{display:inline-flex;align-items:center;gap:5px;font:700 .85rem ${font};color:#2b1308;text-decoration:none}
.pv-band .pv-rating svg{color:#E0A100}
.pv-chili{display:inline-flex;align-items:center;gap:2px}.pv-chili small{font:700 .78rem ${font};color:#5b4a42;margin-right:6px}
.pv-heat{position:absolute;left:18px;bottom:18px;z-index:3;padding:6px 10px 6px 12px;border-radius:999px;background:rgba(255,250,240,.95);box-shadow:0 8px 18px -8px rgba(0,0,0,.35);font-size:13px}
.pv-chili i{font-style:normal;display:inline-flex;filter:grayscale(1);opacity:.35}.pv-chili i.on{filter:none;opacity:1}.pv-chili svg{width:1.5em;height:1.5em}
.pv-descw{position:relative;max-width:470px;margin:0 0 14px}
.pv-band .pv-desc{font:500 .95rem/1.55 ${font};color:#5b4a42;letter-spacing:0;margin:0;display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:2;line-clamp:2;overflow:hidden}
.pv-descw.open .pv-desc{display:block;-webkit-line-clamp:unset;line-clamp:none;overflow:visible}
.pv-more{position:absolute;right:0;bottom:0;border:0;margin:0;padding:0 0 0 2.4em;background:linear-gradient(90deg,rgba(255,247,234,0),#FFF7EA 2em);font:700 .8rem/1.84 ${font};color:var(--btn);cursor:pointer;text-decoration:underline;text-underline-offset:3px}
.pv-descw.open .pv-more{position:static;padding:0;background:none;margin-top:2px}
.pv-ticks{list-style:none;display:flex;flex-wrap:wrap;gap:8px;padding:0;margin:0 0 16px}
.pv-ticks li{display:inline-flex;align-items:center;gap:6px;font:700 .8rem ${font};padding:7px 12px 7px 8px;border-radius:999px;background:#EAF4EC;color:#1E6B3E}
.pv-ticks i{flex:none;width:18px;height:18px;border-radius:50%;background:#1E6B3E;color:#fff;display:grid;place-items:center;font-style:normal}
/* price, sizes (price per 100 g, best value), buy */
.pv-buybox{max-width:530px}
.pv-band .pv-price{display:flex;flex-wrap:wrap;align-items:baseline;gap:10px;border:0;padding:0;margin:0}
.pv-band .pv-price b{font:800 2.15rem/1 ${font};letter-spacing:-.02em;color:#2b1308}
.pv-band .pv-price .pv-mrp{font:600 .95rem ${font};color:#8a7568;opacity:1}
.pv-band .pv-price .pv-mrp s{color:inherit;opacity:1;text-decoration-thickness:1.5px}
.pv-band .pv-price em{align-self:center;font:800 .8rem ${font};font-style:normal;color:#fff;background:#1E6B3E;padding:5px 10px;border-radius:8px}
.pv-band .pv-tax{flex-basis:100%;font:500 .8rem ${font};color:#8a7568;opacity:1;margin:5px 0 12px}
.pv-band .pv-sizes{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px;margin:0 0 12px;max-width:470px}
.pv-band .pv-size{position:relative;min-width:0;display:block;text-align:left;padding:11px 12px 10px;border-radius:16px;border:1.5px solid #E6D5C1;background:#fff;cursor:pointer;container-type:inline-size;transition:border-color .2s,box-shadow .2s,background .2s,transform .15s}
.pv-band .pv-size:hover:not(:disabled){border-color:color-mix(in srgb,var(--btn) 45%,#E6D5C1)}
.pv-band .pv-size:active:not(:disabled){transform:scale(.97)}
.pv-band .pv-size>span{display:block;font:800 .95rem ${font};color:#2b1308}
.pv-band .pv-size>b{display:block;font:700 .92rem ${font};color:#2b1308;margin-top:2px}
.pv-band .pv-size>small{display:block;font:500 .7rem ${font};color:#8a7568;margin-top:3px}
.pv-band .pv-size.on{border-color:var(--btn);background:#FFF4EF;box-shadow:0 0 0 3px color-mix(in srgb,var(--btn) 16%,transparent)}
.pv-band .pv-size:disabled{opacity:.55;cursor:not-allowed}
.pv-best{position:absolute;top:-10px;right:8px;font:800 .6rem ${font};font-style:normal;letter-spacing:.02em;color:#fff;background:#1E6B3E;padding:3px 8px;border-radius:999px;white-space:nowrap}
.pv-band .pv-size .pv-save{display:none;color:#1E6B3E;font-weight:700}
.pv-best .sv{color:inherit;font-weight:inherit}
@container (max-width:119px){.pv-best .sv{display:none}.pv-band .pv-size .pv-save{display:block}}
.pv-band .pv-buy{display:flex;flex-wrap:nowrap;align-items:center;gap:10px;margin:0;max-width:530px}
.pv-band .pv-qty{flex:none;height:52px;border:1.5px solid #E2CDB4;background:#fff;color:#2b1308;border-radius:999px}
.pv-band .pv-qty button,.pv-band .pv-qty span{color:#2b1308}
.pv-band .pv-btn{height:52px;border-radius:999px;font:800 1rem ${font}}
.pv-band .pv-primary{flex:1 1 auto;min-width:0;display:inline-flex;align-items:center;justify-content:center;gap:9px;background:var(--btn);color:#fff;box-shadow:0 14px 26px -14px var(--btn)}
.pv-band .pv-dark{flex:0 0 auto;min-width:0;padding:0 24px;background:#241815;color:#fff;border:0}
.pv-band .pv-heart{flex:0 0 52px;width:52px;height:52px;border-radius:50%;border:1.5px solid #E2CDB4;background:#fff;color:#2b1308}
.pv-band .pv-incart{color:#4a3a33;margin:.7rem 0 0}.pv-band .pv-incart a{color:var(--btn);font-weight:700}
.pv-band .pv-note{background:#fff;border:1px solid #E6D5C1;color:#4a3a33}
.pv-facts{display:flex;flex-wrap:wrap;gap:8px 14px;list-style:none;margin:12px 0 0;padding:11px 14px;border-radius:16px;background:#fff;border:1px dashed #E3CCB0;max-width:530px}
.pv-facts li{display:inline-flex;align-items:center;gap:6px;font:600 .76rem ${font};color:#4a3a33}
.pv-facts svg{flex:none;color:var(--btn)}
.pv-band .eta{max-width:530px}
.pv-band .pv-share{justify-content:flex-start;color:#5b4a42;margin-top:16px}
.pv-band .pv-share a,.pv-band .pv-share button{background:#fff;border-color:#E6D5C1;color:#2b1308}
.pv-service{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.3fr);gap:1rem;margin:1.6rem 0 1rem;align-items:start}
.pv-service .pv-pin{margin-top:0}
.pv-service .pv-trust{margin-top:0}
.pv-service .pv-asks{margin:.9rem 0 0}
@media (max-width:960px){.pv-band-in{padding-top:98px}}
@media (max-width:900px){
  .pv-band .pv-grid{grid-template-columns:minmax(0,1fr);gap:16px;max-width:600px;margin:0 auto}
  .pv-band .pv-gallery{position:relative;top:auto}
  .pv-band .pv-stage{aspect-ratio:1/.68;border-radius:26px}
  .pv-heat{left:12px;bottom:12px;font-size:12px}
  .pv-band .pv-thumbs{display:none}
  .pv-dots{position:absolute;right:16px;bottom:22px;z-index:4;display:flex;gap:6px}
  .pv-dots span{width:8px;height:8px;border-radius:999px;background:rgba(255,250,240,.5);transition:width .25s,background .25s}
  .pv-dots span.on{width:20px;background:#FFF8EC}
  .pv-band.light .pv-dots span{background:rgba(43,19,8,.28)}.pv-band.light .pv-dots span.on{background:#2b1308}
  .pv-band .pv-hero{width:66%;height:66%}
  .pv-stamp{width:78px;top:14px;left:14px}
  .pv-band .pv-badge{top:14px;right:14px}
  .pv-band .pv-title{font-size:clamp(1.9rem,8.4vw,2.5rem)}
  .pv-band .pv-desc{font-size:.9rem}.pv-descw{max-width:none}
  .pv-buybox,.pv-band .pv-sizes,.pv-band .pv-buy,.pv-facts,.pv-band .eta{max-width:none}
  .pv-service{grid-template-columns:minmax(0,1fr)}
}
@media (max-width:560px){
  .pv-band .pv-buy{display:grid;grid-template-columns:auto minmax(0,1fr) 52px}
  .pv-band .pv-buy .pv-qty{grid-column:1;grid-row:1}
  .pv-band .pv-buy .pv-primary{grid-column:2 / 4;grid-row:1}
  .pv-band .pv-buy .pv-dark{grid-column:1 / 3;grid-row:2}
  .pv-band .pv-buy .pv-heart{grid-column:3;grid-row:2}
}
@media (prefers-reduced-motion:reduce){.pv-band .pv-blob,.pv-spark,.pv-stamp,.pv-stamp g,.pv-band .pv-hero{animation:none}}

`;
