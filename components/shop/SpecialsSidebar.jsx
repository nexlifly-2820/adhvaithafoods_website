'use client';
// "Ambhujakshi Specials" on the Products page — the same specials the app shows (Admin → Content → Ambhujakshi Specials).
// One featured band above the products on every screen size (swipe on phones, arrows on computers).
import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { api, rupees } from './shopStore';
import { useWebProducts, slugify, productHref, FALLBACK_IMG } from './shopKit';

const font = '"Inter", system-ui, sans-serif';
let cache = null;
// shown until the admin server answers (or if it can't be reached): the app's built-in specials, priced from the website list
const BUILT_IN = ['Gongura Pickle', 'Tomato Pickle', 'Kandi Podi', 'Chekkalu', 'Ariselu', 'Kaju Mixture'];

export default function SpecialsSidebar() {
  const list = useWebProducts();
  const [data, setData] = useState(cache);
  const rail = useRef(null);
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

  const hrefFor = (name) => {
    const hit = (list || []).find((p) => slugify(p.name) === slugify(name));
    return hit ? productHref(hit) : `/products?q=${encodeURIComponent(name)}#shop`;
  };
  const cap = (s) => String(s || '').toLowerCase().replace(/\b\w/g, (c) => c.toUpperCase());
  const move = (d) => { const el = rail.current; if (el) el.scrollBy({ left: d * el.clientWidth * 0.8, behavior: 'smooth' }); };

  return (
    <section className="asp" aria-label="Ambhujakshi Specials">
      <div className="asp-head">
        <div>
          {view.settings.tagline && <div className="asp-kick">{view.settings.tagline}</div>}
          <h2 className="asp-title">{cap(view.settings.title)} <em>{cap(view.settings.subtitle)}</em></h2>
        </div>
        <div className="asp-nav">
          <button type="button" onClick={() => move(-1)} aria-label="Previous specials"><ChevronLeft size={18} /></button>
          <button type="button" onClick={() => move(1)} aria-label="More specials"><ChevronRight size={18} /></button>
        </div>
      </div>
      <ul className="asp-rail" ref={rail}>
        {view.items.map((s) => {
          const v = (s.variants || [])[0];
          const off = v && v.mrp > v.price ? Math.round((1 - v.price / v.mrp) * 100) : 0;
          const feat = (s.features || [])[0];
          return (
            <li key={s.id || s.name}>
              <Link href={hrefFor(s.name)} className="asp-card">
                <span className="asp-img">
                  <img src={s.image || `/images/specials/special_${slugify(s.name).replace(/-/g, '_')}.png`} alt="" loading="lazy" onError={(e) => { e.currentTarget.src = FALLBACK_IMG; }} />
                  {off > 0 && <i>{off}% off</i>}
                </span>
                <span className="asp-body">
                  <b>{s.name}</b>
                  {feat && <small>{typeof feat === 'string' ? feat : feat?.text}</small>}
                  {v && <span className="asp-price"><strong>{rupees(v.price)}</strong>{v.mrp > v.price && <s>{rupees(v.mrp)}</s>}<em>{v.label}</em></span>}
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
      <style>{`
        .asp{font-family:${font};background:#3A0D16;color:#F7EBDA;border-radius:24px;padding:clamp(1.1rem,2.6vw,1.6rem);margin:0 0 1.4rem}
        .asp-head{display:flex;align-items:flex-end;justify-content:space-between;gap:1rem;margin-bottom:1rem}
        .asp-kick{font-size:.68rem;font-weight:700;letter-spacing:.2em;text-transform:uppercase;color:#D9B26A;margin-bottom:.3rem}
        .asp-title{margin:0;font-family:'Playfair Display',serif;font-weight:800;font-size:clamp(1.35rem,2.6vw,1.85rem);line-height:1.1;color:#FBF3E4}
        .asp-title em{font-style:italic;font-weight:600;color:#D9B26A}
        .asp-nav{display:flex;gap:8px;flex:none}
        .asp-nav button{width:36px;height:36px;border-radius:50%;border:1px solid rgba(217,178,106,.45);background:transparent;color:#F7EBDA;display:grid;place-items:center;cursor:pointer;transition:background .2s,border-color .2s}
        .asp-nav button:hover{background:rgba(217,178,106,.14);border-color:#D9B26A}
        .asp-rail{list-style:none;margin:0;padding:0 0 4px;display:grid;grid-auto-flow:column;grid-auto-columns:calc((100% - 3 * 14px) / 4);gap:14px;overflow-x:auto;scroll-snap-type:x mandatory;scrollbar-width:none}
        .asp-rail::-webkit-scrollbar{display:none}
        .asp-rail li{scroll-snap-align:start;min-width:0}
        .asp-card{display:flex;flex-direction:column;height:100%;background:#FBF3E4;color:#3D1F0A;border-radius:16px;overflow:hidden;text-decoration:none;transition:transform .25s ease}
        .asp-card:hover{transform:translateY(-3px)}
        .asp-img{position:relative;display:block;aspect-ratio:5/4;background:#F1E2C6}
        .asp-img img{width:100%;height:100%;object-fit:contain;padding:10px 14px;box-sizing:border-box;transition:transform .4s ease}
        .asp-card:hover .asp-img img{transform:scale(1.05)}
        .asp-img i{position:absolute;top:10px;left:10px;font-style:normal;font-size:.68rem;font-weight:700;letter-spacing:.02em;background:#3A0D16;color:#F7EBDA;border-radius:999px;padding:3px 9px}
        .asp-body{display:flex;flex-direction:column;gap:3px;padding:.8rem .9rem .95rem;min-width:0}
        .asp-body b{font-family:'Playfair Display',serif;font-weight:700;font-size:1.02rem;line-height:1.2;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
        .asp-body small{font-size:.76rem;color:#8B5E3C;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
        .asp-price{display:flex;align-items:baseline;gap:6px;margin-top:.35rem;font-size:.8rem;color:#8B5E3C}
        .asp-price strong{font-size:1rem;font-weight:800;color:#3A0D16}
        .asp-price em{font-style:normal;margin-left:auto}
        @media (max-width:1100px){.asp-rail{grid-auto-columns:calc((100% - 2 * 14px) / 3)}}
        @media (max-width:700px){.asp-rail{grid-auto-columns:46%;gap:12px}.asp-nav{display:none}.asp{border-radius:20px}}
        @media (max-width:420px){.asp-rail{grid-auto-columns:62%}}
      `}</style>
    </section>
  );
}
