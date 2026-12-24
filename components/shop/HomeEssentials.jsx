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
import { useWebProducts, photoFor, productHref, checkPincode, useBundles, FALLBACK_IMG, cutoutFor, freeAbove } from './shopKit';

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
    const top = src.filter((p) => (seen.has(p.name) ? false : seen.add(p.name))).slice(0, 8);
    // keep one grocery in Amma's favourites
    const g = (catalog?.products || []).find((p) => p.category === 'groceries' && !p.hidden && firstVar(p));
    return (g && !top.some((p) => p.category === 'groceries') ? [...top.slice(0, 7), g] : top).map((p) => ({ p }));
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

const fmtDay = (d) => d.toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short' });

function DeliveryCard() {
  const { catalog } = useShop();
  const free = freeAbove(catalog);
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

  const ok = res && !res.error && res.deliverable;
  const doorDate = ok ? (res.toDate ? new Date(res.toDate) : new Date(Date.now() + (Number(res.maxDays) || 5) * 86400000)) : null;

  return (
    <article className="sv-c sv-d">
      <div className="sv-no">01 · Delivery</div>
      <h3>When will it reach you?</h3>
      <p className="sv-s">Packed fresh in Deshmukhi, sent straight to your door.</p>
      <div className="sv-route" aria-hidden>
        <svg viewBox="0 0 400 40" preserveAspectRatio="none"><path d="M12 22 C120 -6 280 50 388 18" stroke="#D9B98F" strokeWidth="2" strokeDasharray="5 6" fill="none" /><circle cx="12" cy="22" r="7" fill="#B4532A" /><circle cx="200" cy="21" r="5" fill="#E8A33D" /><circle cx="388" cy="18" r="8" fill={ok ? '#1F7A3F' : '#D9B98F'} stroke="#fff" strokeWidth="3" /></svg>
        <span style={{ left: 0 }}><b>Packed</b>Today</span>
        <span style={{ left: '44%' }}><b>Shipped</b>Tomorrow</span>
        <span style={{ right: 0, textAlign: 'right' }}><b>At your door</b>{doorDate ? fmtDay(doorDate) : 'Enter pincode'}</span>
      </div>
      <form className="sv-pin" onSubmit={(e) => { e.preventDefault(); run(pin); }}>
        <MapPin size={17} aria-hidden />
        <input inputMode="numeric" maxLength={6} placeholder="Pincode" aria-label="Pincode" value={pin} onChange={(e) => { setPin(e.target.value.replace(/\D/g, '').slice(0, 6)); setRes(null); }} />
        <button type="submit" disabled={busy || pin.length !== 6}>{busy ? 'Checking…' : 'Check'}</button>
      </form>
      <div aria-live="polite">
        {res?.error && <p className="sv-bad"><X size={14} />{res.error}</p>}
        {res && !res.error && !res.deliverable && <p className="sv-bad"><X size={14} />{res.note || 'Sorry, we don’t deliver to this pincode yet.'}</p>}
        {ok && (
          <>
            <div className="sv-eta">
              <div>{res.place || 'Your area'}<b>{fmtDay(doorDate)}</b></div>
              <div>Payment<b>{res.cod ? 'COD available' : 'Pay online'}</b></div>
            </div>
            <p className="sv-res"><Check size={13} />{res.place ? `${res.place.split(',')[0]}, by ` : 'By '}{fmtDay(doorDate)}<span>{res.cod ? 'COD available' : 'Pay online'}</span></p>
          </>
        )}
      </div>
      <div className="sv-dfoot"><span>{free > 0 ? <>Free delivery above <b>{rupees(free)}</b></> : <b>Free delivery on all orders</b>}</span><span>Ships across India</span></div>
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
    <article className="sv-c sv-w">
      <div className="sv-tx">
        <div className="sv-no">02 · {token ? 'Your account' : 'One-tap login'}</div>
        <h3>{token ? (first ? `Namaste, ${first}` : 'You’re logged in') : 'Log in with WhatsApp'}</h3>
        <p className="sv-s">{token ? 'Questions about an order or a jar? Message us and our team will reply.' : 'No password, no email code. One account for the website and the app.'}</p>
      </div>
      <div className="sv-chat" aria-hidden>
        <div className="in">{token ? 'Hi! How can we help with your order?' : 'Your Ambhujakshi login code is ready. Tap to continue.'}</div>
        <div className="out">{token ? 'Where is my order?' : 'Logged in'}</div>
        <div className="in">Your order is out for delivery.<small>Track anytime</small></div>
      </div>
      {token ? (
        <div className="sv-wact">
          {chat && <a href={chat} target="_blank" rel="noopener noreferrer" className="sv-wa"><MessageCircle size={17} />Chat on WhatsApp</a>}
          <Link href="/my-orders" className="sv-wlink">My orders<ArrowRight size={14} /></Link>
        </div>
      ) : (
        <Link href="/account" className="sv-wa"><MessageCircle size={17} /><span className="full">Continue with WhatsApp</span><span className="short">Continue</span></Link>
      )}
      <div className="sv-ft"><span>Track orders</span>·<span>Saved addresses</span>·<span>1-tap reorder</span></div>
    </article>
  );
}

/* ───────────────────────── Combo Box + today's offer ───────────────────────── */

const BOWL_FALLBACK = ['Bellam Avakaya', 'Gongura Pickle', 'Kura Karam Podi'];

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
  const tiers = (cb?.tiers || []).filter((t) => Number(t.percent) > 0).sort((a, b) => a.jars - b.jars).slice(0, 3);
  const best = tiers.length ? tiers[tiers.length - 1] : null;
  const bowls = [...(cb?.products || []).map((p) => cutoutFor(p?.name)).filter(Boolean), ...BOWL_FALLBACK.map(cutoutFor)].filter((v, i, a) => v && a.indexOf(v) === i).slice(0, 3);
  const value = (o) => (o.type === 'percent' || o.type === 'percentage' ? `${o.value}% off` : o.type === 'free_delivery' || o.type === 'freeship' ? 'Free delivery' : `${rupees(o.value)} off`);
  const copy = async () => {
    try { await navigator.clipboard.writeText(offer.code); } catch {}
    try { sessionStorage.setItem(COUPON_KEY, offer.code); } catch {}
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  return (
    <article className="sv-c sv-k">
      {combo && bowls.length > 0 && (
        <div className="sv-bowls" aria-hidden>{bowls.map((src, i) => <img key={src} src={src} alt="" className={`b${i}`} loading="lazy" />)}</div>
      )}
      <div className="sv-no">03 · {combo ? 'Combo Box' : 'Today’s offer'}</div>
      {combo && (
        <>
          <h3>Amma’s <br />Combo Box</h3>
          <p className="sv-s sv-ks">Pick any jars, any size. The more you add, the more you save.</p>
          {tiers.length > 0 && (
            <div className="sv-tiers">
              {tiers.map((t) => (
                <div key={t.jars} className={t === best ? 't on' : 't'}><b>{t.percent}%</b><span>{t.jars} jars{t === best ? <em> · Best value</em> : null}</span></div>
              ))}
            </div>
          )}
        </>
      )}
      <div className="sv-row2">
        {combo && <Link href="/combo-box" className="sv-cta">Build your box<ArrowRight size={15} /></Link>}
        {offer && (
          <button type="button" className="sv-ticket" onClick={copy} aria-label={`Copy code ${offer.code}`}>
            <span className="l"><small><Ticket size={11} />Today’s offer</small><b>{value(offer)}{offer.minOrder ? ` above ${rupees(offer.minOrder)}` : ''}</b></span>
            <span className="r"><b>{offer.code}</b><span>{copied ? <><Check size={11} />Copied</> : <><Copy size={11} />Tap to copy</>}</span></span>
          </button>
        )}
      </div>
      {copied && <small className="sv-applied">Copied. It’s applied at checkout.</small>}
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
        <div className="sv-head">
          <div><div className="ey">Made easy</div><h2>Order <i>Amma’s kitchen</i>, your way</h2></div>
          <p>Check the date it arrives, log in with one tap, and build a box that costs less.</p>
        </div>
        <div className="sv-grid">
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
/* ── Service cards (delivery · WhatsApp · combo) ── */
.sv-head{display:flex;justify-content:space-between;align-items:flex-end;gap:20px;margin:44px 0 22px}
.sv-head .ey{font:700 12px 'Inter',sans-serif;letter-spacing:.22em;color:#B4532A;text-transform:uppercase}
.sv-head h2{font:800 clamp(26px,3.2vw,40px)/1.12 'Playfair Display',Georgia,serif;margin:8px 0 0;color:#2A1410;letter-spacing:-.01em}
.sv-head h2 i{font-style:italic;color:#B4532A;font-weight:700}
.sv-head p{color:#7A5A4A;max-width:360px;font-size:15px;line-height:1.55;margin:0}
.sv-grid{display:grid;grid-template-columns:1.05fr 1fr 1.25fr;gap:20px}
.sv-c{border-radius:28px;padding:30px;position:relative;overflow:hidden;min-height:430px;display:flex;flex-direction:column;min-width:0}
.sv-no{font:700 12px 'Inter',sans-serif;letter-spacing:.2em;opacity:.6;text-transform:uppercase}
.sv-c h3{font:800 28px/1.1 'Playfair Display',Georgia,serif;margin:10px 0 8px}
.sv-s{font-size:14.5px;line-height:1.55;opacity:.8;margin:0}
.sv-d{background:#fff;border:1px solid #EFE2CF;color:#2A1410}
.sv-route{margin:22px 0 18px;position:relative;height:74px}
.sv-route svg{position:absolute;inset:0;width:100%;height:40px}
.sv-route span{position:absolute;top:44px;font-size:11.5px;color:#7A5A4A;font-weight:600;white-space:nowrap}
.sv-route b{display:block;color:#2A1410;font-size:13px}
.sv-pin{display:flex;background:#FBF4E8;border-radius:16px;padding:6px 6px 6px 16px;align-items:center;gap:10px;border:1px solid #EFE2CF;color:#B4532A}
.sv-pin input{flex:1;min-width:0;border:0;background:none;outline:none;font:600 18px 'Inter',sans-serif;letter-spacing:.14em;color:#2A1410}
.sv-pin input::placeholder{letter-spacing:.04em;font-weight:500;color:#B9A08A}
.sv-pin button{background:#2A1410;color:#fff;border:0;border-radius:12px;padding:12px 18px;font:700 14px 'Inter',sans-serif;cursor:pointer}
.sv-pin button:disabled{opacity:.55;cursor:default}
.sv-eta{margin-top:16px;display:grid;grid-template-columns:1fr 1fr;gap:10px}
.sv-eta div{background:#F2F8F1;border-radius:14px;padding:12px 14px;font-size:12px;color:#4C6B47;font-weight:600;min-width:0}
.sv-eta b{display:block;font:800 19px 'Playfair Display',Georgia,serif;color:#1F4D1A;margin-top:3px}
.sv-res{display:none}
.sv-bad{display:flex;gap:6px;align-items:center;color:#A3341E;font-size:13px;font-weight:600;margin:12px 0 0}
.sv-dfoot{margin-top:auto;padding-top:16px;border-top:1px dashed #EFE2CF;display:flex;justify-content:space-between;gap:10px;font-size:13px;color:#7A5A4A}
.sv-dfoot b{color:#2A1410}
.sv-w{background:#0F3D2B;color:#EAF6EE}
.sv-c h3,.sv-c p{color:inherit}.sv-w h3{color:#FFFFFF}.sv-w .sv-s{color:#CFE8D8;opacity:1}.sv-k h3{color:#FFF4E6}.sv-k .sv-s{color:#F1D7C2;opacity:1}.sv-d h3{color:#2A1410}
.sv-w:before{content:'';position:absolute;right:-90px;top:-90px;width:280px;height:280px;border-radius:50%;background:radial-gradient(circle,#1F8A55 0,transparent 70%);opacity:.55;pointer-events:none}
.sv-tx{position:relative}
.sv-chat{margin:20px 0 auto;display:flex;flex-direction:column;gap:8px;position:relative}
.sv-chat div{max-width:82%;padding:10px 13px;border-radius:14px;font-size:13px;line-height:1.4}
.sv-chat .in{background:#174F38;border-top-left-radius:4px}
.sv-chat .out{background:#DCF5D3;color:#0F3D2B;align-self:flex-end;border-top-right-radius:4px;font-weight:600}
.sv-chat small{display:block;opacity:.6;font-size:10.5px;margin-top:3px;text-align:right}
.sv-wa{margin-top:20px;background:#25D366;color:#06281A;border-radius:16px;padding:16px;font:800 15px 'Inter',sans-serif;display:flex;justify-content:center;gap:10px;align-items:center;text-decoration:none;position:relative}
.sv-wa .short{display:none}
.sv-wact{display:flex;flex-direction:column;gap:10px;position:relative}
.sv-wlink{color:#DCF5D3;font-weight:700;font-size:14px;display:inline-flex;gap:6px;align-items:center;justify-content:center;text-decoration:none}
.sv-ft{display:flex;gap:12px;margin-top:12px;font-size:12px;opacity:.75;justify-content:center;white-space:nowrap;position:relative}
.sv-k{background:linear-gradient(150deg,#6B1A14,#3E0D0A);color:#FBEBD8}
.sv-bowls{position:absolute;right:-20px;top:24px;width:52%;height:210px;pointer-events:none}
.sv-bowls img{position:absolute;filter:drop-shadow(0 14px 18px rgba(0,0,0,.35))}
.sv-bowls .b0{width:44%;left:4%;top:26px}.sv-bowls .b1{width:42%;right:8%;top:0}.sv-bowls .b2{width:46%;left:26%;top:62px;z-index:2}
.sv-k h3,.sv-ks{max-width:50%}
.sv-tiers{display:flex;gap:8px;margin:18px 0}
.sv-tiers .t{flex:1;border:1px solid rgba(251,235,216,.22);border-radius:14px;padding:10px 12px;min-width:0}
.sv-tiers b{font:800 22px 'Playfair Display',Georgia,serif;display:block;color:#F2B544}
.sv-tiers span{font-size:11.5px;opacity:.8}.sv-tiers em{font-style:normal}
.sv-tiers .on{background:#F2B544;color:#3E0D0A;border-color:#F2B544}.sv-tiers .on b{color:#3E0D0A}
.sv-row2{margin-top:auto;display:flex;flex-direction:column;gap:16px}
.sv-cta{display:inline-flex;gap:8px;align-items:center;background:#F2B544;color:#3E0D0A;font:800 14.5px 'Inter',sans-serif;border-radius:14px;padding:13px 20px;align-self:flex-start;text-decoration:none}
.sv-ticket{display:flex;background:#FBEBD8;color:#3E0D0A;border-radius:16px;overflow:hidden;position:relative;border:0;padding:0;text-align:left;cursor:pointer;font-family:'Inter',sans-serif;width:100%}
.sv-ticket .l{padding:14px 18px;flex:1;min-width:0}
.sv-ticket small{font:700 10.5px 'Inter',sans-serif;letter-spacing:.18em;color:#B4532A;text-transform:uppercase;display:flex;gap:5px;align-items:center}
.sv-ticket .l b{display:block;font:800 17px 'Inter',sans-serif;margin-top:3px}
.sv-ticket .r{border-left:2px dashed #D9B98F;padding:14px 18px;display:flex;flex-direction:column;justify-content:center;align-items:center}
.sv-ticket .r b{font:800 18px 'Inter',sans-serif;letter-spacing:.12em}
.sv-ticket .r span{font-size:10.5px;color:#B4532A;font-weight:700;margin-top:2px;display:flex;gap:4px;align-items:center;text-transform:uppercase}
.sv-applied{display:block;margin-top:8px;font-size:12px;opacity:.85}
@media(max-width:1024px) and (min-width:601px){.sv-grid{grid-template-columns:1fr 1fr}.sv-k{grid-column:1/-1}}
@media(max-width:600px){
.sv-head{display:block;margin:28px 0 14px}.sv-head p{display:none}.sv-head .ey{font-size:10.5px}
.sv-grid{grid-template-columns:1fr 1fr;gap:10px}.sv-k{grid-column:1/-1}
.sv-c{min-height:0;padding:14px 13px;border-radius:20px}
.sv-no,.sv-route,.sv-eta,.sv-dfoot,.sv-chat,.sv-ft,.sv-wlink{display:none!important}
.sv-c h3{font-size:16.5px;line-height:1.15;margin:0 0 4px}.sv-s{font-size:11px;line-height:1.4}
.sv-d .sv-s{display:none}.sv-w .sv-s{margin-bottom:10px}
.sv-pin{flex-wrap:wrap;padding:8px 10px;gap:6px;margin-top:8px;border-radius:12px}.sv-pin input{font-size:13px;letter-spacing:.1em;width:0}
.sv-pin button{width:100%;padding:8px;font-size:12px;border-radius:9px}
.sv-res{display:flex;flex-direction:column;gap:2px;font-size:10.5px;color:#1F6A30;font-weight:600;margin:7px 0 0}
.sv-res svg{display:none}.sv-bad{font-size:11px}
.sv-wa{margin-top:auto;width:100%;padding:10px;font-size:12.5px;gap:6px;border-radius:12px}.sv-wa .full{display:none}.sv-wa .short{display:inline}
.sv-wact{margin-top:auto}.sv-wact .sv-wa{margin-top:0}
.sv-k{padding:16px}.sv-k h3{max-width:none;font-size:19px}.sv-k h3 br{display:none}.sv-ks{max-width:64%;font-size:12px}
.sv-bowls{width:30%;height:70px;top:12px;right:6px}.sv-bowls img{width:58%!important;top:0!important}.sv-bowls .b0{left:0}.sv-bowls .b1{right:0}.sv-bowls .b2{left:21%;top:22px!important}
.sv-tiers{margin:10px 0;gap:6px}.sv-tiers .t{padding:6px 8px;border-radius:10px}.sv-tiers b{font-size:15px;display:inline}.sv-tiers span{font-size:10px;margin-left:4px}.sv-tiers em{display:none}
.sv-row2{flex-direction:row;gap:8px;align-items:stretch}.sv-cta{padding:10px 12px;font-size:12.5px;border-radius:12px;align-self:auto;white-space:nowrap}
.sv-ticket{flex:1;border-radius:12px}.sv-ticket .l{padding:7px 10px}.sv-ticket small{font-size:8.5px;letter-spacing:.14em}.sv-ticket small svg{display:none}.sv-ticket .l b{font-size:11.5px}.sv-ticket .r{padding:7px 10px}.sv-ticket .r b{font-size:12.5px}.sv-ticket .r span{display:none}
}
`;
