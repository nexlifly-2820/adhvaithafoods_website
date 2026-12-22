'use client';
// Homepage "Our beloved collections": round category circles (bowl photos) + the same product cards as the Products page.
// Products, prices, sizes and tags come from Admin → Products; heading text from Admin → Website.
import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import ProductGridCard, { productGridCss } from './ProductGridCard';
import { loadCatalog } from './shopStore';
import { useWebProducts, cutoutFor } from './shopKit';

// Website product groups (Admin → Products → category) and the bowl shown in each circle.
const CATS = [
  { label: 'Pickles', match: ['prepared foods', 'pickle'], bowl: 'Bellam Avakaya', link: '/products?category=Prepared%20Foods#shop' },
  { label: 'Podis', match: ['salts, spices, soups', 'salt_spices', 'podi', 'masala', 'powder'], bowl: 'Idli Karam Podi', link: '/products?category=Salts,%20spices,%20soups#shop' },
  { label: 'Snacks', match: ['ready-to-eat savouries', 'savour', 'snack'], bowl: 'Chakinalu', link: '/products?category=Ready-to-eat%20savouries#shop' },
  { label: 'Sweets', match: ['indian sweets', 'sweet', 'laddu'], bowl: 'Sunnunda Laddu', link: '/products?category=Indian%20Sweets%20%26%20Snacks#shop' },
  { label: 'Groceries', match: ['grocer'], bowl: 'Ragi Flour', link: '/products?category=Groceries#shop' },
];
const SHOW = 8;
const inCat = (p, c) => { const k = String(p?.category || '').toLowerCase(); return c.match.some((m) => k.includes(m)); };

export default function HomeCollections({ cms }) {
  const web = useWebProducts();
  useEffect(() => { loadCatalog(); }, []);

  const groups = useMemo(() => {
    const seen = new Set();
    const list = (Array.isArray(web) ? web : []).filter((p) => {
      if (!p || !p.name || p.hidden || p.is_active === false || p.is_active === 0 || p.is_active === '0') return false;
      const k = String(p.name).trim().toLowerCase();
      if (seen.has(k)) return false;
      seen.add(k); return true;
    });
    const used = new Set();
    return CATS.map((c) => {
      const items = list.filter((p) => !used.has(p.name) && inCat(p, c));
      items.forEach((p) => used.add(p.name));
      return { ...c, items, img: cutoutFor(c.bowl) || cutoutFor(items[0]?.name) };
    }).filter((g) => g.items.length);
  }, [web]);

  const [cat, setCat] = useState(0);
  const g = groups[Math.min(cat, Math.max(groups.length - 1, 0))];
  if (!groups.length) return null;

  return (
    <section className="hc2" id="featured-products" aria-label="Our collections">
      <style>{CSS + productGridCss}</style>
      <div className="hc2-wrap">
        <div className="hc2-head">
          <div>
            <div className="hc2-kick">{cms?.eyebrow || 'In our collection'}</div>
            <h2 className="hc2-title">{cms?.titlePart1 ? String(cms.titlePart1).toLowerCase().replace(/^./, (c) => c.toUpperCase()) : 'Our beloved'} <em>{cms?.titlePart2 ? String(cms.titlePart2).toLowerCase() : 'collections'}</em></h2>
          </div>
          <Link href={g.link} className="hc2-all">View all<ArrowRight size={15} /></Link>
        </div>

        <div className="hc2-cats" role="tablist" aria-label="Collections">
          {groups.map((x, i) => (
            <button key={x.label} type="button" role="tab" aria-selected={i === cat} className={i === cat ? 'hc2-cat on' : 'hc2-cat'} onClick={() => setCat(i)}>
              <span className="ring">{x.img ? <img src={x.img} alt="" loading="lazy" /> : null}</span>
              <b>{x.label}</b>
              <small>{x.items.length} items</small>
            </button>
          ))}
          <Link href="/combo-box" className="hc2-cat">
            <span className="ring">{cutoutFor('Gongura Pickle') ? <img src={cutoutFor('Gongura Pickle')} alt="" loading="lazy" /> : null}</span>
            <b>Combo Box</b>
            <small>Build your own</small>
          </Link>
        </div>

        <div className="products-grid hc2-grid" key={g.label}>
          {g.items.slice(0, SHOW).map((p, i) => <ProductGridCard key={p.name} product={p} index={i} />)}
        </div>

        {g.items.length > SHOW && (
          <div className="hc2-more"><Link href={g.link}>See all {g.items.length} {g.label.toLowerCase()}<ArrowRight size={15} /></Link></div>
        )}
      </div>
    </section>
  );
}

const CSS = `
.hc2{padding:72px 0 40px}
.hc2-wrap{max-width:1360px;margin:0 auto;padding:0 40px}
.hc2-head{display:flex;justify-content:space-between;align-items:flex-end;gap:20px}
.hc2-kick{font:700 12px 'Inter',sans-serif;letter-spacing:.22em;color:#B4532A;text-transform:uppercase}
.hc2-title{font:800 clamp(28px,3.4vw,44px)/1.1 'Playfair Display',Georgia,serif;margin:8px 0 0;color:#2A1410}
.hc2-title em{font-style:italic;color:#B4532A;font-weight:700}
.hc2-all{display:inline-flex;gap:6px;align-items:center;font:700 14px 'Inter',sans-serif;color:#2A1410;border:1.5px solid #2A1410;border-radius:999px;padding:11px 20px;white-space:nowrap;text-decoration:none;transition:background .2s,color .2s}
.hc2-all:hover{background:#2A1410;color:#FBF4E8}
.hc2-cats{display:flex;justify-content:center;gap:40px;margin:30px 0 34px;overflow-x:auto;scrollbar-width:none;padding:6px 4px}
.hc2-cats::-webkit-scrollbar{display:none}
.hc2-cat{display:flex;flex-direction:column;align-items:center;gap:4px;min-width:112px;background:none;border:0;cursor:pointer;text-decoration:none;color:#2A1410;font-family:'Inter',sans-serif;padding:0}
.hc2-cat .ring{width:112px;height:112px;border-radius:50%;background:#fff;border:2px solid #EFE2CF;display:grid;place-items:center;transition:transform .25s,border-color .25s,background .25s;box-shadow:0 6px 18px rgba(90,40,20,.06);overflow:hidden}
.hc2-cat .ring img{width:84%;height:auto}
.hc2-cat:hover .ring{transform:translateY(-3px)}
.hc2-cat b{font:700 15px 'Inter',sans-serif;margin-top:6px}
.hc2-cat small{font-size:12px;color:#8C6E5C}
.hc2-cat.on .ring{border:3px solid #B4532A;background:#FBE3D3;box-shadow:0 0 0 5px #FBF4E8,0 0 0 6px #E9C9B1}
.hc2-cat.on b{color:#B4532A}
.hc2-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(260px,1fr));gap:2.4rem}
.hc2-more{display:flex;justify-content:center;margin-top:28px}
.hc2-more a{display:inline-flex;gap:6px;align-items:center;font:700 14px 'Inter',sans-serif;color:#B4532A;text-decoration:none}
@media (max-width:900px){
.hc2{padding:44px 0 24px}.hc2-wrap{padding:0 14px}
.hc2-all{padding:8px 14px;font-size:12px}
.hc2-cats{justify-content:flex-start;gap:14px;margin:18px -14px 16px;padding:6px 14px}
.hc2-cat{min-width:72px}.hc2-cat .ring{width:72px;height:72px}
.hc2-cat.on .ring{box-shadow:0 0 0 3px #FBF4E8,0 0 0 4px #E9C9B1}
.hc2-cat b{font-size:12px;margin-top:4px}.hc2-cat small{font-size:10px}
.hc2-grid .product-grid-card:nth-child(n+7){display:none}
          /* Mobile Overrides for Product Cards (2 per row) */
          .products-grid {
            display: grid !important;
            grid-template-columns: calc(50% - 0.25rem) calc(50% - 0.25rem) !important;
            gap: 0.5rem !important;
            padding-top: 0 !important;
            width: 100% !important;
            max-width: 100% !important;
            box-sizing: border-box !important;
            overflow: visible !important;
          }
          .product-grid-card {
            padding: 0 0.25rem 1rem 0.25rem !important;
            margin-top: 10px !important;
            min-width: 0 !important;
            max-width: 100% !important;
            width: 100% !important;
            word-wrap: break-word !important;
            box-sizing: border-box !important;
          }
          .product-stage {
            height: 140px !important;
            margin-bottom: 0.5rem !important;
          }
          .product-card-mandala {
            width: 150px !important;
            height: 150px !important;
            margin-top: -75px !important;
            margin-left: -75px !important;
          }
          .product-img-wrap {
            width: 125px !important;
            height: 125px !important;
          }
          .product-grid-title {
            font-size: 0.8rem !important;
            min-height: 2.2rem !important;
            margin-bottom: 0.5rem !important;
            line-height: 1.1 !important;
            word-break: break-word !important; /* Prevents long title words from breaking layout */
            width: 100% !important;
            max-width: 100% !important;
          }
          .product-grid-pill {
            padding: 0.2rem 0.4rem !important;
            margin-bottom: 0.5rem !important;
            width: 100% !important;
            max-width: 100% !important;
            box-sizing: border-box !important;
          }
          .product-grid-pill-text {
            font-size: 0.45rem !important;
            display: block !important;
            text-align: center !important;
            white-space: normal !important; /* Prevents the pill text from forcing width */
            width: 100% !important;
            max-width: 100% !important;
            word-wrap: break-word !important;
          }
          .product-grid-desc {
            font-size: 0.65rem !important;
            line-height: 1.2 !important;
            display: -webkit-box !important;
            -webkit-line-clamp: 3 !important;
            -webkit-box-orient: vertical !important;
            overflow: hidden !important;
            width: 100% !important;
            max-width: 100% !important;
          }
}
`;
