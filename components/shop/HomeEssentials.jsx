'use client';
// Home page essentials (under the shop row):
//  • Quick order — "Your usual" from the customer's past orders, or Amma's favourites (Admin → App → Best sellers list)
//  • Delivery check by pincode (Admin → delivery settings)
//  • WhatsApp — log in, or chat with us (number from Admin → Website → Contact)
//  • Combo Box (Admin → Bundles) + today's coupon (Admin → Coupons)
// HomeTrustStrip: a quiet one-line trust row above the footer.
import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { Truck, MapPin, Check, X, MessageCircle, Gift, Ticket, Copy, ShieldCheck, ChefHat, Lock, PackageCheck, RotateCcw, ArrowRight, Plus, Minus } from 'lucide-react';
import { api, useShop, loadCatalog, findShopProduct, addToCart, setQty, lineKey, rupees, bundleFields } from './shopStore';
import { useWebProducts, photoFor, productHref, checkPincode, useBundles, FALLBACK_IMG } from './shopKit';

const COUPON_KEY = 'aj_web_coupon';
const PIN_KEY = 'aj_web_pin';
const okVar = (v) => v && v.inStock !== false && Number(v.price) > 0;
const firstVar = (p) => (p?.variants || []).find(okVar);
const norm = (s) => String(s || '').trim().toLowerCase();

let favCache = null;
let numCache = null;

/* ───────────────────────── Quick order ───────────────────────── */

function QuickCard({ p, pre, web, cart }) {
  const vs = (p.variants || []).filter(okVar);
  const [sel, setSel] = useState(() => (pre && vs.find((v) => norm(v.label) === norm(pre))) || vs[0]);
  const v = vs.includes(sel) ? sel : vs[0];
  if (!v) return null;
  const item = { name: p.name, weight: v.label, price: v.price, image: photoFor(web, p.name, p.image), category: p.categoryName || '' };
  const line = cart.find((x) => lineKey(x) === lineKey(item));
  const href = productHref(p);
  const off = v.mrp > v.price ? Math.round(((v.mrp - v.price) / v.mrp) * 100) : 0;
  return (
    <li className="hx-card">
      <Link href={href} className="hx-img" aria-label={p.name}>
        <img src={photoFor(web, p.name, p.image)} alt="" loading="lazy" onError={(e) => { e.currentTarget.src = FALLBACK_IMG; }} />
        {off > 0 && <span className="hx-off">{off}% off</span>}
      </Link>
      <Link href={href} className="hx-name">{p.name}</Link>
      {vs.length > 1 ? (
        <div className="hx-sizes" role="radiogroup" aria-label="Size">
          {vs.slice(0, 4).map((x) => (
            <button key={x.label} type="button" role="radio" aria-checked={x === v} className={x === v ? 'on' : ''} onClick={() => setSel(x)}>{x.label}</button>
          ))}
        </div>
      ) : <div className="hx-sizes"><span className="one">{v.label}</span></div>}
      <div className="hx-foot">
        <div className="hx-price"><b>{rupees(v.price)}</b>{v.mrp > v.price && <s>{rupees(v.mrp)}</s>}</div>
        {line ? (
          <div className="hx-step">
            <button type="button" onClick={() => setQty(lineKey(line), line.qty - 1)} aria-label="One less"><Minus size={14} /></button>
            <span aria-live="polite">{line.qty}</span>
            <button type="button" onClick={() => setQty(lineKey(line), line.qty + 1)} aria-label="One more"><Plus size={14} /></button>
          </div>
        ) : (
          <button type="button" className="hx-add" onClick={() => addToCart(item)}>Add</button>
        )}
      </div>
    </li>
  );
}

function QuickOrder({ shop, web }) {
  const { token, user, catalog, cart } = shop;
  const [fav, setFav] = useState(favCache);
  const [past, setPast] = useState(null);

  useEffect(() => {
    let on = true;
    if (!favCache) api('shop/app-sections').then(({ ok, data }) => { favCache = ok && Array.isArray(data?.bestSellers) ? data.bestSellers : []; on && setFav(favCache); });
    return () => { on = false; };
  }, []);
  useEffect(() => {
    let on = true;
    if (!token) { setPast(null); return; }
    api('me/orders').then(({ ok, data }) => on && setPast(ok ? data.orders || [] : []));
    return () => { on = false; };
  }, [token]);

  const usual = useMemo(() => {
    if (!catalog || !past?.length) return [];
    const seen = new Set();
    const out = [];
    for (const o of past) {
      if (/reject|cancel/i.test(String(o.status))) continue;
      for (const it of o.items || []) {
        if (it.combo || it.pair || !it.name) continue;
        const p = findShopProduct(catalog, it.name);
        if (!p || !firstVar(p)) continue;
        const k = norm(p.name) + '|' + norm(it.weight);
        if (seen.has(k)) continue;
        seen.add(k);
        out.push({ p, pre: it.weight, qty: Math.max(1, Number(it.qty) || 1) });
        if (out.length >= 8) return out;
      }
    }
    return out;
  }, [catalog, past]);

  const favs = useMemo(() => {
    if (!catalog) return [];
    const list = (fav || []).map((x) => findShopProduct(catalog, x?.name)).filter((p) => p && firstVar(p));
    const src = list.length ? list : (catalog.products || []).filter(firstVar);
    const seen = new Set();
    return src.filter((p) => (seen.has(p.name) ? false : seen.add(p.name))).slice(0, 8).map((p) => ({ p }));
  }, [catalog, fav]);

  const mine = token && usual.length > 0;
  const rows = mine ? usual : favs;
  if (!catalog) return <div className="hx-block hx-sk" aria-hidden />;
  if (!rows.length) return null;

  const first = String(user?.name || '').trim().split(' ')[0];
  const reorderAll = () => {
    usual.forEach(({ p, pre, qty }) => {
      const v = (p.variants || []).find((x) => okVar(x) && norm(x.label) === norm(pre)) || firstVar(p);
      const item = { name: p.name, weight: v.label, price: v.price, image: photoFor(web, p.name, p.image), category: p.categoryName || '' };
      if (!cart.find((x) => lineKey(x) === lineKey(item))) addToCart(item, qty);
    });
  };

  return (
    <div className="hx-block">
      <div className="hx-head">
        <div>
          <div className="hx-eyebrow">{mine ? <RotateCcw size={14} /> : <ChefHat size={14} />}{mine ? 'Quick reorder' : 'Quick order'}</div>
          <h2>{mine ? (first ? `${first}, your usual is one tap away` : 'Your usual, one tap away') : "Amma's favourites"}</h2>
          <p>{mine ? 'Jars from your past orders, at today’s prices.' : 'Pick a size and add straight to your cart.'}</p>
        </div>
        {mine ? (
          <button type="button" className="hx-ghost" onClick={reorderAll}><RotateCcw size={15} />Add all to cart</button>
        ) : (
          <Link href="/products#shop" className="hx-ghost">See all products<ArrowRight size={15} /></Link>
        )}
      </div>
      <ul className="hx-rail">
        {rows.map(({ p, pre }) => <QuickCard key={p.name + (pre || '')} p={p} pre={pre} web={web} cart={cart} />)}
      </ul>
    </div>
  );
}

/* ───────────────────────── Delivery check ───────────────────────── */

function DeliveryCard() {
  const [pin, setPin] = useState('');
  const [res, setRes] = useState(null);
  const [busy, setBusy] = useState(false);

  const run = async (p) => {
    setBusy(true);
    const r = await checkPincode(p);
    setBusy(false);
    setRes(r);
    if (!r.error) { try { localStorage.setItem(PIN_KEY, p); } catch {} }
  };
  useEffect(() => {
    try { const p = localStorage.getItem(PIN_KEY) || ''; if (/^[1-9]\d{5}$/.test(p)) { setPin(p); run(p); } } catch {}
  }, []);

  const when = res && !res.error && res.deliverable
    ? (res.toDate ? new Date(res.toDate) : new Date(Date.now() + (Number(res.maxDays) || 5) * 86400000)).toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short' })
    : '';

  return (
    <article className="hx-tile">
      <div className="hx-ico"><Truck size={20} /></div>
      <h3>Check delivery</h3>
      <p className="hx-sub">See when your jars reach you, and if Cash on Delivery is available.</p>
      <form className="hx-pin" onSubmit={(e) => { e.preventDefault(); run(pin); }}>
        <MapPin size={16} aria-hidden />
        <input inputMode="numeric" maxLength={6} placeholder="Your pincode" aria-label="Pincode" value={pin} onChange={(e) => { setPin(e.target.value.replace(/\D/g, '').slice(0, 6)); setRes(null); }} />
        <button type="submit" disabled={busy || pin.length !== 6}>{busy ? 'Checking…' : 'Check'}</button>
      </form>
      <div className="hx-res" aria-live="polite">
        {res?.error && <p className="bad"><X size={15} />{res.error}</p>}
        {res && !res.error && (res.deliverable ? (
          <>
            <p className="good"><Check size={15} />Delivers{res.place ? ` to ${res.place}` : ''} by <b>{when}</b></p>
            <p className={res.cod ? 'good' : 'muted'}>{res.cod ? <Check size={15} /> : <X size={15} />}{res.cod ? 'Cash on Delivery available' : 'Pay online for this pincode'}</p>
          </>
        ) : <p className="bad"><X size={15} />{res.note || 'Sorry, we don’t deliver to this pincode yet.'}</p>)}
      </div>
    </article>
  );
}

/* ───────────────────────── WhatsApp ───────────────────────── */

function WhatsAppCard({ token, user }) {
  const [num, setNum] = useState(numCache || '');
  useEffect(() => {
    if (numCache) return;
    let on = true;
    fetch('/api/web-data?doc_id=contact_web').then((r) => (r.ok ? r.json() : null)).then((j) => {
      const d = j?.data?.data || j?.data || {};
      const raw = String(d.whatsapp || d.phone || '').replace(/\D/g, '');
      if (raw.length >= 10) { numCache = raw.length === 10 ? `91${raw}` : raw; on && setNum(numCache); }
    }).catch(() => {});
    return () => { on = false; };
  }, []);
  const first = String(user?.name || '').trim().split(' ')[0];
  const chat = num ? `https://wa.me/${num}?text=${encodeURIComponent('Hi! I have a question about my Ambhujakshi order')}` : '';

  return (
    <article className="hx-tile hx-wa">
      <div className="hx-ico"><MessageCircle size={20} /></div>
      {token ? (
        <>
          <h3>{first ? `Namaste, ${first}` : 'You’re logged in'}</h3>
          <p className="hx-sub">Questions about an order or a jar? Message us on WhatsApp and our team will reply.</p>
          <div className="hx-actions">
            {chat && <a href={chat} target="_blank" rel="noopener noreferrer" className="hx-btn wa"><MessageCircle size={16} />Chat on WhatsApp</a>}
            <Link href="/my-orders" className="hx-link">My orders<ArrowRight size={14} /></Link>
          </div>
        </>
      ) : (
        <>
          <h3>Log in with WhatsApp</h3>
          <p className="hx-sub">No password, no email code. One account for the website and the Adhvaitha app.</p>
          <ul className="hx-ticks">
            <li><Check size={14} />Track every order</li>
            <li><Check size={14} />Saved addresses and wishlist</li>
            <li><Check size={14} />Reorder your usual in one tap</li>
          </ul>
          <div className="hx-actions">
            <Link href="/account" className="hx-btn wa"><MessageCircle size={16} />Continue with WhatsApp</Link>
          </div>
        </>
      )}
    </article>
  );
}

/* ───────────────────────── Combo Box + today's offer ───────────────────────── */

function ComboOfferCard({ cart }) {
  const { data } = useBundles();
  const [offer, setOffer] = useState(undefined);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    let on = true;
    api('checkout/coupons', { method: 'POST', body: { items: cart.map((x) => ({ ...x, ...bundleFields(x) })) } }).then(({ ok, data: d }) => {
      if (!on) return;
      const list = ok ? (d?.offers || []).filter((o) => o?.code && (!o.endDate || new Date(o.endDate).getTime() > Date.now())) : [];
      setOffer(list[0] || null);
    });
    return () => { on = false; };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const cb = data?.combo;
  const combo = cb && cb.enabled !== false && (cb.products || []).length > 0;
  if (!combo && !offer) return null;
  const sizes = (cb?.sizes || []).slice(0, 3).join(', ');
  const value = (o) => (o.type === 'percent' || o.type === 'percentage' ? `${o.value}% off` : o.type === 'free_delivery' || o.type === 'freeship' ? 'Free delivery' : `${rupees(o.value)} off`);
  const copy = async () => {
    try { await navigator.clipboard.writeText(offer.code); } catch {}
    try { sessionStorage.setItem(COUPON_KEY, offer.code); } catch {}
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  return (
    <article className="hx-tile hx-combo">
      {combo && (
        <>
          <div className="hx-ico"><Gift size={20} /></div>
          <h3>Amma’s Combo Box</h3>
          <p className="hx-sub">Choose your own jars{sizes ? ` in ${sizes}` : ''}, packed together in one box. More jars, better price.</p>
          <div className="hx-actions"><Link href="/combo-box" className="hx-btn gold">Build your box<ArrowRight size={15} /></Link></div>
        </>
      )}
      {offer && (
        <div className={combo ? 'hx-offer' : 'hx-offer solo'}>
          <div className="hx-offer-l">
            <span className="tag"><Ticket size={13} />Today’s offer</span>
            <b>{value(offer)}{offer.minOrder ? ` on orders above ${rupees(offer.minOrder)}` : ''}</b>
            {offer.title && <small>{offer.title}</small>}
          </div>
          <button type="button" className="hx-code" onClick={copy} aria-label={`Copy code ${offer.code}`}>
            <span>{offer.code}</span>{copied ? <Check size={14} /> : <Copy size={14} />}
          </button>
          {copied && <small className="hx-applied">Copied. It’s applied at checkout.</small>}
        </div>
      )}
    </article>
  );
}

/* ───────────────────────── Section ───────────────────────── */

export default function HomeEssentials() {
  const shop = useShop();
  const web = useWebProducts();
  useEffect(() => { loadCatalog(); }, []);
  return (
    <section className="hx" aria-label="Quick order and delivery">
      <style>{CSS}</style>
      <div className="hx-wrap">
        <QuickOrder shop={shop} web={web} />
        <div className="hx-grid">
          <DeliveryCard />
          <WhatsAppCard token={shop.token} user={shop.user} />
          <ComboOfferCard cart={shop.cart} />
        </div>
      </div>
    </section>
  );
}

export function HomeTrustStrip() {
  const items = [
    { icon: ShieldCheck, t: 'FSSAI licensed', s: 'Lic. 23626046000228' },
    { icon: ChefHat, t: 'Made in our kitchen', s: 'Deshmukhi, Telangana' },
    { icon: Lock, t: 'Secure payments', s: 'UPI, cards and COD via Razorpay' },
    { icon: PackageCheck, t: 'Damaged in transit?', s: 'Report within 48 hours with a photo' },
  ];
  return (
    <section className="hx-trust" aria-label="Why shop with us">
      <style>{CSS}</style>
      <ul>
        {items.map(({ icon: I, t, s }) => (
          <li key={t}><span className="i"><I size={20} /></span><span><b>{t}</b><small>{s}</small></span></li>
        ))}
      </ul>
    </section>
  );
}

const CSS = `
.hx{background:var(--cream,#FDF5E6);padding:clamp(2.2rem,5vw,4rem) 0;font-family:"Inter",system-ui,sans-serif;color:var(--rich-brown,#3D1F0A)}
.hx-wrap{max-width:1200px;margin:0 auto;padding:0 16px}
.hx-block{margin-bottom:clamp(1.6rem,3vw,2.4rem)}
.hx-sk{height:330px;border-radius:22px;background:linear-gradient(90deg,#f3e7d0,#faf1e1,#f3e7d0);background-size:200% 100%;animation:hxsk 1.4s linear infinite}
@keyframes hxsk{to{background-position:-200% 0}}
.hx-head{display:flex;justify-content:space-between;align-items:flex-end;gap:1rem;flex-wrap:wrap;margin-bottom:1rem}
.hx-eyebrow{display:inline-flex;align-items:center;gap:6px;font-size:.72rem;font-weight:800;letter-spacing:.12em;text-transform:uppercase;color:var(--terracotta,#C4603A);margin-bottom:.35rem}
.hx-head h2{font-family:"Playfair Display",serif;font-weight:900;font-size:clamp(1.45rem,3.2vw,2.1rem);line-height:1.15;margin:0;color:var(--rich-brown,#3D1F0A)}
.hx-head p{margin:.35rem 0 0;color:var(--aged-wood,#8B5E3C);font-size:.95rem}
.hx-ghost{display:inline-flex;align-items:center;gap:7px;border:1.6px solid var(--rich-brown,#3D1F0A);color:var(--rich-brown,#3D1F0A);background:transparent;border-radius:999px;padding:.6rem 1.1rem;font-weight:700;font-size:.86rem;text-decoration:none;cursor:pointer;font-family:inherit;transition:background .2s,color .2s}
.hx-ghost:hover{background:var(--rich-brown,#3D1F0A);color:#fff}
.hx-rail{list-style:none;margin:0;padding:4px 2px 10px;display:grid;grid-auto-flow:column;grid-auto-columns:minmax(200px,1fr);gap:14px;overflow-x:auto;scroll-snap-type:x mandatory;scrollbar-width:thin}
@media(min-width:1100px){.hx-rail{grid-auto-columns:calc((100% - 42px)/4)}}
@media(max-width:560px){.hx-rail{grid-auto-columns:72%}}
.hx-card{scroll-snap-align:start;background:#fff;border:1px solid rgba(139,94,60,.14);border-radius:20px;padding:12px;display:flex;flex-direction:column;gap:8px;min-width:0;transition:transform .2s,border-color .2s}
.hx-card:hover{transform:translateY(-3px);border-color:rgba(196,96,58,.4)}
.hx-img{position:relative;display:block;aspect-ratio:1/1;border-radius:14px;background:#FBF1DF;overflow:hidden}
.hx-img img{width:100%;height:100%;object-fit:contain;padding:10px;box-sizing:border-box;transition:transform .35s}
.hx-card:hover .hx-img img{transform:scale(1.05)}
.hx-off{position:absolute;top:8px;left:8px;background:var(--forest-green,#2D5A27);color:#fff;font-size:.7rem;font-weight:800;padding:3px 8px;border-radius:999px}
.hx-name{font-weight:700;font-size:.95rem;line-height:1.3;color:var(--rich-brown,#3D1F0A);text-decoration:none;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;min-height:2.6em}
.hx-sizes{display:flex;flex-wrap:wrap;gap:6px;min-height:28px}
.hx-sizes button,.hx-sizes .one{border:1px solid rgba(139,94,60,.28);background:#FFFDF8;color:var(--rich-brown,#3D1F0A);border-radius:999px;padding:3px 10px;font-size:.76rem;font-weight:600;cursor:pointer;font-family:inherit}
.hx-sizes .one{cursor:default}
.hx-sizes button.on{background:var(--rich-brown,#3D1F0A);color:#fff;border-color:var(--rich-brown,#3D1F0A)}
.hx-foot{margin-top:auto;display:flex;align-items:center;justify-content:space-between;gap:8px}
.hx-price{display:flex;align-items:baseline;gap:6px;flex-wrap:wrap}
.hx-price b{font-size:1.05rem}
.hx-price s{font-size:.78rem;color:#9a8270}
.hx-add{background:var(--terracotta,#C4603A);color:#fff;border:none;border-radius:999px;padding:.5rem 1.1rem;font-weight:800;font-size:.82rem;cursor:pointer;font-family:inherit;transition:background .2s}
.hx-add:hover{background:var(--terracotta-dark,#a34e2e)}
.hx-step{display:inline-flex;align-items:center;border:1.5px solid var(--terracotta,#C4603A);border-radius:999px;overflow:hidden}
.hx-step button{background:none;border:none;width:30px;height:30px;display:grid;place-items:center;color:var(--terracotta,#C4603A);cursor:pointer}
.hx-step span{min-width:20px;text-align:center;font-weight:800;font-size:.88rem}
.hx-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,300px),1fr));gap:16px}
.hx-tile{background:#fff;border:1px solid rgba(139,94,60,.14);border-radius:22px;padding:clamp(1.1rem,2.4vw,1.5rem);display:flex;flex-direction:column;min-width:0}
.hx-ico{width:42px;height:42px;border-radius:12px;display:grid;place-items:center;background:rgba(196,96,58,.1);color:var(--terracotta,#C4603A);margin-bottom:.8rem}
.hx-tile h3{font-family:"Playfair Display",serif;font-weight:800;font-size:1.25rem;margin:0 0 .35rem;color:inherit}
.hx-sub{margin:0 0 1rem;font-size:.9rem;line-height:1.5;color:var(--aged-wood,#8B5E3C)}
.hx-pin{display:flex;align-items:center;gap:8px;border:1.5px solid rgba(139,94,60,.3);border-radius:999px;padding:4px 4px 4px 14px;background:#FFFDF8;color:var(--aged-wood,#8B5E3C)}
.hx-pin:focus-within{border-color:var(--terracotta,#C4603A)}
.hx-pin input{flex:1;min-width:0;border:none;background:transparent;outline:none;font-size:1rem;font-family:inherit;color:var(--rich-brown,#3D1F0A);letter-spacing:.08em}
.hx-pin button{border:none;background:var(--rich-brown,#3D1F0A);color:#fff;border-radius:999px;padding:.55rem 1.1rem;font-weight:700;font-size:.84rem;cursor:pointer;font-family:inherit}
.hx-pin button:disabled{opacity:.45;cursor:default}
.hx-res{min-height:3.2rem;margin-top:.7rem}
.hx-res p{display:flex;align-items:center;gap:7px;margin:.25rem 0;font-size:.88rem}
.hx-res p svg{flex:none}
.hx-res .good{color:var(--forest-green,#2D5A27)}
.hx-res .bad{color:#B3261E}
.hx-res .muted{color:var(--aged-wood,#8B5E3C)}
.hx-ticks{list-style:none;margin:0 0 1rem;padding:0;display:grid;gap:6px;font-size:.88rem}
.hx-ticks li{display:flex;align-items:center;gap:8px}
.hx-ticks svg{color:#128C4A;flex:none}
.hx-actions{margin-top:auto;display:flex;align-items:center;gap:14px;flex-wrap:wrap}
.hx-btn{display:inline-flex;align-items:center;gap:8px;border-radius:999px;padding:.72rem 1.25rem;font-weight:800;font-size:.88rem;text-decoration:none;border:none;cursor:pointer;font-family:inherit;transition:filter .2s}
.hx-btn:hover{filter:brightness(1.08)}
.hx-btn.wa{background:#128C4A;color:#fff}
.hx-btn.gold{background:var(--turmeric,#E8A820);color:#3B1408}
.hx-link{display:inline-flex;align-items:center;gap:5px;color:var(--terracotta,#C4603A);font-weight:700;font-size:.88rem;text-decoration:none}
.hx-wa .hx-ico{background:#E3F4EA;color:#128C4A}
.hx-combo{background:#5A1A12;color:#FFF3E2;border-color:#5A1A12}
.hx-combo .hx-ico{background:rgba(232,168,32,.16);color:var(--turmeric,#E8A820)}
.hx-combo .hx-sub{color:#EBD3BC}
.hx-offer{margin-top:1.1rem;padding-top:1rem;border-top:1px dashed rgba(255,243,226,.3);display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap}
.hx-offer.solo{margin-top:0;padding-top:0;border-top:none}
.hx-offer-l{display:flex;flex-direction:column;gap:3px;min-width:0}
.hx-offer-l .tag{display:inline-flex;align-items:center;gap:5px;font-size:.7rem;font-weight:800;letter-spacing:.1em;text-transform:uppercase;color:var(--turmeric,#E8A820)}
.hx-offer-l b{font-size:1rem;color:#fff}
.hx-offer-l small{font-size:.8rem;color:#EBD3BC}
.hx-code{display:inline-flex;align-items:center;gap:8px;background:#FFF3E2;color:#5A1A12;border:1.5px dashed var(--turmeric,#E8A820);border-radius:10px;padding:.5rem .8rem;font-weight:800;letter-spacing:.08em;cursor:pointer;font-family:inherit}
.hx-applied{width:100%;font-size:.78rem;color:#BFE6CC}
.hx-trust{background:#F6EBD6;border-top:1px solid rgba(139,94,60,.14);font-family:"Inter",system-ui,sans-serif;color:var(--rich-brown,#3D1F0A)}
.hx-trust ul{list-style:none;margin:0 auto;max-width:1200px;padding:clamp(1.2rem,3vw,1.8rem) 16px;display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,230px),1fr));gap:14px 22px}
.hx-trust li{display:flex;align-items:center;gap:12px;min-width:0}
.hx-trust .i{width:40px;height:40px;flex:none;border-radius:50%;display:grid;place-items:center;background:#fff;color:var(--terracotta,#C4603A);border:1px solid rgba(139,94,60,.14)}
.hx-trust b{display:block;font-size:.92rem}
.hx-trust small{display:block;font-size:.8rem;color:var(--aged-wood,#8B5E3C)}
@media (prefers-reduced-motion:reduce){.hx-card,.hx-img img,.hx-sk{transition:none;animation:none}}
`;
