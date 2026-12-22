'use client';
// Amazon-style 2×2 cards.
//  • <BudgetCards/>  homepage "Shop by budget" row (prices, categories, combo discount — all live from the admin)
//  • <CartBoost/>    cart: "Reach free delivery" + "Build a Combo Box"
import { useEffect, useMemo } from 'react';
import Link from 'next/link';
import { ChevronRight, Plus, Check } from 'lucide-react';
import { useShop, loadCatalog, findShopProduct, addToCart, lineKey, rupees } from './shopStore';
import { useWebProducts, useBundles, photoFor, slugify, FALLBACK_IMG } from './shopKit';

const okVar = (v) => v && v.inStock !== false && Number(v.price) > 0;
const cheapest = (p) => (p?.variants || []).filter(okVar).sort((a, b) => a.price - b.price)[0];
const CAT_LINK = {
  pickles: '/products?category=Prepared%20Foods#shop',
  podis: '/products?category=Salts,%20spices,%20soups#shop',
  snacks: '/products?category=Ready-to-eat%20savouries#shop',
  sweets: '/products?category=Indian%20Sweets%20%26%20Snacks#shop',
  groceries: '/products?category=Groceries#shop',
};
const TINTS = { pickles: ['#F8E1D2', '#F3D3C0'], podis: ['#F6D3C6', '#F1C6B6'], snacks: ['#F7E5B8', '#F2DDB0'], sweets: ['#F6DEC9', '#F3D8C0'], combo: ['#E2EDDA', '#D8E6CE'], groceries: ['#E4EDD3', '#D9E6C4'] };

function useProducts() {
  const { catalog } = useShop();
  const web = useWebProducts();
  useEffect(() => { loadCatalog(); }, []);
  const list = useMemo(() => (catalog?.products || []).filter((p) => !p.hidden && cheapest(p)), [catalog]);
  const photo = (p) => photoFor(web, p.name, /^https?:/.test(p.image || '') ? p.image : '');
  return { catalog, list, photo };
}

function Tile({ p, photo, tint, sticker, href, onAdd, added }) {
  const inner = (
    <>
      <span className="bc-ph" style={{ background: tint }}>
        <img src={photo(p) || FALLBACK_IMG} alt="" loading="lazy" onError={(e) => { e.currentTarget.src = FALLBACK_IMG; }} />
        {sticker && <span className={`bc-stk${added ? ' ok' : ''}`}>{added ? <Check size={18} strokeWidth={3} /> : sticker}</span>}
      </span>
      <b>{p.name}</b>
    </>
  );
  return onAdd
    ? <button type="button" className="bc-ti" onClick={onAdd} aria-label={`Add ${p.name} to cart`}>{inner}</button>
    : <Link href={href} className="bc-ti">{inner}</Link>;
}

function Card({ accent, title, link, linkText, children }) {
  return (
    <article className="bc-card">
      <Link href={link} className="bc-h"><h3><em>{accent}</em> <span>|</span> {title}</h3><ChevronRight size={22} /></Link>
      <div className="bc-g4">{children}</div>
      <Link href={link} className="bc-more">{linkText} →</Link>
    </article>
  );
}

const Sticker = ({ top, val }) => <>{top && <small>{top}</small>}<strong>{val}</strong></>;

export default function BudgetCards() {
  const { list, photo, catalog } = useProducts();
  const { data: bundles } = useBundles();
  const cards = useMemo(() => {
    if (!list.length) return [];
    const out = [];
    // 1. cheapest everyday picks — first price band that has 4 products
    for (const cap of [199, 249, 299, 399]) {
      const hits = list.filter((p) => cheapest(p).price <= cap).sort((a, b) => cheapest(a).price - cheapest(b).price);
      if (hits.length >= 4) {
        const mixed = [...new Map(hits.map((p) => [p.category, p])).values(), ...hits].filter((p, i, a) => a.indexOf(p) === i).slice(0, 4);
        out.push({ key: 'budget', accent: `Under ${rupees(cap)}`, title: 'Everyday favourites', link: '/products#shop', linkText: 'See all', items: mixed, tint: (p) => (TINTS[p.category] || TINTS.pickles)[0], sticker: (p) => <Sticker top="Only" val={rupees(cheapest(p).price)} /> });
        break;
      }
    }
    // 2. combo box picks (Admin → Bundles)
    const cb = bundles?.combo;
    const pct = Math.max(0, ...((cb?.tiers || []).map((t) => Number(t.percent) || 0)));
    if (cb && cb.enabled !== false && pct > 0) {
      const names = (cb.products || []).map((x) => (typeof x === 'string' ? x : x?.name));
      const items = names.map((n) => findShopProduct(catalog, n)).filter((p) => p && cheapest(p)).slice(0, 4);
      if (items.length >= 4) out.push({ key: 'combo', accent: `Up to ${pct}% off`, title: 'Combo Box picks', link: '/combo-box', linkText: 'Build your box', items, href: () => '/combo-box', tint: () => TINTS.combo[0], sticker: () => <Sticker top="Save" val={`${pct}%`} /> });
    }
    // 3 & 4. categories (snacks, sweets; podis/pickles fill in if one is short)
    // groceries always keep one card (the last one) when there are 4+ grocery products
    const groc = list.filter((p) => p.category === 'groceries').length >= 4;
    const cats = [['snacks', 'Tea-time snacks'], ['sweets', 'Sweets & laddus'], ['podis', 'Karam podis'], ['pickles', 'Andhra pickles']];
    for (const [c, t] of cats) {
      if (out.length >= (groc ? 3 : 4)) break;
      const items = list.filter((p) => p.category === c).sort((a, b) => cheapest(a).price - cheapest(b).price).slice(0, 4);
      if (items.length < 4) continue;
      out.push({ key: c, accent: `Starting ${rupees(cheapest(items[0]).price)}`, title: t, link: CAT_LINK[c], linkText: 'See all', items, tint: (p, i) => TINTS[c][i % 2], sticker: (p) => <Sticker top="From" val={rupees(cheapest(p).price)} /> });
    }
    if (groc) {
      const items = list.filter((p) => p.category === 'groceries').sort((a, b) => cheapest(a).price - cheapest(b).price).slice(0, 4);
      out.push({ key: 'groceries', accent: `Starting ${rupees(cheapest(items[0]).price)}`, title: 'Kitchen groceries', link: CAT_LINK.groceries, linkText: 'See all', items, tint: (p, i) => TINTS.groceries[i % 2], sticker: (p) => <Sticker top="From" val={rupees(cheapest(p).price)} /> });
    }
    return out.slice(0, 4);
  }, [list, bundles, catalog]);

  if (cards.length < 2) return null;
  return (
    <section className="bc-sec" aria-label="Shop by budget">
      <h2 className="bc-title">Shop by budget</h2>
      <div className="bc-row">
        {cards.map((c) => (
          <Card key={c.key} accent={c.accent} title={c.title} link={c.link} linkText={c.linkText}>
            {c.items.map((p, i) => <Tile key={p.name} p={p} photo={photo} tint={c.tint(p, i)} sticker={c.sticker(p)} href={c.href ? c.href(p) : `/products/${slugify(p.name)}`} />)}
          </Card>
        ))}
      </div>
      <style>{CSS}</style>
    </section>
  );
}

export function CartBoost() {
  const { list, photo, catalog } = useProducts();
  const { cart } = useShop();
  const { data: bundles } = useBundles();
  const inCart = new Set(cart.map((x) => String(x.name).toLowerCase()));
  const total = cart.reduce((s, x) => s + (Number(x.price) || 0) * (Number(x.qty) || 0), 0);
  const free = catalog?.delivery?.free || 0;
  const gap = Math.max(0, free - total);

  const fill = useMemo(() => {
    const pool = list.filter((p) => !inCart.has(p.name.toLowerCase()));
    if (gap > 0) {
      // products that close the gap with the least extra spend, then the cheapest ones
      const close = pool.filter((p) => cheapest(p).price >= gap).sort((a, b) => cheapest(a).price - cheapest(b).price);
      const rest = pool.filter((p) => !close.includes(p)).sort((a, b) => cheapest(b).price - cheapest(a).price);
      return [...close, ...rest].slice(0, 4);
    }
    return pool.sort((a, b) => cheapest(a).price - cheapest(b).price).slice(0, 4);
  }, [list, gap, cart]); // eslint-disable-line react-hooks/exhaustive-deps

  const cb = bundles?.combo;
  const pct = Math.max(0, ...((cb?.tiers || []).map((t) => Number(t.percent) || 0)));
  const comboItems = useMemo(() => {
    if (!cb || cb.enabled === false || !pct) return [];
    const names = (cb.products || []).map((x) => (typeof x === 'string' ? x : x?.name));
    return names.map((n) => findShopProduct(catalog, n)).filter((p) => p && cheapest(p)).slice(0, 4);
  }, [cb, pct, catalog]);

  if (!cart.length || (fill.length < 4 && comboItems.length < 4)) return null;
  const add = (p) => { const v = cheapest(p); addToCart({ name: p.name, weight: v.label, price: v.price, image: photo(p), category: p.categoryName || '' }); };
  const isIn = (p) => { const v = cheapest(p); return cart.some((x) => lineKey(x) === lineKey({ name: p.name, weight: v.label })); };

  return (
    <section className="bc-sec bc-cart" aria-label="Add more">
      <div className="bc-row two">
        {fill.length >= 4 && (
          <Card accent={gap > 0 ? `Add ${rupees(gap)} more` : 'Free delivery unlocked'} title={gap > 0 ? 'Reach free delivery' : 'Add a favourite'} link="/products#shop" linkText="Shop more">
            {fill.map((p, i) => <Tile key={p.name} p={p} photo={photo} tint={(TINTS[p.category] || TINTS.pickles)[i % 2]} sticker={<Sticker val={rupees(cheapest(p).price)} />} added={isIn(p)} onAdd={() => add(p)} />)}
          </Card>
        )}
        {comboItems.length >= 4 && (
          <Card accent={`Up to ${pct}% off`} title="Build a Combo Box" link="/combo-box" linkText="Open Combo Box">
            {comboItems.map((p, i) => <Tile key={p.name} p={p} photo={photo} tint={TINTS.combo[i % 2]} sticker={<Sticker top="Save" val={`${pct}%`} />} href="/combo-box" />)}
          </Card>
        )}
      </div>
      <style>{CSS}</style>
    </section>
  );
}

const CSS = `
.bc-sec{font-family:"Inter",system-ui,sans-serif;color:#2A120A}
.bc-title{font:800 clamp(1.15rem,2vw,1.4rem) "Inter",system-ui,sans-serif;letter-spacing:-.01em;margin:2rem 0 1rem}
.bc-row{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:16px}
.bc-row.two{grid-template-columns:repeat(2,minmax(0,1fr))}
.bc-card{display:flex;flex-direction:column;background:#fff;border:1px solid rgba(61,31,10,.08);border-radius:22px;padding:18px 16px 14px;box-shadow:0 8px 24px rgba(61,31,10,.05);transition:box-shadow .25s,transform .25s;min-width:0}
.bc-card:hover{box-shadow:0 16px 34px rgba(61,31,10,.1);transform:translateY(-2px)}
.bc-h{display:flex;justify-content:space-between;align-items:flex-start;gap:8px;min-height:3.2em;color:#2A120A;text-decoration:none}
.bc-h h3{margin:0;font:700 1.15rem/1.22 'Playfair Display',serif}
.bc-h h3 em{font-style:normal;color:#C4603A}
.bc-h h3 span{color:#C9B49A;font-weight:400}
.bc-h svg{flex:none;margin-top:2px;transition:transform .2s}.bc-card:hover .bc-h svg{transform:translateX(3px)}
.bc-g4{display:grid;grid-template-columns:1fr 1fr;gap:12px 10px;margin-top:12px}
.bc-ti{display:block;min-width:0;padding:0;border:none;background:none;text-align:left;cursor:pointer;color:#2A120A;text-decoration:none;font:inherit}
.bc-ph{position:relative;display:grid;place-items:center;aspect-ratio:1;border-radius:14px;overflow:hidden}
.bc-ph img{width:82%;height:82%;object-fit:contain;filter:drop-shadow(0 8px 8px rgba(0,0,0,.18));transition:transform .35s}
.bc-ti:hover .bc-ph img{transform:scale(1.07) rotate(-3deg)}
.bc-stk{position:absolute;right:6px;bottom:6px;width:52px;height:52px;border-radius:50%;background:#E8A820;color:#2A120A;display:flex;flex-direction:column;align-items:center;justify-content:center;line-height:1.05;box-shadow:0 0 0 3px #fff;transition:background .2s}
.bc-stk small{font-size:.56rem;font-weight:700}
.bc-stk strong{font-size:.86rem;font-weight:900}
.bc-stk.ok{background:#2D5A27;color:#fff}
.bc-ti b{display:block;margin-top:7px;font-weight:600;font-size:.8rem;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.bc-more{margin-top:12px;font-weight:800;font-size:.8rem;color:#7A2E17;text-decoration:none}
.bc-cart{margin:1rem 0 .4rem}
@media (max-width:1100px){.bc-row:not(.two){grid-template-columns:repeat(2,minmax(0,1fr))}}
@media (max-width:700px){
 .bc-row,.bc-row.two{grid-template-columns:none;grid-auto-flow:column;grid-auto-columns:86%;overflow-x:auto;scroll-snap-type:x mandatory;scrollbar-width:none;padding-bottom:4px}
 .bc-row::-webkit-scrollbar{display:none}.bc-card{scroll-snap-align:start}.bc-card:hover{transform:none}
 .bc-row,.bc-row.two{grid-auto-columns:88%;gap:12px;scroll-padding-left:2px;padding:2px 2px 6px}
 .bc-card{padding:16px 14px 14px;box-shadow:0 4px 14px rgba(61,31,10,.06)}
 .bc-h{min-height:0}
 .bc-h h3{font-size:1.08rem;color:#2A120A}
 .bc-h h3 em{color:#B4471F;font-weight:800}
 .bc-ti b{font-size:.86rem;font-weight:700;color:#2A120A;white-space:normal;line-height:1.25;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical}
 .bc-stk{width:48px;height:48px}.bc-stk small{font-size:.55rem}.bc-stk strong{font-size:.82rem}
 .bc-more{font-size:.86rem}
}
`;
