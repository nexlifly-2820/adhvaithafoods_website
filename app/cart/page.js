'use client';

import { useEffect, useState, useCallback } from 'react';
import Link from 'next/link';
import { createPortal } from 'react-dom';
import { Flag, Lock } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { colorFor } from '@/components/shop/productColors';
import ShopShell from '@/components/shop/ShopShell';
import CartSuggest from '@/components/shop/CartSuggest';
import { CartBoost } from '@/components/shop/BudgetCards';
import { cutoutFor } from '@/components/shop/shopKit';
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

  const [cpOpen, setCpOpen] = useState(false);
  useEffect(() => {
    if (!cpOpen) return;
    const k = (e) => e.key === 'Escape' && setCpOpen(false);
    document.addEventListener('keydown', k);
    const prev = document.body.style.overflow; document.body.style.overflow = 'hidden';
    return () => { document.removeEventListener('keydown', k); document.body.style.overflow = prev; };
  }, [cpOpen]);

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
                      <img src={cutoutFor(x.name) || imgSrc(x.image)} alt="" onError={(e) => { e.currentTarget.src = '/images/products/mango-pickle-real.jpg'; }} />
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
              <CartBoost />
              <CartSuggest />
              <Link href="/products#shop" className="kc-more">+ Add more from Amma’s kitchen</Link>
            </section>

            <aside className="kc-side">
              <div className="kc-panel">
                {free > 0 && (
                  <div className="kc-free">
                    <div className="kc-free-t">
                      {toFree > 0 ? <>Add <b>{rupees(toFree)}</b> for <b>free delivery</b></> : <><b>Free delivery</b> unlocked</>}
                    </div>
                    <div className={`kc-road${toFree > 0 ? '' : ' done'}`}>
                      <div className="kc-road-fill" style={{ width: `${pct}%` }} />
                      <div className="kc-van" style={{ left: `${pct}%` }} aria-hidden="true">
                        <svg viewBox="0 0 64 40" width="54" height="34">
                          <rect x="2" y="8" width="36" height="20" rx="3" fill="#F5C451" />
                          <rect x="6" y="12" width="28" height="4" rx="2" fill="#7A1426" opacity=".35" />
                          <path d="M38 14h12l8 8v6H38z" fill="#fff8ec" />
                          <path d="M42 17h7l5 5h-12z" fill="#7cc3e8" />
                          <rect x="0" y="26" width="60" height="4" rx="2" fill="#3b1408" opacity=".25" />
                          <g className="kc-wheel"><circle cx="14" cy="31" r="5.5" fill="#1c0d05" /><circle cx="14" cy="31" r="2" fill="#ddd" /><path d="M14 26.5v9M9.5 31h9" stroke="#888" strokeWidth="1" /></g>
                          <g className="kc-wheel"><circle cx="48" cy="31" r="5.5" fill="#1c0d05" /><circle cx="48" cy="31" r="2" fill="#ddd" /><path d="M48 26.5v9M43.5 31h9" stroke="#888" strokeWidth="1" /></g>
                          <g className="kc-puff"><circle cx="-2" cy="24" r="2.5" fill="#fff" opacity=".5" /><circle cx="-7" cy="21" r="1.8" fill="#fff" opacity=".35" /></g>
                        </svg>
                      </div>
                      <span className="kc-flag" aria-hidden="true"><Flag size={20} /></span>
                    </div>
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
                <div className="kc-secure"><Lock size={12} aria-hidden="true" style={{ verticalAlign: '-1px', marginRight: 4 }} />Secure payment · UPI · Cards{catalog?.codEnabled !== false ? ' · COD' : ''}</div>
              </div>

              <button type="button" className="kc-cpn" onClick={() => setCpOpen(true)}>
                <span className="kc-cpn-ic"><Badge /></span>
                <span className="kc-cpn-tx">
                  {applied ? <><b>{applied} applied</b><small className="ok">{bill?.discount > 0 ? `You saved ${rupees(bill.discount)}` : 'Coupon applied'} · Change</small></>
                    : <><b>Coupons and offers</b><small>{okOffers.length ? `${okOffers.length} coupon${okOffers.length > 1 ? 's' : ''} available` : offers.length ? 'See offers' : 'Have a coupon code?'} ›</small></>}
                </span>
                <span className="kc-cpn-go" aria-hidden>›</span>
              </button>
              {err && !cpOpen && <div className="kc-err">{err}</div>}
            </aside>
          </div>
        )}

        {cpOpen && typeof document !== 'undefined' && createPortal(
          <div className="cp-back" onClick={() => setCpOpen(false)} role="dialog" aria-modal="true" aria-label="Coupons and offers">
            <div className="cp" onClick={(e) => e.stopPropagation()}>
              <button className="cp-x" onClick={() => setCpOpen(false)} aria-label="Close">✕</button>
              <div className="cp-top">
                <div><h3>Save more</h3><p>with coupons and offers</p></div>
                <svg viewBox="0 0 120 90" className="cp-art" aria-hidden="true">
                  <g transform="rotate(-14 60 45)"><rect x="30" y="14" width="56" height="62" rx="6" fill="#3b1408" /><rect x="36" y="20" width="44" height="50" rx="4" fill="none" stroke="#F5C451" strokeWidth="2" strokeDasharray="4 3" /><circle cx="58" cy="40" r="10" fill="#F5C451" /><text x="58" y="44.5" textAnchor="middle" fontSize="12" fontWeight="900" fill="#3b1408">%</text><rect x="44" y="56" width="28" height="4" rx="2" fill="#F5C451" /></g>
                  <g><rect x="84" y="50" width="22" height="20" rx="3" fill="#8b2a1c" /><rect x="93" y="50" width="4" height="20" fill="#F5C451" /><rect x="82" y="46" width="26" height="6" rx="2" fill="#a83a2a" /></g>
                  <g><circle cx="20" cy="58" r="9" fill="#F5C451" stroke="#3b1408" strokeWidth="2" /><circle cx="100" cy="22" r="7" fill="#F5C451" stroke="#3b1408" strokeWidth="2" /><circle cx="18" cy="24" r="5" fill="#F5C451" stroke="#3b1408" strokeWidth="2" /></g>
                </svg>
              </div>
              <form className="cp-code" onSubmit={(e) => { e.preventDefault(); if (code.trim()) apply(code); }}>
                <input placeholder="Enter coupon code" value={code} onChange={(e) => setCode(e.target.value.toUpperCase())} aria-label="Coupon code" autoFocus />
                <button disabled={!code.trim()}>Apply</button>
              </form>
              {err && <div className="kc-err" style={{ padding: '0 1.4rem' }}>{err}</div>}
              <div className="cp-list">
                {applied && (
                  <div className="cp-applied"><span><Badge small /> <b>{applied}</b> applied{bill?.discount > 0 ? ` · ${rupees(bill.discount)} off` : ''}</span><button onClick={() => apply('')}>Remove</button></div>
                )}
                {offers.length > 0 && <h4>Coupons</h4>}
                {[...okOffers, ...lockedOffers].map((o) => (
                  <div key={o.code} className={`cp-t ${o.ok ? '' : 'locked'} ${applied === o.code ? 'on' : ''}`}>
                    <div className="cp-t-top">
                      <Badge />
                      <b>{o.code}</b>
                      {applied === o.code ? <span className="cp-done">Applied ✓</span>
                        : <button type="button" disabled={!o.ok} onClick={() => { apply(o.code); setCpOpen(false); }}>{o.ok ? 'Apply' : 'Locked'}</button>}
                    </div>
                    <div className="cp-t-bot">
                      <span>{o.ok ? (o.title || o.sub) : (o.reason || o.sub)}</span>
                      <em>{o.code}</em>
                    </div>
                  </div>
                ))}
                {!offers.length && <p className="kc-hint">No offers right now — check back soon.</p>}
                {!token && <p className="kc-hint">First-order coupons unlock after you log in at checkout.</p>}
              </div>
            </div>
          </div>,
          document.body,
        )}

        {cart.length > 0 && bill && (
          <div className="kc-mbar">
            <div><small>Total</small><b>{rupees(bill.total)}</b></div>
            <button className="kc-go" disabled={stockProblem} onClick={() => router.push('/checkout')}>{stockProblem ? 'Remove unavailable' : 'Checkout'} <span>›</span></button>
          </div>
        )}
      </div>

      <style>{`
        .kc{font-family:${sans};color:#1c0d05;padding-top:.4rem}
        .kc-head{display:flex;align-items:center;gap:.8rem;flex-wrap:wrap;margin-bottom:1.3rem}
        .kc-head h1{margin:0;font-family:'Playfair Display',system-ui,sans-serif;text-transform:uppercase;font-size:clamp(1.7rem,3.2vw,2.5rem);line-height:.9;letter-spacing:-.03em;color:#1c0d05}
        .kc-count{background:#1c0d05;color:#fff;font-weight:800;font-size:.75rem;padding:.3rem .65rem;border-radius:999px}
        .kc-steps{margin:0 0 0 auto;display:flex;gap:.4rem;list-style:none;padding:0;font-size:.76rem;font-weight:700;color:#a48b7c}
        .kc-steps li{display:flex;align-items:center;gap:.45rem}
        .kc-steps li+li::before{content:'';width:26px;height:2px;background:#e3d2bf;margin-right:.2rem}
        .kc-steps i{font-style:normal;width:24px;height:24px;border-radius:50%;display:grid;place-items:center;border:2px solid #e3d2bf;font-size:.74rem}
        .kc-steps li.on{color:#1c0d05}.kc-steps li.on i{background:#1c0d05;border-color:#1c0d05;color:#fff}
        .kc-notice{background:#fff3d6;border-left:4px solid #D9A441;border-radius:10px;padding:.75rem 1rem;margin-bottom:1rem}
        .kc-grid{display:grid;grid-template-columns:minmax(0,1.7fr) minmax(300px,.9fr);gap:clamp(1.2rem,3vw,2.4rem);align-items:start}

        .kc-items{display:flex;flex-direction:column;gap:14px}
        .kc-line{display:grid;grid-template-columns:110px 1fr;background:#fff;border-radius:18px;overflow:hidden;box-shadow:0 1px 0 rgba(28,13,5,.06),0 18px 40px -30px rgba(28,13,5,.45);transition:transform .2s,box-shadow .2s}
        .kc-line:hover{transform:translateY(-2px);box-shadow:0 1px 0 rgba(28,13,5,.06),0 24px 46px -28px rgba(28,13,5,.5)}
        .kc-line.out{outline:2px solid #e8b4ad}
        .kc-pic{display:grid;place-items:center;min-height:110px}
        .kc-pic img{width:80%;height:80%;max-height:92px;object-fit:contain;filter:drop-shadow(0 14px 14px rgba(0,0,0,.35));transition:transform .35s}
        .kc-line:hover .kc-pic img{transform:scale(1.06) rotate(-3deg)}
        .kc-body{padding:.8rem 1rem;display:flex;flex-direction:column;gap:.4rem;min-width:0}
        .kc-top{display:flex;justify-content:space-between;align-items:flex-start;gap:1rem}
        .kc-top h3{margin:0;font-family:'Playfair Display',system-ui,sans-serif;text-transform:uppercase;font-size:clamp(.95rem,1.3vw,1.12rem);line-height:1.05;letter-spacing:-.01em}
        .kc-x{flex:0 0 auto;width:26px;height:26px;border-radius:50%;border:0;background:#f4ece3;color:#7a6457;cursor:pointer;font-size:.8rem;transition:background .2s,color .2s}
        .kc-x:hover{background:#1c0d05;color:#fff}
        .kc-tags{display:flex;flex-wrap:wrap;gap:.4rem}
        .kc-tags span{font-size:.7rem;font-weight:800;padding:.2rem .5rem;border-radius:999px;background:#f4ece3;color:#3b1408}
        .kc-tags .save{background:#e7f3e8;color:#1f6b35}.kc-tags .combo{background:#fff3d6}
        .kc-oos{color:#b3261e;font-size:.8rem;font-weight:700}
        .kc-bottom{display:flex;justify-content:space-between;align-items:center;margin-top:auto;gap:1rem}
        .kc-qty{display:inline-flex;align-items:center;background:#1c0d05;border-radius:999px;padding:3px}
        .kc-qty button{width:28px;height:28px;border-radius:50%;border:0;background:transparent;color:#fff;font-size:1.15rem;font-weight:800;cursor:pointer;transition:background .15s}
        .kc-qty button:hover:not(:disabled){background:rgba(255,255,255,.15)}.kc-qty button:disabled{opacity:.3}
        .kc-qty span{min-width:24px;font-size:.9rem;text-align:center;color:#fff;font-weight:800}
        .kc-amt{display:flex;align-items:baseline;gap:.55rem}.kc-amt s{color:#a8968a;font-size:.8rem}.kc-amt b{font-family:'Playfair Display',system-ui,sans-serif;font-size:1.08rem;letter-spacing:-.02em}
        .kc-more{display:block;text-align:center;border:2px dashed #d8c4ac;border-radius:16px;padding:.7rem;font-size:.9rem;color:#3b1408;font-weight:800;text-decoration:none;transition:background .2s,border-color .2s}
        .kc-more:hover{background:#fff;border-color:#1c0d05}

        .kc-side{position:sticky;top:140px;display:flex;flex-direction:column;gap:14px}
        .kc-panel{position:relative;overflow:hidden;background:radial-gradient(130% 100% at 100% 0%,#9b2335 0%,#6d1424 45%,#45091a 100%);color:#fff;border-radius:22px;padding:1.1rem;box-shadow:0 30px 60px -30px rgba(109,20,36,.85)}
        .kc-panel::before{content:'';position:absolute;right:-60px;top:-60px;width:200px;height:200px;border-radius:50%;background:radial-gradient(circle,rgba(245,196,81,.22),transparent 70%);pointer-events:none}
        .kc-panel::after{content:'';position:absolute;inset:0;background:repeating-linear-gradient(135deg,rgba(255,255,255,.025) 0 2px,transparent 2px 14px);pointer-events:none}
        .kc-panel > *{position:relative;z-index:1}
        .kc-free{background:rgba(0,0,0,.18);border:1px solid rgba(255,255,255,.08);border-radius:14px;padding:.7rem .85rem 1rem;margin-bottom:.8rem}
        .kc-free-t{font-size:.82rem;margin-bottom:.6rem;color:rgba(255,255,255,.85)}.kc-free-t b{color:#F5C451}
        .kc-road{position:relative;height:8px;margin:1.9rem 24px 0 6px;border-radius:99px;background:repeating-linear-gradient(90deg,rgba(255,255,255,.28) 0 10px,transparent 10px 18px);background-size:18px 2px;background-repeat:repeat-x;background-position:0 50%}
        .kc-road::before{content:'';position:absolute;inset:0;border-radius:99px;background:rgba(255,255,255,.12)}
        .kc-road-fill{position:absolute;left:0;top:0;bottom:0;border-radius:99px;background:linear-gradient(90deg,#F5A623,#F5C451);box-shadow:0 0 14px rgba(245,196,81,.55);transition:width .8s cubic-bezier(.2,.8,.2,1)}
        .kc-van{position:absolute;bottom:4px;transform:translateX(-50%);transition:left .8s cubic-bezier(.2,.8,.2,1);animation:kcBob .5s ease-in-out infinite alternate;filter:drop-shadow(0 4px 4px rgba(0,0,0,.3))}
        .kc-van svg{overflow:visible}
        .kc-wheel{transform-box:fill-box;transform-origin:center;animation:kcSpinW .5s linear infinite}
        .kc-puff{animation:kcPuff 1s ease-out infinite}
        .kc-road.done .kc-van{animation:kcBob 1.2s ease-in-out infinite alternate}.kc-road.done .kc-wheel,.kc-road.done .kc-puff{animation:none;opacity:1}
        .kc-flag{position:absolute;right:-26px;top:50%;transform:translateY(-70%);font-size:1.3rem;display:flex;color:#fff}
        @keyframes kcBob{from{transform:translateX(-50%) translateY(0)}to{transform:translateX(-50%) translateY(-2px)}}
        @keyframes kcSpinW{to{transform:rotate(360deg)}}
        @keyframes kcPuff{0%{transform:translateX(0);opacity:.6}100%{transform:translateX(-10px);opacity:0}}
        @media (prefers-reduced-motion:reduce){.kc-van,.kc-wheel,.kc-puff{animation:none}}
        .kc-rows .ajc-row{display:flex;justify-content:space-between;padding:.25rem 0;font-size:.86rem;color:rgba(255,255,255,.7)}
        .kc-rows .ajc-row span:last-child{color:#fff;font-weight:700}
        .kc-rows .ajc-row[style], .kc-rows .ajc-row[style] span{color:#7fd99a !important}
        .kc-freetag{font-style:normal;color:#7fd99a;font-weight:900;letter-spacing:.06em}
        .kc-total{display:flex;justify-content:space-between;align-items:baseline;margin-top:.6rem;padding-top:.75rem;border-top:1.5px dashed rgba(255,255,255,.25)}
        .kc-total span{font-size:.8rem;color:rgba(255,255,255,.75);font-weight:700;text-transform:uppercase;letter-spacing:.1em}
        .kc-total b{font-family:'Playfair Display',system-ui,sans-serif;font-size:1.65rem;letter-spacing:-.03em}
        .kc-saved{margin-top:.5rem;display:inline-block;background:rgba(127,217,154,.14);color:#9be8b2;font-size:.76rem;font-weight:700;padding:.35rem .7rem;border-radius:999px}
        .kc-go{display:inline-flex;align-items:center;justify-content:center;gap:.7rem;background:#F5C451;color:#1c0d05;border:0;border-radius:16px;padding:1rem 1.5rem;font-weight:900;font-size:1.05rem;cursor:pointer;text-decoration:none;transition:transform .15s,background .2s}
        .kc-go span{width:26px;height:26px;border-radius:8px;background:#1c0d05;color:#fff;display:grid;place-items:center;font-size:1.1rem;line-height:1}
        .kc-go:hover:not(:disabled){transform:translateY(-2px);background:#ffd36b}
        .kc-go:disabled{background:rgba(255,255,255,.2);color:rgba(255,255,255,.6);cursor:not-allowed}.kc-go:disabled span{display:none}
        .kc-go.full{width:100%;margin-top:.9rem;justify-content:space-between;height:50px;font-size:.95rem}
        .kc-secure{text-align:center;margin-top:.8rem;font-size:.76rem;color:rgba(255,255,255,.55)}
        .kc-coupons{background:#fff;border-radius:24px;padding:1.2rem;box-shadow:0 18px 40px -32px rgba(28,13,5,.45)}
        .kc-ch{display:flex;align-items:center;justify-content:space-between;font-family:'Playfair Display',system-ui,sans-serif;text-transform:uppercase;font-size:1.05rem;letter-spacing:-.01em;margin-bottom:.8rem}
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

        .kc-cpn{display:flex;align-items:center;gap:.8rem;width:100%;text-align:left;background:#fff;border:1px solid #e6dcd0;border-radius:16px;padding:.75rem 1rem;cursor:pointer;font-family:inherit;transition:border-color .2s,box-shadow .2s}
        .kc-cpn:hover{border-color:#1c0d05;box-shadow:0 14px 30px -24px rgba(28,13,5,.5)}
        .kc-cpn-ic{width:36px;height:36px;display:grid;place-items:center}
        .kc-cpn-tx{flex:1;display:flex;flex-direction:column;gap:2px;min-width:0}
        .kc-cpn-tx b{font-size:.92rem;color:#1c0d05}.kc-cpn-tx small{font-size:.78rem;color:#7a6c62}.kc-cpn-tx small.ok{color:#1f8a45;font-weight:700}
        .kc-cpn-go{font-size:1.5rem;color:#7a6c62;line-height:1}
        .cp-back{position:fixed;inset:0;z-index:9999;background:rgba(20,10,4,.5);display:flex;align-items:center;justify-content:center;padding:16px;animation:cpF .2s ease;font-family:${sans}}
        @keyframes cpF{from{opacity:0}to{opacity:1}}
        .cp{position:relative;width:min(560px,100%);max-height:88vh;overflow:auto;background:#fff;border-radius:24px;box-shadow:0 30px 80px rgba(0,0,0,.35);animation:cpU .25s cubic-bezier(.2,.8,.2,1)}
        @keyframes cpU{from{transform:translateY(24px);opacity:0}to{transform:none;opacity:1}}
        .cp-x{position:absolute;top:16px;right:16px;z-index:2;width:40px;height:40px;border:0;background:#fff;transform:rotate(45deg);border-radius:6px;cursor:pointer;font-size:0;box-shadow:0 2px 8px rgba(0,0,0,.12)}
        .cp-x::after{content:'✕';display:block;transform:rotate(-45deg);font-size:18px;color:#1c0d05}
        .cp-top{display:flex;justify-content:space-between;align-items:flex-end;gap:1rem;background:linear-gradient(180deg,#F3E7D6,#EADBC5);padding:2.2rem 1.4rem 3.4rem}
        .cp-top h3{margin:0;font-size:1.65rem;font-weight:800;color:#1c0d05}
        .cp-top p{margin:.3rem 0 0;font-size:1.05rem;color:#6b5b50}
        .cp-art{width:130px;height:98px;flex:0 0 auto}
        .cp-code{display:flex;margin:-2.1rem 1.4rem 0;position:relative;background:#fff;border:1px solid #e6dcd0;border-radius:16px;box-shadow:0 10px 24px -16px rgba(0,0,0,.25);overflow:hidden}
        .cp-code input{flex:1;min-width:0;border:0;padding:1.05rem 1.2rem;font-size:1rem;outline:none;letter-spacing:.04em;color:#1c0d05;font-family:inherit}
        .cp-code input::placeholder{color:#9b8e85;letter-spacing:0}
        .cp-code button{border:0;background:none;color:#8b2a1c;font-weight:800;padding:0 1.2rem;cursor:pointer;font-size:1rem}
        .cp-code button:disabled{color:#b5aaa2;cursor:default}
        .cp-list{padding:1.4rem 1.4rem 1.6rem}
        .cp-list h4{margin:.2rem 0 1rem;font-size:1.1rem;font-weight:600;color:#4a3f38}
        .cp-applied{display:flex;justify-content:space-between;align-items:center;background:#e9f6ee;border-radius:14px;padding:.75rem 1rem;margin-bottom:1rem;color:#1f6b35;font-size:.92rem}
        .cp-applied button{border:0;background:none;color:#b3261e;font-weight:800;cursor:pointer}
        .cp-t{border:1px solid #ddd3c9;border-radius:18px;overflow:hidden;margin-bottom:.9rem;transition:border-color .2s,box-shadow .2s}
        .cp-t:hover:not(.locked){border-color:#1c0d05;box-shadow:0 12px 26px -20px rgba(0,0,0,.4)}
        .cp-t.on{border-color:#1f8a45}
        .cp-t.locked{opacity:.6}
        .cp-t-top{position:relative;display:flex;align-items:center;gap:1rem;padding:1.2rem 1.3rem}
        .cp-t-top b{flex:1;font-size:1.08rem;font-weight:600;letter-spacing:.02em;color:#1c0d05}
        .cp-t-top button{border:0;background:none;font-weight:700;font-size:1rem;color:#1c0d05;cursor:pointer}
        .cp-t-top button:disabled{color:#a3968d;cursor:default}
        .cp-done{color:#1f8a45;font-weight:800}
        .cp-t-bot{position:relative;display:flex;justify-content:space-between;align-items:center;gap:1rem;background:#f4f4f2;padding:1rem 1.3rem 1.1rem;font-size:.95rem;color:#5c524c;line-height:1.45}
        .cp-t-bot::before{content:'';position:absolute;left:12px;right:12px;top:-6px;height:12px;background:radial-gradient(circle at 6px 6px,#fff 4px,transparent 4.5px) 0 0/14px 12px repeat-x}
        .cp-t-bot em{font-style:normal;flex:0 0 auto;background:#fff;border-radius:6px;padding:.3rem .7rem;font-weight:800;font-size:.8rem;letter-spacing:.12em;color:#3a322d}
        .cp-t-top::before,.cp-t-top::after{content:'';position:absolute;bottom:-11px;width:22px;height:22px;border-radius:50%;background:#fff;border:1px solid #ddd3c9;z-index:1}
        .cp-t-top::before{left:-12px}.cp-t-top::after{right:-12px}
        @media (max-width:520px){.cp-back{align-items:flex-end;padding:0}.cp{border-radius:24px 24px 0 0;max-height:92vh}.cp-art{width:96px}}
        .kc-hint{font-size:.78rem;color:#8a6a5a;margin-top:.6rem}
        .kc-empty{display:grid;grid-template-columns:minmax(0,320px) 1fr;gap:2rem;align-items:center;background:#fff;border-radius:28px;padding:1.5rem}
        .kc-empty img{width:100%;border-radius:20px}
        .kc-empty h2{font-family:'Playfair Display',system-ui,sans-serif;text-transform:uppercase;font-size:clamp(1.8rem,3vw,2.6rem);letter-spacing:-.03em;margin:0 0 .5rem}
        .kc-empty p{color:#7a6457;margin:0 0 1.3rem}
        .kc-mbar{display:none}
        @media (max-width:980px){
          .kc-grid{grid-template-columns:minmax(0,1fr)}.kc-grid>*{min-width:0}.kc-side{position:static}
          .kc-steps{display:none}
          .kc{padding-bottom:90px}
          .kc-mbar{display:flex;position:fixed;left:0;right:0;bottom:0;z-index:60;background:linear-gradient(90deg,#6d1424,#45091a);color:#fff;padding:.75rem 1rem calc(.75rem + env(safe-area-inset-bottom));align-items:center;justify-content:space-between;gap:1rem}
          .kc-mbar small{display:block;font-size:.72rem;color:rgba(255,255,255,.6)}.kc-mbar b{font-family:'Playfair Display',system-ui,sans-serif;font-size:1.4rem}
        }
        @media (max-width:600px){
          .kc-line{grid-template-columns:104px minmax(0,1fr)}.kc-pic{min-height:120px}
          .kc-body{padding:.85rem}
          .kc-amt b{font-size:1.1rem}
          .kc-empty{grid-template-columns:1fr;text-align:center}.kc-empty img{max-width:260px;margin:0 auto}
        }
      `}</style>
    </ShopShell>
  );
}

function Badge({ small }) {
  const d = Array.from({ length: 16 }).map((_, k) => { const a = (k / 16) * Math.PI * 2; const r = k % 2 ? 9.2 : 11.5; return `${k ? 'L' : 'M'}${(12 + r * Math.cos(a)).toFixed(2)} ${(12 + r * Math.sin(a)).toFixed(2)}`; }).join(' ') + 'Z';
  return (
    <svg viewBox="0 0 24 24" width={small ? 18 : 30} height={small ? 18 : 30} aria-hidden="true" style={{ flex: '0 0 auto', verticalAlign: 'middle' }}>
      <defs><linearGradient id="kcg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#2fae5e" /><stop offset="1" stopColor="#127a3c" /></linearGradient></defs>
      <path d={d} fill="url(#kcg)" />
      <circle cx="9.3" cy="9.3" r="1.5" fill="#fff" /><circle cx="14.7" cy="14.7" r="1.5" fill="#fff" /><path d="M15 9l-6 6" stroke="#fff" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  );
}

function Row({ l, r, green }) {
  return <div className="ajc-row" style={green ? { color: GREEN, fontWeight: 800 } : undefined}><span>{l}</span><span>{r}</span></div>;
}
