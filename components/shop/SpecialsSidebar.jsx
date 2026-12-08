'use client';
// "Ambhujakshi Specials" on the Products page — the same specials the app shows (Admin → Content → Ambhujakshi Specials).
// variant="sidebar" (desktop, under the filters) or "strip" (phones, a swipe row above the products).
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { api, rupees } from './shopStore';
import { useWebProducts, photoFor, slugify, productHref, FALLBACK_IMG } from './shopKit';

const font = '"Inter", system-ui, sans-serif';
let cache = null;
// shown until the admin server answers (or if it can't be reached): the app's built-in specials, priced from the website list
const BUILT_IN = ['Gongura Pickle', 'Tomato Pickle', 'Kandi Podi', 'Chekkalu', 'Ariselu', 'Kaju Mixture'];

export default function SpecialsSidebar({ variant = 'sidebar' }) {
  const list = useWebProducts();
  const [data, setData] = useState(cache);
  useEffect(() => {
    if (cache) return;
    let on = true;
    api('shop/specials').then(({ ok, data: d }) => {
      if (ok && d?.items?.length) { cache = d; if (on) setData(d); }
      else if (on) setData({ fallback: true });
    });
    return () => { on = false; };
  }, []);
  let view = data;
  if (data?.fallback) {
    const items = BUILT_IN.map((n) => {
      const p = (list || []).find((x) => slugify(x.name) === slugify(n)) || (list || []).find((x) => slugify(x.name).includes(slugify(n)));
      if (!p) return null;
      const vs = (p.variants || []).filter((v) => v.price > 0);
      return { id: n, name: p.name, image: p.img, features: [], variants: vs.length ? [vs[0]] : [] };
    }).filter(Boolean);
    view = { settings: { enabled: true, title: 'AMBHUJAKSHI', subtitle: 'SPECIALS', tagline: 'Seen through the Lotus Eye' }, items };
  }
  if (!view?.settings?.enabled || !view.items?.length) return null;
  const d0 = view;

  const hrefFor = (name) => {
    const hit = (list || []).find((p) => slugify(p.name) === slugify(name));
    return hit ? productHref(hit) : `/products?q=${encodeURIComponent(name)}#shop`;
  };
  const items = d0.items;

  return (
    <section className={`asp asp-${variant}`} aria-label="Ambhujakshi Specials">
      <div className="asp-head">
        <span className="asp-lotus" aria-hidden>❀</span>
        <div>
          <div className="asp-title">{d0.settings.title} <em>{d0.settings.subtitle}</em></div>
          {d0.settings.tagline && <div className="asp-tag">{d0.settings.tagline}</div>}
        </div>
      </div>
      <div className="asp-list">
        {items.map((s, i) => {
          const v = s.variants[0];
          const off = v && v.mrp > v.price ? Math.round((1 - v.price / v.mrp) * 100) : 0;
          return (
            <Link key={s.id} href={hrefFor(s.name)} className="asp-item" style={{ animationDelay: `${i * 0.05}s` }}>
              <span className="asp-img">
                <img src={s.image || `/images/specials/special_${slugify(s.name).replace(/-/g, '_')}.png`} alt="" onError={(e) => { e.currentTarget.src = FALLBACK_IMG; }} />
                {off > 0 && <i>{off}%</i>}
              </span>
              <span className="asp-txt">
                <b>{s.name}</b>
                {s.features[0] && <small>{s.features[0]}</small>}
                {v && <span className="asp-price">{rupees(v.price)}{v.mrp > v.price && <s>{rupees(v.mrp)}</s>}<em>/ {v.label}</em></span>}
              </span>
            </Link>
          );
        })}
      </div>
      <style>{`
        .asp{font-family:${font}}
        .asp-sidebar{margin:0 0 1.5rem;border-radius:18px;overflow:hidden;background:linear-gradient(170deg,#4A0B1D 0%,#2A0610 100%);color:#fff;box-shadow:0 18px 40px -26px rgba(74,11,29,.9)}
        .asp-head{display:flex;align-items:center;gap:10px;padding:1rem 1.1rem .8rem}
        .asp-lotus{width:38px;height:38px;border-radius:50%;background:rgba(232,168,32,.18);color:#F0BC40;display:flex;align-items:center;justify-content:center;font-size:1.25rem;flex-shrink:0}
        .asp-title{font:900 1.02rem 'Playfair Display',serif;letter-spacing:.06em}
        .asp-title em{font-style:italic;color:#F0BC40;font-weight:700;letter-spacing:.04em}
        .asp-tag{font:500 .72rem ${font};opacity:.75;margin-top:2px}
        .asp-sidebar .asp-list{display:flex;flex-direction:column;gap:2px;padding:0 .5rem .6rem}
        .asp-item{display:flex;align-items:center;gap:10px;padding:.55rem .6rem;border-radius:12px;text-decoration:none;color:inherit;transition:background .18s;animation:aspin .4s ease both}
        .asp-sidebar .asp-item:hover{background:rgba(255,255,255,.08)}
        @keyframes aspin{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:none}}
        .asp-img{position:relative;width:54px;height:54px;border-radius:12px;background:radial-gradient(circle,#FFF4DE,#EBD3A3);display:flex;align-items:center;justify-content:center;flex-shrink:0}
        .asp-img img{width:86%;height:86%;object-fit:contain}
        .asp-img i{position:absolute;top:-5px;right:-6px;font:800 .6rem ${font};font-style:normal;background:#C4603A;color:#fff;border-radius:999px;padding:.12rem .35rem}
        .asp-txt{display:flex;flex-direction:column;min-width:0}
        .asp-txt b{font:700 .9rem 'Playfair Display',serif;line-height:1.2}
        .asp-txt small{font:500 .7rem ${font};opacity:.7;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
        .asp-price{font:800 .8rem ${font};color:#F0BC40;margin-top:2px}
        .asp-price s{font-weight:500;opacity:.55;margin-left:5px;color:#fff}
        .asp-price em{font-style:normal;font-weight:500;opacity:.65;margin-left:4px;color:#fff;font-size:.7rem}
        .asp-strip{display:none}
        @media (max-width:900px){
          .asp-strip{display:block;margin:0 0 1.5rem;border-radius:18px;background:linear-gradient(170deg,#4A0B1D,#2A0610);color:#fff;padding-bottom:.8rem}
          .asp-strip .asp-list{display:flex;gap:10px;overflow-x:auto;padding:0 1rem .2rem;scroll-snap-type:x mandatory}
          .asp-strip .asp-item{flex:0 0 74%;max-width:260px;scroll-snap-align:start;background:rgba(255,255,255,.07)}
        }
      `}</style>
    </section>
  );
}
