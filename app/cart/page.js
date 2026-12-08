'use client';

import { useEffect, useState, useCallback } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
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
    <ShopShell>
      <div className="kc">
        {/* header */}
        <header className="kc-head">
          <div>
            <span className="kc-kick">Amma&apos;s basket</span>
            <h1>Your cart{n > 0 && <em>{n} {n > 1 ? 'items' : 'item'}</em>}</h1>
          </div>
          {cart.length > 0 && (
            <ol className="kc-steps" aria-label="Checkout steps">
              <li className="on"><i>1</i>Cart</li>
              <li><i>2</i>Address</li>
              <li><i>3</i>Payment</li>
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
              <Link href="/" className="kc-cta">Start shopping</Link>
            </div>
          </div>
        ) : (
          <div className="kc-grid">
            <section>
              {free > 0 && (
                <div className={`kc-free ${toFree > 0 ? '' : 'done'}`}>
                  <div className="kc-free-top">
                    <span>{toFree > 0 ? <>You&apos;re <b>{rupees(toFree)}</b> away from free delivery</> : <><b>Free delivery</b> unlocked on this order</>}</span>
                    <span className="kc-free-goal">{rupees(free)}</span>
                  </div>
                  <div className="kc-track"><div style={{ width: `${pct}%` }}><i /></div></div>
                </div>
              )}

              <div className="kc-list">
                {cart.map((x) => {
                  const k = lineKey(x);
                  const { out, mrp, combo } = lineInfo(x);
                  const off = mrp > x.price ? Math.round((1 - x.price / mrp) * 100) : 0;
                  return (
                    <article key={k} className={`kc-line ${out ? 'out' : ''}`}>
                      <div className="kc-pic">
                        <img src={imgSrc(x.image)} alt="" onError={(e) => { e.currentTarget.src = '/images/products/mango-pickle-real.jpg'; }} />
                        {off > 0 && <span>-{off}%</span>}
                      </div>
                      <div className="kc-mid">
                        <h3>{x.name}</h3>
                        <div className="kc-meta">
                          <span className="kc-size">{x.weight}</span>
                          <span className="kc-unit">{rupees(x.price)} each</span>
                        </div>
                        {combo && <div className="kc-combo">{(combo.jars || []).join(' · ')}</div>}
                        {out && <div className="kc-oos">Not available right now — please remove</div>}
                        <div className="kc-ctrl">
                          <div className="kc-qty">
                            <button aria-label="Less" onClick={() => setQty(k, x.qty - 1)}>−</button>
                            <span>{x.qty}</span>
                            <button aria-label="More" onClick={() => setQty(k, x.qty + 1)} disabled={out}>+</button>
                          </div>
                          <button className="kc-rm" onClick={() => removeLine(k)}>Remove</button>
                        </div>
                      </div>
                      <div className="kc-amt">
                        <b>{rupees(x.price * x.qty)}</b>
                        {mrp > x.price && <s>{rupees(mrp * x.qty)}</s>}
                      </div>
                    </article>
                  );
                })}
                <Link href="/" className="kc-more"><span>+</span> Add more from Amma&apos;s kitchen</Link>
              </div>

              <ul className="kc-promise">
                <li><b>Small batches</b><span>Cooked the week you order</span></li>
                <li><b>No preservatives</b><span>Cold-pressed oils, real spices</span></li>
                <li><b>Leak-proof packing</b><span>Sealed jars, safe delivery</span></li>
              </ul>
            </section>

            <aside className="kc-side">
              <div className="kc-receipt">
                <div className="kc-rhead">
                  <span>Order summary</span>
                  {busy && <i className="kc-spin" aria-label="Updating" />}
                </div>

                {applied ? (
                  <div className="kc-applied">
                    <div><b>{applied}</b><span>{bill?.discount > 0 ? `− ${rupees(bill.discount)} saved` : 'applied'}</span></div>
                    <button onClick={() => apply('')}>Remove</button>
                  </div>
                ) : (
                  <form className="kc-code" onSubmit={(e) => { e.preventDefault(); if (code.trim()) apply(code); }}>
                    <input placeholder="Coupon code" value={code} onChange={(e) => setCode(e.target.value.toUpperCase())} aria-label="Coupon code" />
                    <button disabled={!code.trim()}>Apply</button>
                  </form>
                )}
                {err && <div className="kc-err">{err}</div>}

                {shownOffers.length > 0 && !applied && (
                  <div className="kc-offers">
                    {shownOffers.map((o) => (
                      <button key={o.code} type="button" disabled={!o.ok} onClick={() => o.ok && apply(o.code)} className={`kc-offer ${o.ok ? '' : 'locked'}`} title={o.reason || ''}>
                        <span className="kc-ocode">{o.code}</span>
                        <span className="kc-otext">{o.ok ? (o.title || o.sub) : (o.reason || o.sub)}</span>
                        <span className="kc-oact">{o.ok ? 'Apply' : 'Locked'}</span>
                      </button>
                    ))}
                    {offers.length > 2 && <button type="button" className="kc-all" onClick={() => setShowAll(!showAll)}>{showAll ? 'Show fewer offers' : `See all ${offers.length} offers`}</button>}
                  </div>
                )}
                {!token && <div className="kc-hint">First-order coupons unlock after you log in at checkout.</div>}

                <div className="kc-rows">
                  {!bill ? <div className="kc-hint">{busy ? 'Working out your bill…' : ''}</div> : (
                    <>
                      <Row l={`Items (${n})`} r={rupees(bill.itemsTotal)} />
                      <Row l="Delivery" r={bill.delivery > 0 ? rupees(bill.delivery) : <em className="kc-free-tag">FREE</em>} />
                      {bill.packing > 0 && <Row l="Packing" r={rupees(bill.packing)} />}
                      {bill.gst > 0 && <Row l="GST" r={rupees(bill.gst)} />}
                      {bill.discount > 0 && <Row l={`Coupon ${bill.coupon || ''}`} r={`− ${rupees(bill.discount)}`} green />}
                    </>
                  )}
                </div>
                {bill && (
                  <div className="kc-total">
                    <span>To pay</span>
                    <b>{rupees(bill.total)}</b>
                  </div>
                )}
                {bill && saved > 0 && <div className="kc-saved">You save <b>{rupees(saved)}</b> on this order</div>}
                <button className="kc-cta kc-go" disabled={stockProblem || !bill} onClick={() => router.push('/checkout')}>
                  {stockProblem ? 'Remove unavailable items' : 'Proceed to checkout'}
                  {!stockProblem && <span aria-hidden="true">→</span>}
                </button>
                <div className="kc-pay">
                  <span>UPI</span><span>Cards</span><span>Net banking</span>{catalog?.codEnabled !== false && <span>COD</span>}
                </div>
                <div className="kc-zig" aria-hidden="true" />
              </div>
            </aside>
          </div>
        )}

        {cart.length > 0 && bill && (
          <div className="kc-mbar">
            <div><small>To pay</small><b>{rupees(bill.total)}</b></div>
            <button className="kc-cta" disabled={stockProblem} onClick={() => router.push('/checkout')}>{stockProblem ? 'Remove unavailable' : 'Checkout →'}</button>
          </div>
        )}
      </div>

      <style>{`
        .kc { --ink:#2b1308; --maroon:#7A1426; --brick:#8b2a1c; --gold:#D9A441; --cream:#fff8ec; --paper:#fffdf8; --muted:#7a6457; --green:#1f5a3d; font-family:${sans}; color:var(--ink); }
        .kc-head { display:flex; justify-content:space-between; align-items:flex-end; gap:1rem; flex-wrap:wrap; padding-bottom:1.1rem; margin-bottom:1.3rem; border-bottom:2px solid rgba(139,42,28,.12); }
        .kc-kick { font-size:.72rem; font-weight:800; letter-spacing:.24em; text-transform:uppercase; color:#c4603a; }
        .kc-head h1 { font-family:'Oswald','Bebas Neue',system-ui,sans-serif; text-transform:uppercase; font-size:clamp(2rem,4vw,3rem); line-height:1; margin:.3rem 0 0; color:#3b1408; display:flex; align-items:center; gap:.8rem; letter-spacing:.01em; }
        .kc-head h1 em { font-style:normal; font-family:${sans}; text-transform:none; font-size:.85rem; font-weight:800; letter-spacing:0; color:var(--brick); background:#f8e6cf; padding:.35rem .75rem; border-radius:999px; }
        .kc-steps { display:flex; gap:.4rem; list-style:none; margin:0; padding:0; font-size:.82rem; font-weight:700; color:#a48b7c; }
        .kc-steps li { display:flex; align-items:center; gap:.45rem; }
        .kc-steps li + li::before { content:''; width:28px; height:2px; background:#e6d3bf; margin-right:.2rem; }
        .kc-steps i { font-style:normal; width:24px; height:24px; border-radius:50%; display:grid; place-items:center; border:2px solid #e6d3bf; font-size:.75rem; }
        .kc-steps li.on { color:var(--brick); } .kc-steps li.on i { background:var(--brick); border-color:var(--brick); color:#fff; }
        .kc-notice { background:#fff3d6; border-left:4px solid var(--gold); border-radius:10px; padding:.75rem 1rem; margin-bottom:1rem; font-size:.92rem; }
        .kc-grid { display:grid; grid-template-columns:minmax(0,1.6fr) minmax(320px,1fr); gap:clamp(1rem,2.5vw,2rem); align-items:start; }

        .kc-free { background:linear-gradient(120deg,#3b1408,#7A1426); color:#fff; border-radius:18px; padding:1rem 1.2rem 1.1rem; margin-bottom:1rem; box-shadow:0 14px 30px -18px rgba(122,20,38,.8); }
        .kc-free.done { background:linear-gradient(120deg,#1f5a3d,#2f7a52); }
        .kc-free-top { display:flex; justify-content:space-between; gap:1rem; font-size:.93rem; margin-bottom:.7rem; }
        .kc-free-top b { color:#F5C451; } .kc-free.done .kc-free-top b { color:#fff; }
        .kc-free-goal { font-weight:800; opacity:.8; font-size:.85rem; }
        .kc-track { height:10px; border-radius:99px; background:rgba(255,255,255,.18); overflow:visible; }
        .kc-track > div { position:relative; height:100%; border-radius:99px; background:linear-gradient(90deg,#F5A623,#F5C451); transition:width .5s cubic-bezier(.2,.8,.2,1); }
        .kc-track i { position:absolute; right:-9px; top:50%; width:18px; height:18px; transform:translateY(-50%); border-radius:50%; background:#fff; border:4px solid #F5A623; box-shadow:0 0 0 4px rgba(245,166,35,.25); }

        .kc-list { background:var(--paper); border:1px solid #efdfcb; border-radius:20px; overflow:hidden; }
        .kc-line { display:grid; grid-template-columns:104px 1fr auto; gap:1.1rem; align-items:center; padding:1.1rem 1.2rem; border-bottom:1px solid #f1e4d4; transition:background .2s; }
        .kc-line:hover { background:#fffaf2; }
        .kc-line.out { background:#fff4f2; }
        .kc-pic { position:relative; width:104px; height:104px; border-radius:16px; background:radial-gradient(circle at 50% 42%,#fffaf0 0%,#f5e2c4 100%); display:grid; place-items:center; }
        .kc-pic img { width:88%; height:88%; object-fit:contain; filter:drop-shadow(0 8px 10px rgba(80,40,10,.22)); }
        .kc-pic span { position:absolute; top:6px; left:6px; background:#c62828; color:#fff; font-size:.68rem; font-weight:900; padding:.15rem .4rem; border-radius:6px; }
        .kc-mid { min-width:0; }
        .kc-mid h3 { margin:0; font-family:'Playfair Display',Georgia,serif; font-weight:800; font-size:1.2rem; color:#1c0d05; line-height:1.2; }
        .kc-meta { display:flex; gap:.6rem; align-items:center; margin-top:.35rem; flex-wrap:wrap; }
        .kc-size { font-size:.75rem; font-weight:800; color:var(--brick); border:1.5px solid #e9cfa8; background:var(--cream); padding:.12rem .55rem; border-radius:7px; }
        .kc-unit { font-size:.85rem; color:var(--muted); }
        .kc-combo { font-size:.8rem; color:var(--brick); margin-top:.35rem; }
        .kc-oos { color:#b3261e; font-size:.8rem; font-weight:700; margin-top:.3rem; }
        .kc-ctrl { display:flex; align-items:center; gap:1rem; margin-top:.7rem; }
        .kc-qty { display:inline-flex; align-items:center; border:1.5px solid #e2cdb3; border-radius:12px; background:#fff; overflow:hidden; }
        .kc-qty button { width:36px; height:34px; border:0; background:transparent; font-size:1.15rem; font-weight:800; color:var(--brick); cursor:pointer; transition:background .15s; }
        .kc-qty button:hover:not(:disabled) { background:#fbeee0; } .kc-qty button:disabled { opacity:.35; }
        .kc-qty span { min-width:30px; text-align:center; font-weight:800; }
        .kc-rm { border:0; background:none; color:#9a8579; font-size:.82rem; font-weight:700; cursor:pointer; padding:0; }
        .kc-rm:hover { color:#b3261e; }
        .kc-amt { text-align:right; align-self:start; padding-top:.15rem; display:flex; flex-direction:column; gap:.15rem; }
        .kc-amt b { font-size:1.2rem; color:#1c0d05; } .kc-amt s { font-size:.82rem; color:#a8968a; }
        .kc-more { display:flex; align-items:center; gap:.6rem; padding:1rem 1.2rem; font-weight:800; color:var(--brick); text-decoration:none; font-size:.92rem; }
        .kc-more span { width:26px; height:26px; border-radius:50%; border:2px dashed #d9a441; display:grid; place-items:center; }
        .kc-more:hover { background:#fff6ea; }

        .kc-promise { list-style:none; margin:1rem 0 0; padding:0; display:grid; grid-template-columns:repeat(3,1fr); border:1px solid #efdfcb; border-radius:16px; overflow:hidden; background:var(--paper); }
        .kc-promise li { padding:.9rem 1rem; display:flex; flex-direction:column; gap:.15rem; border-left:1px solid #f1e4d4; }
        .kc-promise li:first-child { border-left:0; }
        .kc-promise b { font-size:.85rem; color:var(--brick); text-transform:uppercase; letter-spacing:.06em; } .kc-promise span { font-size:.8rem; color:var(--muted); }

        .kc-side { position:sticky; top:140px; }
        .kc-receipt { position:relative; background:var(--paper); border:1px solid #efdfcb; border-radius:20px 20px 6px 6px; padding:1.3rem 1.3rem 1.6rem; box-shadow:0 24px 50px -30px rgba(61,31,10,.45); }
        .kc-zig { position:absolute; left:0; right:0; bottom:-10px; height:12px; background:linear-gradient(-45deg,transparent 6px,var(--paper) 0) 0 0/12px 12px repeat-x, linear-gradient(45deg,transparent 6px,var(--paper) 0) 0 0/12px 12px repeat-x; filter:drop-shadow(0 2px 0 #efdfcb); }
        .kc-rhead { display:flex; justify-content:space-between; align-items:center; font-family:'Oswald','Bebas Neue',system-ui,sans-serif; text-transform:uppercase; font-size:1.35rem; color:#3b1408; letter-spacing:.02em; margin-bottom:.9rem; }
        .kc-spin { width:16px; height:16px; border-radius:50%; border:2px solid #e6d3bf; border-top-color:var(--brick); animation:kcSpin .7s linear infinite; }
        @keyframes kcSpin { to { transform:rotate(360deg); } }
        .kc-code { display:flex; border:1.5px solid #e2cdb3; border-radius:12px; overflow:hidden; background:#fff; transition:border-color .2s; }
        .kc-code:focus-within { border-color:var(--brick); }
        .kc-code input { flex:1; min-width:0; border:0; padding:.75rem .9rem; font-size:.92rem; font-weight:700; letter-spacing:.08em; outline:none; background:transparent; color:var(--ink); }
        .kc-code button { border:0; background:var(--brick); color:#fff; font-weight:800; padding:0 1.2rem; cursor:pointer; }
        .kc-code button:disabled { background:#d9c6b4; cursor:not-allowed; }
        .kc-applied { display:flex; justify-content:space-between; align-items:center; gap:.6rem; border:1.5px dashed #2f7a52; background:#eef6ef; border-radius:12px; padding:.65rem .9rem; }
        .kc-applied b { display:block; color:var(--green); letter-spacing:.08em; } .kc-applied span { font-size:.8rem; color:var(--green); }
        .kc-applied button { border:0; background:none; color:#b3261e; font-weight:800; cursor:pointer; }
        .kc-err { margin-top:.5rem; color:#b3261e; font-size:.83rem; }
        .kc-offers { display:flex; flex-direction:column; gap:.45rem; margin-top:.75rem; }
        .kc-offer { display:grid; grid-template-columns:auto 1fr auto; align-items:center; gap:.7rem; text-align:left; border:1px solid #eedcc6; background:#fff; border-radius:12px; padding:.55rem .7rem; cursor:pointer; transition:border-color .2s, transform .15s; font-family:inherit; }
        .kc-offer:hover:not(:disabled) { border-color:var(--gold); transform:translateY(-1px); }
        .kc-offer.locked { cursor:default; opacity:.7; }
        .kc-ocode { font-weight:900; font-size:.72rem; letter-spacing:.08em; color:var(--brick); background:var(--cream); border:1.5px dashed var(--gold); border-radius:7px; padding:.2rem .45rem; }
        .kc-otext { font-size:.8rem; color:var(--ink); line-height:1.3; overflow:hidden; text-overflow:ellipsis; display:-webkit-box; -webkit-line-clamp:2; -webkit-box-orient:vertical; }
        .kc-oact { font-size:.78rem; font-weight:900; color:var(--brick); } .kc-offer.locked .kc-oact { color:#a8968a; }
        .kc-all { border:0; background:none; color:var(--brick); font-weight:800; font-size:.82rem; cursor:pointer; text-align:left; padding:.2rem 0; }
        .kc-hint { font-size:.78rem; color:var(--muted); margin-top:.6rem; }
        .kc-rows { margin-top:1.1rem; padding-top:1rem; border-top:1.5px dashed #e6d3bf; }
        .ajc-row { display:flex; justify-content:space-between; gap:1rem; padding:.3rem 0; font-size:.93rem; color:#5d4537; }
        .ajc-row span:last-child { color:var(--ink); font-weight:700; }
        .kc-free-tag { font-style:normal; color:var(--green); font-weight:900; letter-spacing:.06em; }
        .kc-total { display:flex; justify-content:space-between; align-items:baseline; margin-top:.8rem; padding-top:.9rem; border-top:1.5px dashed #e6d3bf; }
        .kc-total span { font-family:'Oswald','Bebas Neue',system-ui,sans-serif; text-transform:uppercase; font-size:1.1rem; color:#3b1408; letter-spacing:.03em; }
        .kc-total b { font-size:1.7rem; color:#1c0d05; }
        .kc-saved { margin-top:.6rem; font-size:.85rem; color:var(--green); background:#eef6ef; border-radius:10px; padding:.5rem .75rem; text-align:center; }
        .kc-cta { display:inline-flex; align-items:center; justify-content:center; gap:.6rem; background:var(--brick); color:#fff; border:0; border-radius:14px; padding:1rem 1.5rem; font-weight:800; font-size:1rem; letter-spacing:.02em; cursor:pointer; text-decoration:none; transition:transform .15s, box-shadow .15s, background .2s; box-shadow:0 12px 24px -12px rgba(139,42,28,.9); }
        .kc-cta:hover:not(:disabled) { background:#6f1f14; transform:translateY(-1px); }
        .kc-cta:disabled { background:#cdb8a6; box-shadow:none; cursor:not-allowed; }
        .kc-go { width:100%; margin-top:1rem; justify-content:space-between; }
        .kc-go span { font-size:1.2rem; transition:transform .2s; } .kc-go:hover span { transform:translateX(4px); }
        .kc-pay { display:flex; justify-content:center; gap:.4rem; flex-wrap:wrap; margin-top:.8rem; }
        .kc-pay span { font-size:.7rem; font-weight:800; letter-spacing:.06em; text-transform:uppercase; color:#8a6a5a; border:1px solid #eadac7; border-radius:6px; padding:.2rem .5rem; background:#fff; }

        .kc-empty { display:grid; grid-template-columns:minmax(0,320px) 1fr; gap:2rem; align-items:center; background:var(--paper); border:1px solid #efdfcb; border-radius:24px; padding:1.5rem; }
        .kc-empty img { width:100%; border-radius:18px; }
        .kc-empty h2 { font-family:'Oswald','Bebas Neue',system-ui,sans-serif; text-transform:uppercase; font-size:2rem; margin:0 0 .4rem; color:#3b1408; }
        .kc-empty p { color:var(--muted); margin:0 0 1.2rem; }
        .kc-mbar { display:none; }

        @media (max-width:980px) {
          .kc-grid { grid-template-columns:1fr; }
          .kc-side { position:static; }
          .kc { padding-bottom:86px; }
          .kc-mbar { display:flex; position:fixed; left:0; right:0; bottom:0; z-index:60; background:#fff; border-top:1px solid #eadac7; box-shadow:0 -10px 26px rgba(0,0,0,.08); padding:.7rem 1rem calc(.7rem + env(safe-area-inset-bottom)); align-items:center; justify-content:space-between; gap:1rem; }
          .kc-mbar small { display:block; font-size:.72rem; color:var(--muted); } .kc-mbar b { font-size:1.25rem; }
          .kc-mbar .kc-cta { padding:.8rem 1.4rem; }
        }
        @media (max-width:600px) {
          .kc-steps { display:none; }
          .kc-line { grid-template-columns:78px 1fr; gap:.8rem; padding:.95rem; }
          .kc-pic { width:78px; height:78px; }
          .kc-amt { grid-column:2; flex-direction:row; align-items:baseline; gap:.5rem; text-align:left; padding:0; }
          .kc-mid h3 { font-size:1.05rem; }
          .kc-promise { grid-template-columns:1fr; } .kc-promise li { border-left:0; border-top:1px solid #f1e4d4; } .kc-promise li:first-child { border-top:0; }
          .kc-empty { grid-template-columns:1fr; text-align:center; }
          .kc-empty img { max-width:260px; margin:0 auto; }
        }
      `}</style>
    </ShopShell>
  );
}

function Row({ l, r, green }) {
  return <div className="ajc-row" style={green ? { color: GREEN, fontWeight: 800 } : undefined}><span>{l}</span><span>{r}</span></div>;
}
