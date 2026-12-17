'use client';
// Cart: "Goes well with your order" — in-stock products not already in the cart, from other categories first.
import { useMemo } from 'react';
import { useShop, addToCart, rupees } from './shopStore';
import { useWebProducts, photoFor, FALLBACK_IMG } from './shopKit';

export default function CartSuggest() {
  const { catalog, cart } = useShop();
  const web = useWebProducts();
  const picks = useMemo(() => {
    const prods = (catalog?.products || []).filter((p) => (p.variants || []).some((v) => v.inStock !== false && v.price > 0));
    if (!prods.length || !cart.length) return [];
    const inCart = new Set(cart.map((x) => String(x.name).toLowerCase()));
    const cats = new Set(prods.filter((p) => inCart.has(p.name.toLowerCase())).map((p) => p.categoryName || p.category));
    const rest = prods.filter((p) => !inCart.has(p.name.toLowerCase()));
    const other = rest.filter((p) => !cats.has(p.categoryName || p.category));
    const seed = cart.length;
    return [...other, ...rest.filter((p) => !other.includes(p))].sort((a, b) => ((a.name.length * 7 + seed) % 11) - ((b.name.length * 7 + seed) % 11)).slice(0, 4);
  }, [catalog, cart]);
  if (!picks.length) return null;
  return (
    <div className="cs">
      <div className="cs-h">Goes well with your order</div>
      <ul>
        {picks.map((p) => {
          const v = p.variants.find((x) => x.inStock !== false && x.price > 0);
          const img = photoFor(web, p.name, p.image);
          return (
            <li key={p.name}>
              <img src={img} alt="" onError={(e) => { e.currentTarget.src = FALLBACK_IMG; }} />
              <span><b>{p.name}</b><small>{v.label} · {rupees(v.price)}</small></span>
              <button type="button" onClick={() => addToCart({ name: p.name, weight: v.label, price: v.price, image: img, category: p.categoryName || '' })}>Add</button>
            </li>
          );
        })}
      </ul>
      <style>{`
        .cs{margin:.4rem 0 .9rem;font-family:"Inter",system-ui,sans-serif}
        .cs-h{font-weight:800;font-size:.95rem;color:#3D1F0A;margin-bottom:.6rem}
        .cs ul{list-style:none;margin:0;padding:0 0 4px;display:grid;grid-auto-flow:column;grid-auto-columns:minmax(220px,1fr);gap:10px;overflow-x:auto;scrollbar-width:none}
        .cs ul::-webkit-scrollbar{display:none}
        .cs li{display:flex;align-items:center;gap:10px;background:#fff;border:1px solid rgba(61,31,10,.1);border-radius:14px;padding:8px}
        .cs img{width:52px;height:52px;flex:none;border-radius:10px;object-fit:contain;background:#FBF1DC}
        .cs span{flex:1;min-width:0;display:flex;flex-direction:column}
        .cs b{font-size:.84rem;color:#3D1F0A;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
        .cs small{font-size:.74rem;color:#8B6B55}
        .cs button{flex:none;border:1.5px solid #2D5A27;background:#fff;color:#2D5A27;font-weight:800;font-size:.78rem;border-radius:9px;padding:.35rem .8rem;cursor:pointer}
        .cs button:hover{background:#2D5A27;color:#fff}
        @media (max-width:560px){.cs ul{grid-auto-columns:78%}}
      `}</style>
    </div>
  );
}
