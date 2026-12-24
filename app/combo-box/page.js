'use client';
// Amma's Combo Box on the website: pick the jars, choose one size, get the box discount.
// Same box, prices and discount as the app (Admin → Content → Combo Box); checked again at checkout.
import { useMemo, useState } from 'react';
import Link from 'next/link';
import { Check, Plus, X, Gift } from 'lucide-react';
import ShopShell, { ui } from '@/components/shop/ShopShell';
import { useShop, addToCart, rupees, isCombo, comboOf } from '@/components/shop/shopStore';
import { useBundles, useWebProducts, photoFor, FALLBACK_IMG } from '@/components/shop/shopKit';

const font = '"Inter", system-ui, sans-serif';

export default function ComboBoxPage() {
  const { data, err } = useBundles();
  const list = useWebProducts();
  const { cart } = useShop();
  const combo = data?.combo;
  const [size, setSize] = useState('');
  const [cat, setCat] = useState('All');
  const [picked, setPicked] = useState([]);
  const [added, setAdded] = useState(false);

  const sz = size || combo?.sizes?.[0] || '';
  const cats = useMemo(() => ['All', ...new Set((combo?.products || []).map((p) => p.category).filter(Boolean))], [combo]);
  const shown = (combo?.products || []).filter((p) => cat === 'All' || p.category === cat);
  const byId = useMemo(() => new Map((combo?.products || []).map((p) => [p.id, p])), [combo]);
  const N = combo?.jars || 4;
  const chosen = picked.map((id) => byId.get(id)).filter(Boolean);

  const sum = chosen.reduce((s, p) => s + (p.prices?.[sz]?.price || 0), 0);
  const mrp = chosen.reduce((s, p) => s + (p.prices?.[sz]?.mrp || p.prices?.[sz]?.price || 0), 0);
  const tier = (combo?.tiers || []).filter((t) => chosen.length >= t.jars).pop();
  const pct = tier?.percent || 0;
  const total = Math.round((sum - Math.round(sum * pct) / 100) * 100) / 100;
  const fullTier = (combo?.tiers || []).filter((t) => N >= t.jars).pop();
  const okSize = chosen.every((p) => p.prices?.[sz]?.inStock);
  const ready = chosen.length === N && okSize;
  const boxesInCart = cart.filter((x) => isCombo(x) && !comboOf(x)?.pair).reduce((s, x) => s + x.qty, 0);

  const toggle = (id) => {
    setAdded(false);
    setPicked((p) => (p.includes(id) ? p.filter((x) => x !== id) : p.length >= N ? p : [...p, id]));
  };

  const addBox = () => {
    if (!ready) return;
    const first = chosen[0];
    const img = photoFor(list, first.name, first.image);
    addToCart({
      name: combo.title || "Amma's Combo Box",
      weight: sz,
      price: total,
      category: 'Combo',
      image: img.startsWith('/') ? window.location.origin + img : img,
      note: 'COMBO:' + JSON.stringify({ size: sz, ids: chosen.map((p) => p.id), jars: chosen.map((p) => p.name) }),
    });
    setAdded(true);
    setPicked([]);
  };

  if (err) return <ShopShell><p style={ui.error}>{err}</p></ShopShell>;
  if (!combo) return <ShopShell><div className="cb-sk" style={{ height: 320 }} /><style>{css}</style></ShopShell>;
  if (!combo.enabled || !combo.products.length) {
    return (
      <ShopShell max={700}>
        <div style={{ ...ui.card, textAlign: 'center' }}>
          <div style={{ display: 'flex', justifyContent: 'center', color: '#C4603A' }}><Gift size={44} aria-hidden="true" /></div>
          <h1 style={ui.h2}>The Combo Box is taking a short break</h1>
          <p style={ui.muted}>Please check back soon, or browse all our products.</p>
          <Link href="/products#shop" style={{ ...ui.btn, display: 'inline-block', textDecoration: 'none', marginTop: '1rem' }}>Browse products</Link>
        </div>
      </ShopShell>
    );
  }

  return (
    <ShopShell max={1200}>
      <section className="cb-hero">
        <div className="cb-hero-tx">
          <div className="cb-eyebrow">{combo.eyebrow}</div>
          <h1 className="cb-title">{combo.titleStart} <em>{combo.titleAccent}</em></h1>
          <p className="cb-sub">Pick any {N} jars in one size. Amma packs them together in one box{fullTier ? `, and you save ${fullTier.percent}%` : ''}.</p>
          {combo.tiers.length > 0 && (
            <div className="cb-tiers">
              {combo.tiers.map((t, i) => {
                const best = i === combo.tiers.length - 1;
                return (
                  <div key={t.jars} className={`cb-tier${best ? ' best' : ''}${chosen.length >= t.jars ? ' on' : ''}`}>
                    {best && <span className="cb-tier-tag">Best value</span>}
                    <span className="cb-tier-j">{t.jars} jars</span>
                    <b>{t.percent}% off</b>
                  </div>
                );
              })}
            </div>
          )}
          <ol className="cb-steps">
            <li><span>1</span>Choose a size</li>
            <li><span>2</span>Pick your jars</li>
            <li><span>3</span>Add the box to cart</li>
          </ol>
        </div>
        <div className="cb-hero-art" aria-hidden>
          <div className="cb-box">
            {['cat-pickles', 'cat-podis', 'cat-snacks', 'cat-sweets'].map((n) => <img key={n} src={`/images/mega/${n}.jpg`} alt="" />)}
          </div>
          {fullTier && <span className="cb-seal">Up to<b>{fullTier.percent}%</b>off</span>}
        </div>
      </section>

      <div className="cb-grid">
        <div>
          <div className="cb-bar">
            <div className="cb-chips" role="tablist">
              {cats.map((c) => <button key={c} type="button" role="tab" aria-selected={cat === c} className={cat === c ? 'on' : ''} onClick={() => setCat(c)}>{c}</button>)}
            </div>
          </div>
          <div className="cb-products">
            {shown.map((p) => {
              const pr = p.prices?.[sz];
              const on = picked.includes(p.id);
              const full = !on && picked.length >= N;
              const out = !pr?.inStock;
              return (
                <button key={p.id} type="button" className={`cb-prod${on ? ' on' : ''}`} disabled={out || full} onClick={() => toggle(p.id)} aria-pressed={on}>
                  <span className="cb-prod-img"><img src={photoFor(list, p.name, p.image)} alt="" onError={(e) => { e.currentTarget.src = FALLBACK_IMG; }} /></span>
                  <b>{p.name}</b>
                  <small>{out ? `Not in ${sz}` : rupees(pr.price)}</small>
                  <span className="cb-tick">{on ? <Check size={16} /> : <Plus size={16} />}</span>
                </button>
              );
            })}
          </div>
        </div>

        <aside className="cb-box" id="cb-box">
          <div className="cb-box-head"><Gift size={18} /> Your box · {chosen.length}/{N}</div>
          <div className="cb-slots" style={{ gridTemplateColumns: `repeat(${N}, 1fr)` }}>
            {Array.from({ length: N }).map((_, i) => {
              const p = chosen[i];
              return (
                <div key={i} className={`cb-slot${p ? ' full' : ''}`}>
                  {p ? (
                    <>
                      <img src={photoFor(list, p.name, p.image)} alt={p.name} onError={(e) => { e.currentTarget.src = FALLBACK_IMG; }} />
                      <button type="button" aria-label={`Remove ${p.name}`} onClick={() => toggle(p.id)}><X size={12} /></button>
                    </>
                  ) : <span>{i + 1}</span>}
                </div>
              );
            })}
          </div>
          <div className="cb-progress"><i style={{ width: `${(chosen.length / N) * 100}%` }} /></div>

          <div className="cb-label">Jar size (same for all)</div>
          <div className="cb-sizes">
            {combo.sizes.map((s) => <button key={s} type="button" className={s === sz ? 'on' : ''} onClick={() => { setSize(s); setAdded(false); }}>{s}</button>)}
          </div>

          <div className="cb-sum">
            <div><span>Jars total</span><span>{rupees(sum)}</span></div>
            {pct > 0 && <div className="save"><span>Box discount ({pct}%)</span><span>−{rupees(sum - total)}</span></div>}
            <div className="tot"><span>Box price</span><span>{rupees(total)}{mrp > total && <s>{rupees(mrp)}</s>}</span></div>
          </div>
          {!okSize && <p className="cb-warn">Some jars aren’t available in {sz}. Pick another size or swap them.</p>}
          <button type="button" className="cb-add" disabled={!ready} onClick={addBox}>
            {ready ? `Add box to cart · ${rupees(total)}` : `Pick ${N - chosen.length} more jar${N - chosen.length === 1 ? '' : 's'}`}
          </button>
          {(added || boxesInCart > 0) && (
            <p className="cb-done">{added ? '✓ Box added! ' : ''}{boxesInCart} box{boxesInCart === 1 ? '' : 'es'} in your cart · <Link href="/cart">View cart →</Link></p>
          )}
        </aside>
      </div>
      <div className="cb-mbar">
        <span><b>{chosen.length}/{N} jars</b><small>{chosen.length ? rupees(total) : `Pick ${N} jars`}</small></span>
        <button type="button" onClick={() => (ready ? addBox() : document.getElementById('cb-box')?.scrollIntoView({ behavior: 'smooth' }))}>{ready ? 'Add box' : 'View box'}</button>
      </div>
      <style>{css}</style>
    </ShopShell>
  );
}

const css = `
.cb-hero{display:grid;grid-template-columns:minmax(0,1.15fr) minmax(0,.85fr);border-radius:28px;overflow:hidden;background:#1F3D1B;color:#fff;margin-bottom:1.6rem}
.cb-hero-tx{display:flex;flex-direction:column;gap:.8rem;padding:clamp(1.4rem,3.4vw,2.6rem) clamp(1.3rem,3.4vw,2.8rem)}
.cb-eyebrow{font:700 .72rem ${font};letter-spacing:.2em;text-transform:uppercase;color:#E9C97E}
.cb-title{color:#fff;font-family:'Playfair Display',serif;font-weight:900;font-size:clamp(2rem,4.4vw,3.3rem);line-height:1.03;margin:0}
.cb-title em{color:#F0C25A}
.cb-sub{font:400 1rem/1.55 ${font};color:rgba(255,255,255,.84);max-width:520px;margin:0}
.cb-tiers{display:flex;gap:10px;margin-top:.4rem;flex-wrap:wrap}
.cb-tier{position:relative;display:flex;flex-direction:column;min-width:118px;padding:.7rem 1rem;border-radius:16px;border:1px solid rgba(255,255,255,.24);font-family:${font};transition:border-color .2s,background .2s}
.cb-tier-j{font-size:.8rem;color:rgba(255,255,255,.75)}
.cb-tier b{font-size:1.25rem;font-weight:800}
.cb-tier.on{border-color:#F0C25A}
.cb-tier.best{background:#F0C25A;border-color:#F0C25A;color:#2A1A06}
.cb-tier.best .cb-tier-j{color:#5A3A0A}
.cb-tier-tag{position:absolute;top:-10px;right:10px;background:#fff;color:#1F3D1B;font-size:.6rem;font-weight:800;letter-spacing:.06em;text-transform:uppercase;padding:3px 8px;border-radius:999px;white-space:nowrap}
.cb-steps{list-style:none;display:flex;flex-wrap:wrap;gap:.5rem 1.2rem;margin:.4rem 0 0;padding:0;font:500 .84rem ${font};color:rgba(255,255,255,.82)}
.cb-steps li{display:flex;align-items:center;gap:7px}
.cb-steps span{display:inline-grid;place-items:center;width:22px;height:22px;border-radius:50%;background:rgba(255,255,255,.14);font-size:.72rem;font-weight:700}
.cb-hero-art{position:relative;display:grid;place-items:center;background:#173016;padding:clamp(1.4rem,3vw,2.2rem)}
.cb-box{display:grid;grid-template-columns:1fr 1fr;gap:10px;width:100%;max-width:330px;padding:12px;background:#C99A5B;border-radius:18px;transform:rotate(-3deg)}
.cb-box img{display:block;width:100%;aspect-ratio:1;object-fit:cover;border-radius:10px}
.cb-seal{position:absolute;top:20px;right:22px;width:86px;height:86px;border-radius:50%;background:#F0C25A;color:#2A1A06;display:flex;flex-direction:column;align-items:center;justify-content:center;font:700 .68rem/1.1 ${font};transform:rotate(8deg)}
.cb-seal b{font-size:1.5rem;font-weight:800}
@media (max-width:820px){.cb-hero{grid-template-columns:minmax(0,1fr)}.cb-hero-art{order:-1}.cb-box{max-width:240px}.cb-seal{width:70px;height:70px;top:12px;right:12px}.cb-seal b{font-size:1.2rem}.cb-tiers{flex-wrap:nowrap}.cb-tier{min-width:0;flex:1;padding:.6rem .7rem}.cb-tier b{font-size:1.05rem}}
.cb-grid{display:grid;grid-template-columns:minmax(0,1fr) 360px;gap:1.5rem;align-items:start}
.cb-bar{position:sticky;top:110px;z-index:3;background:#F4ECD8;padding:.4rem 0 .8rem}
.cb-chips{display:flex;gap:8px;overflow-x:auto}
.cb-chips button{flex-shrink:0;border:1.6px solid rgba(61,31,10,.2);background:#fff;color:var(--rich-brown);font:700 .85rem ${font};padding:.5rem 1rem;border-radius:999px;cursor:pointer}
.cb-chips button.on{background:var(--rich-brown);color:#fff;border-color:var(--rich-brown)}
.cb-products{display:grid;grid-template-columns:repeat(auto-fill,minmax(170px,1fr));gap:12px}
.cb-prod{position:relative;display:flex;flex-direction:column;align-items:center;gap:4px;padding:.9rem .8rem 1rem;border-radius:20px;background:#fff;border:2px solid transparent;box-shadow:0 8px 22px -16px rgba(61,31,10,.4);cursor:pointer;text-align:center;font-family:${font};transition:transform .15s,border-color .15s}
.cb-prod:hover:not(:disabled){transform:translateY(-2px)}
.cb-prod.on{border-color:var(--forest-green);background:#F3FAF0}
.cb-prod:disabled{opacity:.45;cursor:not-allowed}
.cb-prod-img{width:100%;aspect-ratio:1/1;border-radius:14px;background:radial-gradient(circle,#FFF8EA,#F3E1BC);display:flex;align-items:center;justify-content:center}
.cb-prod-img img{width:80%;height:80%;object-fit:contain}
.cb-prod b{color:var(--rich-brown);font-size:.9rem;line-height:1.25}
.cb-prod small{color:var(--aged-wood);font-weight:700;font-size:.8rem}
.cb-tick{position:absolute;top:10px;right:10px;width:28px;height:28px;border-radius:50%;background:#fff;color:var(--rich-brown);display:flex;align-items:center;justify-content:center;box-shadow:0 3px 10px rgba(0,0,0,.12)}
.cb-prod.on .cb-tick{background:var(--forest-green);color:#fff}
.cb-box{position:sticky;top:130px;background:#fff;border-radius:24px;padding:1.3rem;border:1px solid rgba(139,94,60,.14);box-shadow:0 26px 50px -34px rgba(61,31,10,.55)}
.cb-box-head{display:flex;align-items:center;gap:8px;font:800 .95rem ${font};color:var(--rich-brown)}
.cb-slots{display:grid;gap:8px;margin:1rem 0 .7rem;padding:.8rem;border-radius:18px;background:linear-gradient(#C99A62,#A87842);box-shadow:inset 0 4px 10px rgba(0,0,0,.25)}
.cb-slot{position:relative;aspect-ratio:1/1;border-radius:12px;background:rgba(255,248,234,.9);display:flex;align-items:center;justify-content:center;border:2px dashed rgba(61,31,10,.25)}
.cb-slot span{font:800 .9rem ${font};color:rgba(61,31,10,.35)}
.cb-slot.full{border-style:solid;border-color:#fff;background:#FFF8EA;animation:cbpop .3s cubic-bezier(.3,1.6,.5,1)}
.cb-slot img{width:84%;height:84%;object-fit:contain}
.cb-slot button{position:absolute;top:-6px;right:-6px;width:20px;height:20px;border-radius:50%;border:none;background:var(--rich-brown);color:#fff;display:flex;align-items:center;justify-content:center;cursor:pointer}
@keyframes cbpop{from{transform:scale(.6)}to{transform:scale(1)}}
.cb-progress{height:6px;border-radius:6px;background:rgba(139,94,60,.15);overflow:hidden}
.cb-progress i{display:block;height:100%;background:var(--forest-green);transition:width .3s}
.cb-label{font:800 .72rem ${font};letter-spacing:.12em;text-transform:uppercase;color:var(--aged-wood);margin:1rem 0 .5rem}
.cb-sizes{display:flex;gap:8px;flex-wrap:wrap}
.cb-sizes button{flex:1;min-width:70px;padding:.6rem;border-radius:12px;border:1.6px solid rgba(61,31,10,.2);background:#fff;font:800 .88rem ${font};color:var(--rich-brown);cursor:pointer}
.cb-sizes button.on{border-color:var(--terracotta);background:#FFF4EC;box-shadow:0 0 0 3px rgba(196,96,58,.15)}
.cb-sum{margin-top:1rem;border-top:1px dashed rgba(139,94,60,.3);padding-top:.8rem;font-family:${font}}
.cb-sum div{display:flex;justify-content:space-between;padding:.2rem 0;color:var(--rich-brown);font-size:.9rem}
.cb-sum .save{color:var(--forest-green);font-weight:700}
.cb-sum .tot{font-weight:900;font-size:1.15rem;margin-top:.3rem}
.cb-sum s{margin-left:6px;font-weight:500;font-size:.85rem;color:#9a8a7a}
.cb-warn{font:700 .82rem ${font};color:#8A5A00;background:#FFF3DC;border-radius:10px;padding:.6rem .7rem;margin-top:.7rem}
.cb-add{width:100%;margin-top:1rem;height:52px;border:none;border-radius:999px;background:var(--terracotta);color:#fff;font:800 .95rem ${font};cursor:pointer;box-shadow:0 14px 28px -14px rgba(196,96,58,.9)}
.cb-add:disabled{background:#cdbba5;box-shadow:none;cursor:not-allowed}
.cb-done{font:700 .85rem ${font};color:var(--forest-green);text-align:center;margin-top:.7rem}.cb-done a{color:var(--terracotta)}
.cb-sk{border-radius:24px;background:linear-gradient(90deg,#efe3c8 25%,#f7eedb 50%,#efe3c8 75%);background-size:200% 100%;animation:cbsk 1.2s infinite}
@keyframes cbsk{to{background-position:-200% 0}}
.cb-mbar{display:none}
@media (max-width:900px){.cb-grid{grid-template-columns:minmax(0,1fr)}.cb-grid>*{min-width:0}.cb-box{position:static;scroll-margin-top:110px}.cb-bar{top:96px}.cb-mbar{display:flex;position:fixed;left:0;right:0;bottom:0;z-index:60;align-items:center;justify-content:space-between;gap:10px;padding:.7rem 16px calc(.7rem + env(safe-area-inset-bottom));background:#FFFDF8;box-shadow:0 -10px 30px rgba(61,31,10,.14);font-family:${font}}.cb-mbar b{color:var(--rich-brown)}.cb-mbar small{display:block;color:var(--aged-wood);font-size:.78rem}.cb-mbar button{border:none;border-radius:999px;background:var(--terracotta);color:#fff;font:800 .88rem ${font};padding:.75rem 1.2rem}}
`;
