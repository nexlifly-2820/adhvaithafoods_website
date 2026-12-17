'use client';
// Search from the navbar: live suggestions from the product list, popular searches from the admin.
import { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Search, X, ArrowRight, Clock } from 'lucide-react';
import { rupees, useShop, loadCatalog, findShopProduct, addToCart, setQty, lineKey } from './shopStore';
import { useWebProducts, useShopSettings, productHref, FALLBACK_IMG } from './shopKit';

const RECENT = 'aj_web_recent_search';
const font = '"Inter", system-ui, sans-serif';
const norm = (s) => String(s || '').toLowerCase().replace(/[^a-z0-9 ]/g, ' ').replace(/\s+/g, ' ').trim();

export default function SearchOverlay({ open, onClose }) {
  const router = useRouter();
  const list = useWebProducts();
  const settings = useShopSettings();
  const [q, setQ] = useState('');
  const [recent, setRecent] = useState([]);
  const [active, setActive] = useState(-1);
  const input = useRef(null);

  useEffect(() => {
    if (!open) return;
    try { setRecent(JSON.parse(localStorage.getItem(RECENT) || '[]').slice(0, 6)); } catch {}
    setTimeout(() => input.current?.focus(), 30);
    const esc = (e) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', esc);
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => { window.removeEventListener('keydown', esc); document.body.style.overflow = prev; };
  }, [open, onClose]);

  const hits = useMemo(() => {
    const t = norm(q);
    if (t.length < 1) return [];
    const words = t.split(' ');
    return (list || [])
      .map((p) => {
        const hay = norm(`${p.name} ${p.category || ''} ${p.desc || ''}`);
        const name = norm(p.name);
        if (!words.every((w) => hay.includes(w))) return null;
        return { p, score: name.startsWith(t) ? 0 : name.includes(t) ? 1 : 2 };
      })
      .filter(Boolean)
      .sort((a, b) => a.score - b.score)
      .slice(0, 7)
      .map((x) => x.p);
  }, [q, list]);

  const remember = (term) => {
    const v = String(term || '').trim();
    if (v.length < 2) return;
    const next = [v, ...recent.filter((r) => r.toLowerCase() !== v.toLowerCase())].slice(0, 6);
    setRecent(next);
    try { localStorage.setItem(RECENT, JSON.stringify(next)); } catch {}
  };
  const goAll = (term = q) => {
    const v = term.trim();
    if (!v) return;
    remember(v);
    onClose();
    router.push(`/products?q=${encodeURIComponent(v)}#shop`);
  };
  const goProduct = (p) => { remember(q || p.name); onClose(); router.push(productHref(p)); };

  if (!open) return null;
  const popular = settings?.popularSearches || [];
  const minPrice = (p) => { const v = (p.variants || []).filter((x) => x.price > 0); return v.length ? Math.min(...v.map((x) => x.price)) : 0; };

  return (
    <div className="so-back" onMouseDown={(e) => { if (e.target === e.currentTarget) onClose(); }} role="dialog" aria-modal="true" aria-label="Search products">
      <div className="so-panel">
        <form className="so-bar" onSubmit={(e) => { e.preventDefault(); if (active >= 0 && hits[active]) goProduct(hits[active]); else goAll(); }}>
          <Search size={20} />
          <input ref={input} value={q} onChange={(e) => { setQ(e.target.value); setActive(-1); }} placeholder="Search pickles, podis, sweets…" aria-label="Search"
            onKeyDown={(e) => {
              if (e.key === 'ArrowDown') { e.preventDefault(); setActive((a) => Math.min(hits.length - 1, a + 1)); }
              if (e.key === 'ArrowUp') { e.preventDefault(); setActive((a) => Math.max(-1, a - 1)); }
            }} />
          {q && <button type="button" className="so-clear" onClick={() => { setQ(''); input.current?.focus(); }} aria-label="Clear"><X size={16} /></button>}
          <button type="button" className="so-close" onClick={onClose}>Close</button>
        </form>

        <div className="so-body">
          {q.trim() ? (
            hits.length ? (
              <>
                <ul className="so-hits">
                  {hits.map((p, i) => (
                    <li key={p.name} className="so-hit">
                      <button type="button" className={i === active ? 'on' : ''} onMouseEnter={() => setActive(i)} onClick={() => goProduct(p)}>
                        <img src={p.img || FALLBACK_IMG} alt="" onError={(e) => { e.currentTarget.src = FALLBACK_IMG; }} />
                        <span><b>{p.name}</b><small>{p.category}</small></span>
                        {minPrice(p) > 0 && <em>from {rupees(minPrice(p))}</em>}
                      </button>
                      <QuickAdd p={p} />
                    </li>
                  ))}
                </ul>
                <button type="button" className="so-all" onClick={() => goAll()}>See all results for “{q.trim()}” <ArrowRight size={16} /></button>
              </>
            ) : list === null ? <p className="so-empty">Searching…</p> : (
              <div className="so-empty">
                <p>No products match “{q.trim()}”.</p>
                <span>Check the spelling, or try one of these:</span>
              </div>
            )
          ) : null}

          {(!q.trim() || !hits.length) && (
            <>
              {recent.length > 0 && !q.trim() && (
                <div className="so-group">
                  <div className="so-h">Recent <button type="button" onClick={() => { setRecent([]); try { localStorage.removeItem(RECENT); } catch {} }}>Clear</button></div>
                  <div className="so-chips">{recent.map((r) => <button key={r} type="button" onClick={() => goAll(r)}><Clock size={13} /> {r}</button>)}</div>
                </div>
              )}
              {popular.length > 0 && (
                <div className="so-group">
                  <div className="so-h">Popular searches</div>
                  <div className="so-chips">{popular.map((r) => <button key={r} type="button" onClick={() => goAll(r)}>{r}</button>)}</div>
                </div>
              )}
              <div className="so-group">
                <div className="so-h">Shop</div>
                <div className="so-links">
                  <Link href="/products#shop" onClick={onClose}>All products</Link>
                  <Link href="/combo-box" onClick={onClose}>Amma’s Combo Box</Link>
                  <Link href="/pairing" onClick={onClose}>Art of Pairing</Link>
                  <Link href="/offers" onClick={onClose}>Offers & coupons</Link>
                </div>
              </div>
            </>
          )}
        </div>
      </div>
      <style>{`
        .so-back{position:fixed;inset:0;z-index:2000;background:rgba(30,15,5,.45);backdrop-filter:blur(4px);display:flex;justify-content:center;align-items:flex-start;padding:clamp(12px,8vh,90px) 12px 12px;animation:sofade .18s ease}
        @keyframes sofade{from{opacity:0}to{opacity:1}}
        .so-panel{width:100%;max-width:640px;max-height:calc(100vh - 40px);display:flex;flex-direction:column;background:#FFFDF8;border-radius:24px;box-shadow:0 40px 80px -30px rgba(0,0,0,.5);overflow:hidden;animation:soup .22s cubic-bezier(.2,.9,.3,1)}
        @keyframes soup{from{transform:translateY(-12px);opacity:.6}to{transform:none;opacity:1}}
        .so-bar{display:flex;align-items:center;gap:10px;padding:1rem 1.1rem;border-bottom:1px solid rgba(139,94,60,.14);color:var(--aged-wood)}
        .so-bar input{flex:1;min-width:0;border:none;outline:none;background:none;font:600 1.08rem ${font};color:var(--rich-brown)}
        .so-clear{border:none;background:#F3E8D2;border-radius:50%;width:26px;height:26px;display:flex;align-items:center;justify-content:center;cursor:pointer;color:var(--rich-brown)}
        .so-close{border:none;background:none;font:700 .85rem ${font};color:var(--terracotta);cursor:pointer}
        .so-body{overflow-y:auto;padding:.6rem .6rem 1rem}
        .so-hits{list-style:none;margin:0;padding:0}
        .so-hit{display:flex;align-items:center;gap:8px}.so-hit>button:first-child{flex:1;min-width:0}
        .so-add{flex:none;width:auto !important;border:1.5px solid #2D5A27 !important;background:#fff !important;color:#2D5A27;font:800 .8rem ${font};border-radius:10px !important;padding:.4rem .9rem !important;cursor:pointer}
        .so-add:hover{background:#2D5A27 !important;color:#fff}
        .so-step{flex:none;display:inline-flex;align-items:center;background:#2D5A27;color:#fff;border-radius:10px;overflow:hidden}.so-step button{width:30px !important;padding:.35rem 0 !important;border:none;background:transparent !important;color:#fff;font-weight:800;cursor:pointer;justify-content:center}.so-step b{min-width:18px;text-align:center;font:800 .82rem ${font}}
        .so-hits button{width:100%;display:flex;align-items:center;gap:12px;padding:.6rem .7rem;border:none;background:none;border-radius:14px;cursor:pointer;text-align:left}
        .so-hits button.on,.so-hits button:hover{background:#F6ECD8}
        .so-hits img{width:48px;height:48px;object-fit:contain;border-radius:12px;background:#FBF1DC;flex-shrink:0}
        .so-hits span{flex:1;min-width:0;display:flex;flex-direction:column;font-family:${font}}
        .so-hits b{color:var(--rich-brown);font-size:.95rem}.so-hits small{color:var(--aged-wood);font-size:.78rem}
        .so-hits em{font:700 .82rem ${font};font-style:normal;color:var(--terracotta);white-space:nowrap}
        .so-all{display:flex;align-items:center;gap:6px;margin:.4rem .7rem 0;border:none;background:none;font:800 .88rem ${font};color:var(--terracotta);cursor:pointer;padding:.4rem 0}
        .so-empty{padding:1rem .8rem .2rem;font-family:${font};color:var(--rich-brown)}.so-empty span{color:var(--aged-wood);font-size:.86rem}
        .so-group{padding:.8rem .8rem .2rem}
        .so-h{display:flex;justify-content:space-between;font:800 .72rem ${font};letter-spacing:.14em;text-transform:uppercase;color:var(--aged-wood);margin-bottom:.6rem}
        .so-h button{border:none;background:none;font:700 .76rem ${font};color:var(--terracotta);cursor:pointer;letter-spacing:0;text-transform:none}
        .so-chips{display:flex;flex-wrap:wrap;gap:8px}
        .so-chips button{display:inline-flex;align-items:center;gap:5px;border:1.4px solid rgba(139,94,60,.22);background:#fff;border-radius:999px;padding:.45rem .85rem;font:600 .85rem ${font};color:var(--rich-brown);cursor:pointer}
        .so-chips button:hover{border-color:var(--terracotta);color:var(--terracotta)}
        .so-links{display:grid;grid-template-columns:1fr 1fr;gap:8px}
        .so-links a{padding:.7rem .8rem;border-radius:12px;background:#fff;border:1px solid rgba(139,94,60,.14);font:700 .86rem ${font};color:var(--rich-brown);text-decoration:none}
        .so-links a:hover{border-color:var(--terracotta)}
      `}</style>
    </div>
  );
}

// Add straight from search: first in-stock size; turns into − n + once in the cart.
function QuickAdd({ p }) {
  const { catalog, cart } = useShop();
  useEffect(() => { loadCatalog(); }, []);
  const shop = p?.shared && Array.isArray(p.variants) ? { name: p.name, variants: p.variants, category: p.shopCategory || '' } : findShopProduct(catalog, p?.name);
  const v = (shop?.variants || []).find((x) => x.inStock !== false && x.price > 0);
  if (!v) return null;
  const item = { name: shop.name, weight: v.label, price: v.price, image: p.img || '', category: shop.category || '' };
  const line = cart.find((x) => lineKey(x) === lineKey(item));
  return line ? (
    <span className="so-step" onClick={(e) => e.stopPropagation()}>
      <button type="button" aria-label="One less" onClick={() => setQty(lineKey(line), line.qty - 1)}>−</button>
      <b>{line.qty}</b>
      <button type="button" aria-label="One more" onClick={() => setQty(lineKey(line), line.qty + 1)}>+</button>
    </span>
  ) : (
    <button type="button" className="so-add" aria-label={`Add ${shop.name} ${v.label} to cart`} onClick={(e) => { e.stopPropagation(); addToCart(item); }}>Add</button>
  );
}
