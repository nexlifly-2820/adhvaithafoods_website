'use client';

import { useEffect, useMemo } from 'react';
import Link from 'next/link';
import ShopShell, { ui } from '@/components/shop/ShopShell';
import ProductGridCard, { productGridCss } from '@/components/shop/ProductGridCard';
import { useShop, loadCatalog, imgSrc } from '@/components/shop/shopStore';
import { Heart } from 'lucide-react';
import { useWebProducts, slugify } from '@/components/shop/shopKit';

export default function WishlistPage() {
  const { wish, hydrated, token } = useShop();
  const list = useWebProducts();
  useEffect(() => { loadCatalog(); }, []);

  // each saved item as the full website product (same card as the Products page)
  const items = useMemo(() => wish.map((x, i) => {
    const hit = (list || []).find((p) => slugify(p.name) === slugify(x.name));
    if (hit) return { ...hit, id: hit.id || `w${i}` };
    const img = imgSrc(String(x.image || '').replace(/^https?:\/\/(www\.)?adhvaithafoods\.in/i, ''));
    return { id: `w${i}`, name: x.name, img, desc: '', category: x.category || '' };
  }), [wish, list]);

  if (!hydrated) return <ShopShell><p style={ui.muted}>Loading…</p></ShopShell>;

  return (
    <ShopShell max={1280}>
      <div className="wl-head">
        <div>
          <span className="wl-kick">Saved for later</span>
          <h1>Your wishlist{wish.length > 0 && <em>{wish.length} {wish.length === 1 ? 'item' : 'items'}</em>}</h1>
          <p>{!token && wish.length ? 'Log in at checkout to keep it with your Adhvaitha app account.' : token ? 'Same wishlist as your Adhvaitha app.' : ''}</p>
        </div>
        {wish.length > 0 && <Link href="/products#shop" className="wl-more">Keep shopping →</Link>}
      </div>
      {!wish.length ? (
        <div className="wl-empty">
          <div style={{ display: 'flex', justifyContent: 'center', color: '#E8A820' }}><Heart size={44} fill="currentColor" strokeWidth={0} aria-hidden="true" /></div>
          <h2>Nothing saved yet</h2>
          <p>Tap the heart on any product to save it here.</p>
          <Link href="/products#shop" className="wl-btn">Browse products</Link>
        </div>
      ) : (
        <div className="products-grid wl-grid">
          {items.map((p, i) => <ProductGridCard key={p.name} product={p} index={i} />)}
        </div>
      )}
      <style>{`
        ${productGridCss}
        .wl-head{display:flex;justify-content:space-between;align-items:flex-end;gap:1rem;flex-wrap:wrap;margin-bottom:2.4rem;padding-bottom:1.2rem;border-bottom:2px solid rgba(139,42,28,.12)}
        .wl-kick{font:800 .72rem "Inter",system-ui,sans-serif;letter-spacing:.24em;text-transform:uppercase;color:#c4603a}
        .wl-head h1{font-family:'Playfair Display',system-ui,sans-serif;text-transform:uppercase;font-size:clamp(2rem,4vw,3rem);line-height:1;margin:.3rem 0 .4rem;color:#3b1408;display:flex;align-items:center;gap:.8rem}
        .wl-head h1 em{font-style:normal;font:800 .85rem "Inter",system-ui,sans-serif;text-transform:none;color:#8b2a1c;background:#f8e6cf;padding:.35rem .75rem;border-radius:999px}
        .wl-head p{margin:0;font:500 .9rem "Inter",system-ui,sans-serif;color:#7a6457}
        .wl-more{font:800 .95rem "Inter",system-ui,sans-serif;color:#8b2a1c;text-decoration:none;border:2px solid #8b2a1c;border-radius:999px;padding:.55rem 1.2rem}
        .wl-more:hover{background:#8b2a1c;color:#fff}
        .wl-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(280px,1fr));gap:3rem}
        .wl-empty{text-align:center;background:#fffdf8;border:1px solid #efdfcb;border-radius:24px;padding:3rem 1.5rem}
        .wl-empty h2{font-family:'Playfair Display',system-ui,sans-serif;text-transform:uppercase;font-size:1.8rem;color:#3b1408;margin:.4rem 0}
        .wl-empty p{color:#7a6457;margin:0 0 1.4rem}
        .wl-btn{display:inline-block;background:#8b2a1c;color:#fff;text-decoration:none;font-weight:800;padding:.9rem 1.6rem;border-radius:14px}
        @media (max-width:640px){.wl-grid{grid-template-columns:1fr 1fr;gap:1rem}}
      `}</style>
    </ShopShell>
  );
}
