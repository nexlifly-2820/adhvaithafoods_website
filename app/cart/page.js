'use client';

import { useEffect, useState, useCallback } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { colorFor } from '@/components/shop/productColors';
import ShopShell from '@/components/shop/ShopShell';
import { useShop, api, loadCatalog, repriceCart, setQty, removeLine, lineKey, rupees, cartCount, imgSrc, findShopProduct, comboOf, bundleFields } from '@/components/shop/shopStore';

const COUPON_KEY = 'aj_web_coupon';
const MAROON = '#7A1426', GOLD = '#D9A441', INK = '#2A1A14', CREAM = '#FFF8EC', MUTED = '#7A6656', GREEN = '#2D5A27';
const sans = '"Inter", system-ui, sans-serif';
const serif = 'Playfair Display, serif';
const sameSize = (a, b) => String(a).toLowerCase().replace(/\s/g, '') === String(b).toLowerCase().replace(/\s/g, '');

export default function CartPage() {
  const router = useRouter();
  const { cart, catalog, hydrated, token } = useShop();
  const [bill, setBill] = useState(null);
  const [offers, setOffers] = useState([]);
  const [code, setCode] = useState('');
  const [applied, setApplied] = useState('');
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);
  const [showAll, setShowAll] = useState(false);

  useEffect(() => {
    try { const c = sessionStorage.getItem(COUPON_KEY) || ''; setApplied(c); } catch {}
    loadCatalog(true).then((c) => repriceCart(c));
  }, []);

  const refresh = useCallback(async (coupon) => {
    if (!cart.length) { setBill(null); return; }
    setBusy(true);
    const { ok, data } = await api('checkout/coupons', { method: 'POST', body: { items: cart.map((x) => ({ ...x, ...bundleFields(x) })), coupon: coupon || '' } });
    setBusy(false);
    if (!ok) { setErr(data?.error || 'Could not work out your bill.'); return; }
    setOffers(data.offers || []);
    if (coupon && data.bill?.couponError) {
      setErr(data.bill.couponError);
      setApplied('');
      try { sessionStorage.removeItem(COUPON_KEY); } catch {}
      return;
    }
    setBill(data.bill);
  }, [cart, token]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => { if (hydrated) refresh(applied); }, [hydrated, cart, applied, refresh]);

  const apply = (c) => {
    const v = String(c || '').trim().toUpperCase();
    setErr('');
    setCode('');
    setApplied(v);
    try { v ? sessionStorage.setItem(COUPON_KEY, v) : sessionStorage.removeItem(COUPON_KEY); } catch {}
  };

  const lineInfo = (x) => {
    const cb = comboOf(x);
    if (cb) return { out: false, mrp: 0, combo: cb };
    const p = catalog ? findShopProduct(catalog, x.name) : null;
    const v = p?.variants.find((v) => sameSize(v.label, x.weight));
    return { out: !!catalog && (!p || !v || !v.inStock || !(v.price > 0)), mrp: v?.mrp || 0 };
  };
  const stockProblem = cart.some((x) => lineInfo(x).out);
  const free = catalog?.delivery?.free || 0;
  const itemsTotal = bill?.itemsTotal ?? cart.reduce((s, x) => s + x.price * x.qty, 0);
  const toFree = Math.max(0, free - itemsTotal);
  const saved = cart.reduce((s, x) => { const m = lineInfo(x).mrp; return s + (m > x.price ? (m - x.price) * x.qty : 0); }, 0) + (bill?.discount || 0);
  const okOffers = offers.filter((o) => o.ok);
  const lockedOffers = offers.filter((o) => !o.ok);
  const shownOffers = showAll ? [...okOffers, ...lockedOffers] : [...okOffers, ...lockedOffers].slice(0, 3);

  if (!hydrated) return <ShopShell><p style={{ fontFamily: sans, color: MUTED }}>Loading…</p></ShopShell>;

  const n = cartCount(cart);
  const pct = free > 0 ? Math.min(100, (itemsTotal / free) * 100) : 100;

  return (
    <ShopShell max={1240}>
      <div className="kc">
        <header className="kc-head">
          <h1>Your cart</h1>
          {n > 0 && <span className="kc-count">{n} {n > 1 ? 'items' : 'item'}</span>}
          {cart.length > 0 && (
            <ol className="kc-steps" aria-label="Checkout steps">
              <li className="on"><i>1</i>Cart</li><li><i>2</i>Address</li><li><i>3</i>Payment</li>
            </ol>
          )}
        </header>

        {catalog?.notice && <div className="kc-notice">{catalog.notice}</div>}

        {!cart.length ? (
          <div className="kc-empty">
            <img src="/images/home/poster.jpg" alt="" />
            <div>
              <h2>Your basket is empty</h2>
              <p>Amma has fresh pickles, podis and sweets waiting for you.</p>
              <Link href="/" className="kc-go">Start shopping <span>›</span></Link>
            </div>
          </div>
        ) : (
          <div className="kc-grid">
            <section className="kc-items">
              {cart.map((x) => {
                const k = lineKey(x);
                const { out, mrp, combo } = lineInfo(x);
                const [c1, c2] = colorFor(x.name);
                const off = mrp > x.price ? Math.round((1 - x.price / mrp) * 100) : 0;
                return (
                  <article key={k} className={`kc-line ${out ? 'out' : ''}`}>
                    <div className="kc-pic" style={{ background: `radial-gradient(circle at 50% 40%, ${c1} 0%, ${c2} 100%)` }}>
                      <img src={imgSrc(x.image)} alt="" onError={(e) => { e.currentTarget.src = '/images/products/mango-pickle-real.jpg'; }} />
                    </div>
                    <div className="kc-body">
                      <div className="kc-top">
                        <h3>{x.name}</h3>
                        <button className="kc-x" onClick={() => removeLine(k)} aria-label={`Remove ${x.name}`}>✕</button>
                      </div>
                      <div className="kc-tags">
                        <span>{x.weight}</span>
                        {off > 0 && <span className="save">{off}% off</span>}
                        {combo && <span className="combo">{(combo.jars || []).join(' · ')}</span>}
                      </div>
                      {out && <div className="kc-oos">Not available right now — please remove</div>}
                      <div className="kc-bottom">
                        <div className="kc-qty">
                          <button aria-label="Less" onClick={() => setQty(k, x.qty - 1)}>−</button>
                          <span>{x.qty}</span>
                          <button aria-label="More" onClick={() => setQty(k, x.qty + 1)} disabled={out}>+</button>
                        </div>
                        <div className="kc-amt">
                          {mrp > x.price && <s>{rupees(mrp * x.qty)}</s>}
                          <b>{rupees(x.price * x.qty)}</b>
                        </div>
                      </div>
                    </div>
                  </article>
                );
              })}
              <Link href="/products#shop" className="kc-more">+ Add more from Amma’s kitchen</Link>
            </section>

            <aside className="kc-side">
              <div className="kc-panel">
                {free > 0 && (
                  <div className="kc-free">
                    <div className="kc-free-t">
                      {toFree > 0 ? <>Add <b>{rupees(toFree)}</b> for <b>free delivery</b></> : <><b>Free delivery</b> unlocked</>}
                    </div>
                    <div className="kc-bar"><i style={{ width: `${pct}%` }} /></div>
                  </div>
                )}

                <div className="kc-rows">
                  {!bill ? <div className="kc-hint">{busy ? 'Working out your bill…' : ''}</div> : (
                    <>
                      <Row l={`Items (${n})`} r={rupees(bill.itemsTotal)} />
                      <Row l="Delivery" r={bill.delivery > 0 ? rupees(bill.delivery) : <em className="kc-freetag">FREE</em>} />
                      {bill.packing > 0 && <Row l="Packing" r={rupees(bill.packing)} />}
                      {bill.gst > 0 && <Row l="GST" r={rupees(bill.gst)} />}
                      {bill.discount > 0 && <Row l={`Coupon ${bill.coupon || ''}`} r={`− ${rupees(bill.discount)}`} green />}
                    </>
                  )}
                </div>
                {bill && (
                  <div className="kc-total">
                    <span>Total</span>
                    <b>{rupees(bill.total)}</b>
                  </div>
                )}
                {bill && saved > 0 && <div className="kc-saved">You’re saving {rupees(saved)} on this order</div>}
                <button className="kc-go full" disabled={stockProblem || !bill} onClick={() => router.push('/checkout')}>
                  {stockProblem ? 'Remove unavailable items' : 'Checkout'} {!stockProblem && <span>›</span>}
                </button>
                <div className="kc-secure">🔒 Secure payment · UPI · Cards{catalog?.codEnabled !== false ? ' · COD' : ''}</div>
              </div>

              <div className="kc-coupons">
                <div className="kc-ch">Offers {busy && <i className="kc-spin" aria-label="Updating" />}</div>
                {applied ? (
                  <div className="kc-applied">
                    <div><b>{applied}</b><span>{bill?.discount > 0 ? `${rupees(bill.discount)} off applied` : 'applied'}</span></div>
                    <button onClick={() => apply('')}>Remove</button>
                  </div>
                ) : (
                  <form className="kc-code" onSubmit={(e) => { e.preventDefault(); if (code.trim()) apply(code); }}>
                    <input placeholder="Enter coupon code" value={code} onChange={(e) => setCode(e.target.value.toUpperCase())} aria-label="Coupon code" />
                    <button disabled={!code.trim()}>Apply</button>
                  </form>
                )}
                {err && <div className="kc-err">{err}</div>}
                {shownOffers.length > 0 && !applied && (
                  <div className="kc-offers">
                    {shownOffers.map((o) => (
                      <button key={o.code} type="button" disabled={!o.ok} onClick={() => o.ok && apply(o.code)} className={`kc-offer ${o.ok ? '' : 'locked'}`}>
                        <span className="kc-tick">{o.code}</span>
                        <span className="kc-otx"><b>{o.title || o.sub}</b>{!o.ok && o.reason && <small>{o.reason}</small>}</span>
                        <span className="kc-oact">{o.ok ? 'Apply' : '🔒'}</span>
                      </button>
                    ))}
                    {offers.length > 2 && <button type="button" className="kc-all" onClick={() => setShowAll(!showAll)}>{showAll ? 'Show fewer' : `View all ${offers.length} offers`}</button>}
                  </div>
                )}
                {!token && <div className="kc-hint">First-order coupons unlock after you log in at checkout.</div>}
              </div>
            </aside>
          </div>
        )}

        {cart.length > 0 && bill && (
          <div className="kc-mbar">
            <div><small>Total</small><b>{rupees(bill.total)}</b></div>
            <button className="kc-go" disabled={stockProblem} onClick={() => router.push('/checkout')}>{stockProblem ? 'Remove unavailable' : 'Checkout'} <span>›</span></button>
          </div>
        )}
      </div>

      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Archivo+Black&display=swap');
        .kc{font-family:${sans};color:#1c0d05;padding-top:.4rem}
        .kc-head{display:flex;align-items:center;gap:1rem;flex-wrap:wrap;margin-bottom:1.8rem}
        .kc-head h1{margin:0;font-family:'Archivo Black','Oswald',system-ui,sans-serif;text-transform:uppercase;font-size:clamp(2.2rem,5vw,3.8rem);line-height:.9;letter-spacing:-.035em;color:#1c0d05}
        .kc-count{background:#1c0d05;color:#fff;font-weight:800;font-size:.85rem;padding:.4rem .8rem;border-radius:999px}
        .kc-steps{margin:0 0 0 auto;display:flex;gap:.4rem;list-style:none;padding:0;font-size:.82rem;font-weight:700;color:#a48b7c}
        .kc-steps li{display:flex;align-items:center;gap:.45rem}
        .kc-steps li+li::before{content:'';width:26px;height:2px;background:#e3d2bf;margin-right:.2rem}
        .kc-steps i{font-style:normal;width:24px;height:24px;border-radius:50%;display:grid;place-items:center;border:2px solid #e3d2bf;font-size:.74rem}
        .kc-steps li.on{color:#1c0d05}.kc-steps li.on i{background:#1c0d05;border-color:#1c0d05;color:#fff}
        .kc-notice{background:#fff3d6;border-left:4px solid #D9A441;border-radius:10px;padding:.75rem 1rem;margin-bottom:1rem}
        .kc-grid{display:grid;grid-template-columns:minmax(0,1.55fr) minmax(330px,1fr);gap:clamp(1.2rem,3vw,2.4rem);align-items:start}

        .kc-items{display:flex;flex-direction:column;gap:14px}
        .kc-line{display:grid;grid-template-columns:150px 1fr;background:#fff;border-radius:24px;overflow:hidden;box-shadow:0 1px 0 rgba(28,13,5,.06),0 18px 40px -30px rgba(28,13,5,.45);transition:transform .2s,box-shadow .2s}
        .kc-line:hover{transform:translateY(-2px);box-shadow:0 1px 0 rgba(28,13,5,.06),0 24px 46px -28px rgba(28,13,5,.5)}
        .kc-line.out{outline:2px solid #e8b4ad}
        .kc-pic{display:grid;place-items:center;min-height:150px}
        .kc-pic img{width:78%;height:78%;max-height:130px;object-fit:contain;filter:drop-shadow(0 14px 14px rgba(0,0,0,.35));transition:transform .35s}
        .kc-line:hover .kc-pic img{transform:scale(1.06) rotate(-3deg)}
        .kc-body{padding:1.1rem 1.3rem;display:flex;flex-direction:column;gap:.55rem;min-width:0}
        .kc-top{display:flex;justify-content:space-between;align-items:flex-start;gap:1rem}
        .kc-top h3{margin:0;font-family:'Archivo Black','Oswald',system-ui,sans-serif;text-transform:uppercase;font-size:clamp(1.15rem,1.8vw,1.5rem);line-height:1;letter-spacing:-.02em}
        .kc-x{flex:0 0 auto;width:30px;height:30px;border-radius:50%;border:0;background:#f4ece3;color:#7a6457;cursor:pointer;font-size:.8rem;transition:background .2s,color .2s}
        .kc-x:hover{background:#1c0d05;color:#fff}
        .kc-tags{display:flex;flex-wrap:wrap;gap:.4rem}
        .kc-tags span{font-size:.75rem;font-weight:800;padding:.25rem .6rem;border-radius:999px;background:#f4ece3;color:#3b1408}
        .kc-tags .save{background:#e7f3e8;color:#1f6b35}.kc-tags .combo{background:#fff3d6}
        .kc-oos{color:#b3261e;font-size:.8rem;font-weight:700}
        .kc-bottom{display:flex;justify-content:space-between;align-items:center;margin-top:auto;gap:1rem}
        .kc-qty{display:inline-flex;align-items:center;background:#1c0d05;border-radius:999px;padding:3px}
        .kc-qty button{width:34px;height:34px;border-radius:50%;border:0;background:transparent;color:#fff;font-size:1.15rem;font-weight:800;cursor:pointer;transition:background .15s}
        .kc-qty button:hover:not(:disabled){background:rgba(255,255,255,.15)}.kc-qty button:disabled{opacity:.3}
        .kc-qty span{min-width:30px;text-align:center;color:#fff;font-weight:800}
        .kc-amt{display:flex;align-items:baseline;gap:.55rem}.kc-amt s{color:#a8968a;font-size:.88rem}.kc-amt b{font-family:'Archivo Black',system-ui,sans-serif;font-size:1.35rem;letter-spacing:-.02em}
        .kc-more{display:block;text-align:center;border:2px dashed #d8c4ac;border-radius:20px;padding:1rem;color:#3b1408;font-weight:800;text-decoration:none;transition:background .2s,border-color .2s}
        .kc-more:hover{background:#fff;border-color:#1c0d05}

        .kc-side{position:sticky;top:140px;display:flex;flex-direction:column;gap:14px}
        .kc-panel{background:#1c0d05;color:#fff;border-radius:26px;padding:1.4rem;box-shadow:0 30px 60px -34px rgba(28,13,5,.9)}
        .kc-free{background:rgba(255,255,255,.07);border-radius:16px;padding:.85rem 1rem;margin-bottom:1.1rem}
        .kc-free-t{font-size:.9rem;margin-bottom:.6rem;color:rgba(255,255,255,.85)}.kc-free-t b{color:#F5C451}
        .kc-bar{height:8px;border-radius:99px;background:rgba(255,255,255,.14);overflow:hidden}
        .kc-bar i{display:block;height:100%;border-radius:99px;background:linear-gradient(90deg,#F5A623,#F5C451);transition:width .5s cubic-bezier(.2,.8,.2,1)}
        .kc-rows .ajc-row{display:flex;justify-content:space-between;padding:.35rem 0;font-size:.93rem;color:rgba(255,255,255,.7)}
        .kc-rows .ajc-row span:last-child{color:#fff;font-weight:700}
        .kc-rows .ajc-row[style], .kc-rows .ajc-row[style] span{color:#7fd99a !important}
        .kc-freetag{font-style:normal;color:#7fd99a;font-weight:900;letter-spacing:.06em}
        .kc-total{display:flex;justify-content:space-between;align-items:baseline;margin-top:.8rem;padding-top:1rem;border-top:1px solid rgba(255,255,255,.14)}
        .kc-total span{font-size:.95rem;color:rgba(255,255,255,.75);font-weight:700;text-transform:uppercase;letter-spacing:.1em}
        .kc-total b{font-family:'Archivo Black',system-ui,sans-serif;font-size:2.3rem;letter-spacing:-.03em}
        .kc-saved{margin-top:.5rem;color:#7fd99a;font-size:.86rem;font-weight:700}
        .kc-go{display:inline-flex;align-items:center;justify-content:center;gap:.7rem;background:#F5C451;color:#1c0d05;border:0;border-radius:16px;padding:1rem 1.5rem;font-weight:900;font-size:1.05rem;cursor:pointer;text-decoration:none;transition:transform .15s,background .2s}
        .kc-go span{width:26px;height:26px;border-radius:8px;background:#1c0d05;color:#fff;display:grid;place-items:center;font-size:1.1rem;line-height:1}
        .kc-go:hover:not(:disabled){transform:translateY(-2px);background:#ffd36b}
        .kc-go:disabled{background:#5d4a3f;color:#b9a99e;cursor:not-allowed}.kc-go:disabled span{display:none}
        .kc-go.full{width:100%;margin-top:1.1rem;justify-content:space-between;height:60px}
        .kc-secure{text-align:center;margin-top:.8rem;font-size:.76rem;color:rgba(255,255,255,.55)}
        .kc-coupons{background:#fff;border-radius:24px;padding:1.2rem;box-shadow:0 18px 40px -32px rgba(28,13,5,.45)}
        .kc-ch{display:flex;align-items:center;justify-content:space-between;font-family:'Archivo Black',system-ui,sans-serif;text-transform:uppercase;font-size:1.05rem;letter-spacing:-.01em;margin-bottom:.8rem}
        .kc-spin{width:16px;height:16px;border-radius:50%;border:2px solid #e6d3bf;border-top-color:#1c0d05;animation:kcSpin .7s linear infinite}
        @keyframes kcSpin{to{transform:rotate(360deg)}}
        .kc-code{display:flex;background:#f4ece3;border-radius:14px;padding:4px}
        .kc-code input{flex:1;min-width:0;border:0;background:transparent;padding:.65rem .8rem;font-weight:800;letter-spacing:.08em;outline:none;color:#1c0d05}
        .kc-code button{border:0;background:#1c0d05;color:#fff;font-weight:800;border-radius:10px;padding:0 1.1rem;cursor:pointer}
        .kc-code button:disabled{background:#cbb9a8}
        .kc-applied{display:flex;justify-content:space-between;align-items:center;background:#e7f3e8;border-radius:14px;padding:.7rem .9rem}
        .kc-applied b{display:block;color:#1f6b35;letter-spacing:.08em}.kc-applied span{font-size:.8rem;color:#1f6b35}
        .kc-applied button{border:0;background:none;color:#b3261e;font-weight:800;cursor:pointer}
        .kc-err{margin-top:.5rem;color:#b3261e;font-size:.83rem}
        .kc-offers{display:flex;flex-direction:column;gap:.5rem;margin-top:.8rem}
        .kc-offer{display:grid;grid-template-columns:auto 1fr auto;gap:.7rem;align-items:center;text-align:left;border:0;background:#faf6f0;border-radius:14px;padding:.6rem .75rem;cursor:pointer;font-family:inherit;transition:background .2s}
        .kc-offer:hover:not(:disabled){background:#f3e9dc}.kc-offer.locked{cursor:default;opacity:.65}
        .kc-tick{position:relative;font-weight:900;font-size:.72rem;letter-spacing:.06em;color:#fff;background:#8b2a1c;padding:.35rem .55rem;border-radius:6px}
        .kc-otx{display:flex;flex-direction:column;min-width:0}.kc-otx b{font-size:.84rem;color:#1c0d05}.kc-otx small{font-size:.74rem;color:#8a6a5a;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
        .kc-oact{font-size:.8rem;font-weight:900;color:#8b2a1c}
        .kc-all{border:0;background:none;color:#8b2a1c;font-weight:800;font-size:.82rem;cursor:pointer;text-align:left;padding:.2rem 0}
        .kc-hint{font-size:.78rem;color:#8a6a5a;margin-top:.6rem}
        .kc-empty{display:grid;grid-template-columns:minmax(0,320px) 1fr;gap:2rem;align-items:center;background:#fff;border-radius:28px;padding:1.5rem}
        .kc-empty img{width:100%;border-radius:20px}
        .kc-empty h2{font-family:'Archivo Black',system-ui,sans-serif;text-transform:uppercase;font-size:clamp(1.8rem,3vw,2.6rem);letter-spacing:-.03em;margin:0 0 .5rem}
        .kc-empty p{color:#7a6457;margin:0 0 1.3rem}
        .kc-mbar{display:none}
        @media (max-width:980px){
          .kc-grid{grid-template-columns:1fr}.kc-side{position:static}
          .kc-steps{display:none}
          .kc{padding-bottom:90px}
          .kc-mbar{display:flex;position:fixed;left:0;right:0;bottom:0;z-index:60;background:#1c0d05;color:#fff;padding:.75rem 1rem calc(.75rem + env(safe-area-inset-bottom));align-items:center;justify-content:space-between;gap:1rem}
          .kc-mbar small{display:block;font-size:.72rem;color:rgba(255,255,255,.6)}.kc-mbar b{font-family:'Archivo Black',system-ui,sans-serif;font-size:1.4rem}
        }
        @media (max-width:600px){
          .kc-line{grid-template-columns:104px 1fr}.kc-pic{min-height:120px}
          .kc-body{padding:.85rem}
          .kc-amt b{font-size:1.1rem}
          .kc-empty{grid-template-columns:1fr;text-align:center}.kc-empty img{max-width:260px;margin:0 auto}
        }
      `}</style>
    </ShopShell>
  );
}

function Row({ l, r, green }) {
  return <div className="ajc-row" style={green ? { color: GREEN, fontWeight: 800 } : undefined}><span>{l}</span><span>{r}</span></div>;
}
