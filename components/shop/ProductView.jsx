'use client';
// The interactive part of a product page: photos, sizes, price, add to cart / buy now, delivery check,
// pairings and similar products. Same sizes & prices as the app (Admin → Products).
import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Heart, Minus, Plus, ShieldCheck, Truck, RotateCcw, PackageCheck, MapPin, ChevronRight, Leaf, Clock, Sun, Home, Star, BadgeCheck, Bell } from 'lucide-react';
import ShopShell from './ShopShell';
import { useShop, loadCatalog, findShopProduct, addToCart, setQty, lineKey, rupees, toggleWish, inWish, api } from './shopStore';
import { useWebProducts, useBundles, useShopSettings, slugify, productHref, photoFor, checkPincode, fmtDate, FALLBACK_IMG } from './shopKit';

const font = '"Inter", system-ui, sans-serif';
const PIN_KEY = 'aj_web_pin';

export default function ProductView({ slug }) {
  const router = useRouter();
  const { catalog, cart, wish, hydrated } = useShop();
  const list = useWebProducts();
  const { data: bundles } = useBundles();
  const settings = useShopSettings();
  const [reviews, setReviews] = useState(null);
  const [pick, setPick] = useState('');
  const [qty, setQ] = useState(1);
  const [img, setImg] = useState(0);
  const [added, setAdded] = useState(false);

  useEffect(() => { loadCatalog(); }, []);

  const product = useMemo(() => (list || []).find((p) => slugify(p.name) === slug) || null, [list, slug]);
  const shop = useMemo(() => {
    if (!product) return null;
    if (product.shared && Array.isArray(product.variants)) return { name: product.name, category: product.shopCategory || '', variants: product.variants };
    return findShopProduct(catalog, product.name);
  }, [product, catalog]);

  // the full admin product (ingredients, shelf life, storage …) — same as the app shows
  const info = useMemo(() => (product ? findShopProduct(catalog, product.name) : null), [catalog, product]);
  useEffect(() => {
    if (!product) return;
    let on = true;
    api(`shop/reviews?product=${encodeURIComponent(product.name)}`).then(({ ok, data }) => on && setReviews(ok ? data : { count: 0, average: 0, dist: [0, 0, 0, 0, 0], items: [] }));
    return () => { on = false; };
  }, [product]);
  const variants = (shop?.variants || []).filter((v) => v.price > 0);
  const v = variants.find((x) => x.label === pick) || variants.find((x) => x.inStock) || variants[0];
  const photos = useMemo(() => {
    const arr = [...new Set([...(product?.images || []), product?.img].filter(Boolean))];
    return arr.length ? arr : [FALLBACK_IMG];
  }, [product]);

  const shopOff = catalog?.shopEnabled === false;
  const absImg = (src) => (src && src.startsWith('/') && typeof window !== 'undefined' ? window.location.origin + src : src || '');
  const item = v && product ? { name: shop?.name || product.name, weight: v.label, price: v.price, category: shop?.category || '', image: absImg(product.img) } : null;
  const inCart = item ? cart.find((x) => lineKey(x) === lineKey(item)) : null;
  const off = v && v.mrp > v.price ? Math.round((1 - v.price / v.mrp) * 100) : 0;
  const loved = hydrated && product ? inWish(wish, product.name) : false;

  const pairs = useMemo(() => {
    const n = slugify(product?.name);
    return (bundles?.pairing?.couples || []).filter((c) => slugify(c.a.name) === n || slugify(c.b.name) === n || n.includes(slugify(c.a.name)) || n.includes(slugify(c.b.name))).slice(0, 3);
  }, [bundles, product]);
  const similar = useMemo(() => (list || []).filter((p) => p !== product && p.category === product?.category).slice(0, 4), [list, product]);

  const add = (go) => {
    if (!item) return;
    if (inCart) setQty(lineKey(item), inCart.qty + qty);
    else addToCart(item, qty);
    if (go) { router.push('/checkout'); return; }
    setAdded(true);
    setTimeout(() => setAdded(false), 2200);
  };

  if (list === null) return <ShopShell><Skeleton /></ShopShell>;
  if (!product) {
    return (
      <ShopShell max={720}>
        <div style={{ textAlign: 'center', padding: '3rem 1rem' }}>
          <div style={{ fontSize: 54 }}>🫙</div>
          <h1 style={{ fontFamily: 'Playfair Display, serif', fontWeight: 900, color: 'var(--rich-brown)', fontSize: '2rem', margin: '0.6rem 0' }}>We couldn’t find this product</h1>
          <p style={{ fontFamily: font, color: 'var(--aged-wood)' }}>It may have been renamed or is no longer available.</p>
          <Link href="/products#shop" className="pv-btn pv-primary" style={{ display: 'inline-flex', marginTop: '1.4rem' }}>Browse all products</Link>
        </div>
        <style>{css}</style>
      </ShopShell>
    );
  }

  return (
    <ShopShell max={1180}>
      <nav aria-label="Breadcrumb" className="pv-crumbs">
        <Link href="/">Home</Link><ChevronRight size={14} />
        <Link href="/products#shop">Products</Link><ChevronRight size={14} />
        {product.category && <><Link href={`/products?category=${encodeURIComponent(product.category)}#shop`}>{product.category}</Link><ChevronRight size={14} /></>}
        <span aria-current="page">{product.name}</span>
      </nav>

      <section className="pv-grid">
        {/* photos */}
        <div className="pv-gallery">
          <div className="pv-stage">
            <div className="pv-ring" aria-hidden />
            <img src={photos[img] || FALLBACK_IMG} alt={product.name} className="pv-hero" onError={(e) => { e.currentTarget.src = FALLBACK_IMG; }} />
            {product.badge && <span className="pv-badge">{product.badge}</span>}
            {off > 0 && <span className="pv-off">{off}% OFF</span>}
          </div>
          {photos.length > 1 && (
            <div className="pv-thumbs">
              {photos.map((p, i) => (
                <button key={p} type="button" onClick={() => setImg(i)} className={`pv-thumb${i === img ? ' on' : ''}`} aria-label={`Photo ${i + 1}`}>
                  <img src={p} alt="" onError={(e) => { e.currentTarget.src = FALLBACK_IMG; }} />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* details */}
        <div className="pv-info">
          {product.category && <div className="pv-eyebrow">{product.category}</div>}
          <h1 className="pv-title">{product.name}</h1>
          {reviews?.count > 0 && (
            <a href="#reviews" className="pv-rating">
              <span className="pv-stars" aria-hidden>{'★'.repeat(Math.round(reviews.average))}<i>{'★'.repeat(5 - Math.round(reviews.average))}</i></span>
              <b>{reviews.average.toFixed(1)}</b> · {reviews.count} review{reviews.count === 1 ? '' : 's'}
            </a>
          )}
          {Number(product.spice) > 0 && (
            <div className="pv-spice" title={`Spice level ${product.spice} of 5`}>
              <span>Spice</span>
              {[1, 2, 3, 4, 5].map((i) => <i key={i} className={i <= Number(product.spice) ? 'on' : ''}>🌶</i>)}
            </div>
          )}
          {product.desc && <p className="pv-desc">{product.desc}</p>}
          {info?.features?.length > 0 && (
            <ul className="pv-feats">{info.features.map((f) => <li key={f}><Leaf size={14} /> {f}</li>)}</ul>
          )}

          {shopOff ? (
            <div className="pv-note">Online orders are paused right now. Please check back soon.</div>
          ) : !v ? (
            <div className="pv-note">{catalog ? 'This product is not available to order online yet.' : 'Loading prices…'}</div>
          ) : (
            <>
              <div className="pv-price">
                <b>{rupees(v.price)}</b>
                {v.mrp > v.price && <s>{rupees(v.mrp)}</s>}
                {off > 0 && <em>Save {rupees(v.mrp - v.price)}</em>}
                <span className="pv-tax">Inclusive of all taxes</span>
              </div>

              {variants.length > 0 && (
                <div className="pv-block">
                  <div className="pv-label">Choose size</div>
                  <div className="pv-sizes" role="radiogroup" aria-label="Size">
                    {variants.map((x) => (
                      <button key={x.label} type="button" role="radio" aria-checked={x.label === v.label} disabled={!x.inStock}
                        onClick={() => setPick(x.label)} className={`pv-size${x.label === v.label ? ' on' : ''}`}>
                        <span>{x.label}</span>
                        <small>{x.inStock ? rupees(x.price) : 'Sold out'}</small>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {v.inStock ? (
                <div className="pv-buy">
                  <div className="pv-qty" aria-label="Quantity">
                    <button type="button" aria-label="Less" onClick={() => setQ(Math.max(1, qty - 1))}><Minus size={16} /></button>
                    <span>{qty}</span>
                    <button type="button" aria-label="More" onClick={() => setQ(Math.min(20, qty + 1))}><Plus size={16} /></button>
                  </div>
                  <button type="button" className="pv-btn pv-primary" onClick={() => add(false)}>{added ? '✓ Added to cart' : 'Add to cart'}</button>
                  <button type="button" className="pv-btn pv-dark" onClick={() => add(true)}>Buy now</button>
                  <button type="button" className={`pv-heart${loved ? ' on' : ''}`} aria-pressed={loved} aria-label={loved ? 'Remove from wishlist' : 'Add to wishlist'}
                    onClick={() => toggleWish({ name: product.name, image: absImg(product.img), price: v.price, category: product.category || '' })}>
                    <Heart size={20} fill={loved ? '#C2273A' : 'none'} color={loved ? '#C2273A' : 'currentColor'} />
                  </button>
                </div>
              ) : (
                <NotifyMe product={product.name} size={v.label} />
              )}
              {inCart && <p className="pv-incart">{inCart.qty} in your cart · <Link href="/cart">View cart →</Link></p>}

              <PinCheck />

              <ul className="pv-trust">
                <li><Truck size={18} />{catalog?.delivery?.free ? `Free delivery above ${rupees(catalog.delivery.free)}` : 'Delivered across India'}</li>
                <li><ShieldCheck size={18} />Secure payment · UPI, cards, net banking{catalog?.codEnabled !== false ? ' or COD' : ''}</li>
                <li><RotateCcw size={18} />Cancel any time before it ships</li>
                <li><PackageCheck size={18} />Damaged jar? Report within 48 hours</li>
              </ul>
              {settings?.fssai && <p className="pv-fssai"><BadgeCheck size={16} /> FSSAI Lic. No. {settings.fssai}</p>}
            </>
          )}
        </div>
      </section>

      {info && (info.ingredients?.length > 0 || info.shelfLife || info.storage || info.origin || info.process) && (
        <section className="pv-section">
          <h2 className="pv-h2">Inside the jar</h2>
          <div className="pv-details">
            {info.ingredients?.length > 0 && (
              <div className="pv-detail wide">
                <div className="pv-dhead"><Leaf size={18} /> Ingredients</div>
                <div className="pv-ings">{info.ingredients.map((g) => <span key={g}>{g}</span>)}</div>
                {info.highlight && <p className="pv-dnote">Made with {info.highlight}.</p>}
              </div>
            )}
            {(info.process || info.processText) && (
              <div className="pv-detail">
                <div className="pv-dhead"><Sun size={18} /> {info.process || 'How it’s made'}</div>
                {info.processText && <p>{info.processText}</p>}
              </div>
            )}
            {info.origin && (
              <div className="pv-detail">
                <div className="pv-dhead"><Home size={18} /> Recipe from</div>
                <p>{info.origin}</p>
              </div>
            )}
            {info.shelfLife && (
              <div className="pv-detail">
                <div className="pv-dhead"><Clock size={18} /> Shelf life</div>
                <p>{info.shelfLife}</p>
              </div>
            )}
            {info.storage && (
              <div className="pv-detail">
                <div className="pv-dhead"><PackageCheck size={18} /> How to store</div>
                <p>{info.storage}</p>
              </div>
            )}
          </div>
        </section>
      )}

      <Reviews product={product.name} data={reviews} onSent={() => {}} />

      {pairs.length > 0 && (
        <section className="pv-section">
          <h2 className="pv-h2">Goes beautifully with</h2>
          <div className="pv-pairs">
            {pairs.map((c) => (
              <Link key={c.id} href={`/pairing#${c.id}`} className="pv-pair">
                <div className="pv-pair-imgs">
                  <img src={photoFor(list, c.a.name, c.a.image)} alt={c.a.name} onError={(e) => { e.currentTarget.src = FALLBACK_IMG; }} />
                  <span>+</span>
                  <img src={photoFor(list, c.b.name, c.b.image)} alt={c.b.name} onError={(e) => { e.currentTarget.src = FALLBACK_IMG; }} />
                </div>
                <b>{c.a.name} + {c.b.name}</b>
                <small>{c.mealName ? `${c.mealIcon} ${c.mealName} · ` : ''}from {rupees(Math.min(...c.weights.map((w) => w.price)))}</small>
              </Link>
            ))}
          </div>
        </section>
      )}

      {similar.length > 0 && (
        <section className="pv-section">
          <h2 className="pv-h2">You may also like</h2>
          <div className="pv-similar">
            {similar.map((p) => (
              <Link key={p.name} href={productHref(p)} className="pv-card">
                <div className="pv-card-img"><img src={p.img || FALLBACK_IMG} alt={p.name} onError={(e) => { e.currentTarget.src = FALLBACK_IMG; }} /></div>
                <b>{p.name}</b>
                {Array.isArray(p.variants) && p.variants.find((x) => x.price > 0) && <small>from {rupees(Math.min(...p.variants.filter((x) => x.price > 0).map((x) => x.price)))}</small>}
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* phone: price + add button stay at the bottom */}
      {v && v.inStock && !shopOff && (
        <div className="pv-sticky">
          <div><b>{rupees(v.price)}</b><small>{v.label}</small></div>
          <button type="button" className="pv-btn pv-primary" onClick={() => add(false)}>{added ? '✓ Added' : 'Add to cart'}</button>
        </div>
      )}
      <style>{css}</style>
    </ShopShell>
  );
}

function PinCheck() {
  const [pin, setPin] = useState('');
  const [busy, setBusy] = useState(false);
  const [r, setR] = useState(null);
  useEffect(() => { try { const p = localStorage.getItem(PIN_KEY); if (p) { setPin(p); run(p); } } catch {} }, []); // eslint-disable-line react-hooks/exhaustive-deps
  const run = async (p = pin) => {
    setBusy(true);
    const res = await checkPincode(p);
    setBusy(false);
    setR(res);
    if (!res.error) { try { localStorage.setItem(PIN_KEY, String(p)); } catch {} }
  };
  return (
    <div className="pv-pin">
      <div className="pv-label"><MapPin size={15} /> Check delivery</div>
      <form onSubmit={(e) => { e.preventDefault(); run(); }} className="pv-pin-row">
        <input inputMode="numeric" maxLength={6} placeholder="Enter pincode" value={pin} onChange={(e) => { const x = e.target.value.replace(/\D/g, '').slice(0, 6); setPin(x); if (x.length === 6) run(x); }} aria-label="Pincode" />
        <button type="submit" disabled={busy}>{busy ? '…' : 'Check'}</button>
      </form>
      {r?.error && <p className="pv-pin-msg bad">{r.error}</p>}
      {r && !r.error && (r.deliverable ? (
        <p className="pv-pin-msg good">
          <b>Delivers {r.minDays === r.maxDays ? `by ${fmtDate(r.toDate)}` : `${fmtDate(r.fromDate)} – ${fmtDate(r.toDate)}`}</b>
          <span>{[r.place, r.cod ? 'Cash on Delivery available' : 'Pay online for this pincode'].filter(Boolean).join(' · ')}</span>
          {r.note && <span>{r.note}</span>}
        </p>
      ) : <p className="pv-pin-msg bad">{r.note || 'Sorry, we don’t deliver to this pincode yet.'}</p>)}
    </div>
  );
}

function NotifyMe({ product, size }) {
  const { user } = useShop();
  const [email, setEmail] = useState(user?.email || '');
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState('');
  const [err, setErr] = useState('');
  useEffect(() => { setMsg(''); setErr(''); }, [size]);
  const send = async (e) => {
    e.preventDefault();
    setErr('');
    setBusy(true);
    const { ok, data } = await api('shop/stock-alert', { method: 'POST', body: { email: email.trim(), product, size } });
    setBusy(false);
    if (!ok) { setErr(data?.error || 'Could not save. Please try again.'); return; }
    setMsg(data?.message || 'We will email you when it is back.');
  };
  return (
    <div className="pv-notify">
      <div className="pv-dhead"><Bell size={17} /> {size} is sold out</div>
      {msg ? <p className="pv-notify-ok">✓ {msg}</p> : (
        <>
          <p>Leave your email and we’ll tell you the moment it’s back.</p>
          <form onSubmit={send} className="pv-pin-row">
            <input type="email" required placeholder="you@example.com" value={email} onChange={(e) => setEmail(e.target.value)} aria-label="Email" style={{ letterSpacing: 0 }} />
            <button type="submit" disabled={busy}>{busy ? '…' : 'Notify me'}</button>
          </form>
          {err && <p className="pv-pin-msg bad">{err}</p>}
        </>
      )}
    </div>
  );
}

function Reviews({ product, data }) {
  const { user } = useShop();
  const [open, setOpen] = useState(false);
  const [stars, setStars] = useState(5);
  const [name, setName] = useState('');
  const [city, setCity] = useState('');
  const [text, setText] = useState('');
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState('');
  const [err, setErr] = useState('');
  const [more, setMore] = useState(false);
  useEffect(() => { if (user?.name && !name) setName(user.name); }, [user]); // eslint-disable-line react-hooks/exhaustive-deps
  const send = async (e) => {
    e.preventDefault();
    setErr('');
    if (name.trim().length < 2) { setErr('Please enter your name.'); return; }
    if (text.trim().length < 10) { setErr('Please write a few more words.'); return; }
    setBusy(true);
    const { ok, data: r } = await api('reviews/submit', { method: 'POST', body: { name: name.trim(), city: city.trim(), text: text.trim(), stars, productName: product, productId: product.toLowerCase().replace(/ /g, '_'), userId: user?.id || '' } });
    setBusy(false);
    if (!ok) { setErr(r?.error || 'Could not send. Please try again.'); return; }
    setDone('Thank you! Your review will appear here once Amma’s team has read it.');
    setOpen(false); setText('');
  };
  if (!data) return null;
  const items = more ? data.items : data.items.slice(0, 4);
  return (
    <section className="pv-section" id="reviews" style={{ scrollMarginTop: 130 }}>
      <div className="pv-rv-head">
        <h2 className="pv-h2" style={{ marginBottom: 0 }}>Customer reviews</h2>
        {!open && <button type="button" className="pv-btn pv-dark" style={{ flex: '0 0 auto', height: 44 }} onClick={() => { setOpen(true); setDone(''); }}>Write a review</button>}
      </div>
      {done && <p className="pv-notify-ok" style={{ marginTop: '.8rem' }}>✓ {done}</p>}
      {open && (
        <form onSubmit={send} className="pv-rv-form">
          <div className="pv-dhead">Your rating</div>
          <div className="pv-rv-pick" role="radiogroup" aria-label="Rating">
            {[1, 2, 3, 4, 5].map((n) => (
              <button key={n} type="button" role="radio" aria-checked={stars === n} aria-label={`${n} star${n > 1 ? 's' : ''}`} onClick={() => setStars(n)} className={n <= stars ? 'on' : ''}>★</button>
            ))}
          </div>
          <div className="pv-rv-row">
            <input placeholder="Your name" value={name} onChange={(e) => setName(e.target.value.slice(0, 40))} />
            <input placeholder="City (optional)" value={city} onChange={(e) => setCity(e.target.value.slice(0, 40))} />
          </div>
          <textarea placeholder={`What did you love about ${product}?`} value={text} onChange={(e) => setText(e.target.value.slice(0, 600))} rows={4} />
          {err && <p className="pv-pin-msg bad">{err}</p>}
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            <button type="submit" className="pv-btn pv-primary" style={{ flex: '0 0 auto' }} disabled={busy}>{busy ? 'Sending…' : 'Submit review'}</button>
            <button type="button" className="pv-btn" style={{ background: 'transparent', color: 'var(--rich-brown)', border: '1.8px solid rgba(61,31,10,.25)', flex: '0 0 auto' }} onClick={() => setOpen(false)}>Cancel</button>
          </div>
          <p className="pv-dnote">Reviews are checked before they appear.</p>
        </form>
      )}
      {data.count === 0 ? (
        !open && !done && <p className="pv-rv-empty">No reviews yet — tried it? Be the first to tell others what you think.</p>
      ) : (
        <div className="pv-rv-grid">
          <div className="pv-rv-sum">
            <b>{data.average.toFixed(1)}</b>
            <span className="pv-stars big" aria-label={`${data.average} out of 5`}>{'★'.repeat(Math.round(data.average))}<i>{'★'.repeat(5 - Math.round(data.average))}</i></span>
            <small>{data.count} review{data.count === 1 ? '' : 's'}</small>
            <div className="pv-rv-bars">
              {[5, 4, 3, 2, 1].map((n, i) => (
                <div key={n}><span>{n}★</span><i><em style={{ width: `${data.count ? (data.dist[i] / data.count) * 100 : 0}%` }} /></i><span>{data.dist[i]}</span></div>
              ))}
            </div>
          </div>
          <div className="pv-rv-list">
            {items.map((r) => (
              <article key={r.id} className="pv-rv">
                <div className="pv-rv-top">
                  <span className="pv-rv-av" aria-hidden>{(r.name || '?')[0].toUpperCase()}</span>
                  <span style={{ minWidth: 0 }}>
                    <b>{r.name}</b>
                    <small>{r.meta}{r.verified && !/verified/i.test(r.meta) ? ' · Verified buyer' : ''}</small>
                  </span>
                  <span className="pv-stars" aria-label={`${r.stars} stars`}>{'★'.repeat(r.stars)}<i>{'★'.repeat(5 - r.stars)}</i></span>
                </div>
                <p>{r.text}</p>
                {r.photo && <img src={r.photo} alt="" className="pv-rv-photo" />}
              </article>
            ))}
            {data.items.length > 4 && <button type="button" className="pv-more" onClick={() => setMore(!more)}>{more ? 'Show less' : `Show all ${data.items.length} reviews`}</button>}
          </div>
        </div>
      )}
    </section>
  );
}

function Skeleton() {
  return (
    <div className="pv-grid" aria-busy="true">
      <div className="pv-sk" style={{ aspectRatio: '1 / 1' }} />
      <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
        <div className="pv-sk" style={{ height: 18, width: '30%' }} />
        <div className="pv-sk" style={{ height: 44, width: '80%' }} />
        <div className="pv-sk" style={{ height: 80 }} />
        <div className="pv-sk" style={{ height: 52, width: '60%' }} />
      </div>
      <style>{css}</style>
    </div>
  );
}

const css = `
.pv-crumbs{display:flex;flex-wrap:wrap;align-items:center;gap:6px;font-family:${font};font-size:.82rem;color:var(--aged-wood);margin-bottom:1.4rem}
.pv-crumbs a{color:var(--aged-wood);text-decoration:none}.pv-crumbs a:hover{color:var(--terracotta)}
.pv-crumbs span{color:var(--rich-brown);font-weight:700}
.pv-grid{display:grid;grid-template-columns:minmax(0,1.05fr) minmax(0,1fr);gap:clamp(1.5rem,4vw,3.5rem);align-items:start}
.pv-gallery{position:sticky;top:130px}
.pv-stage{position:relative;aspect-ratio:1/1;border-radius:28px;background:radial-gradient(circle at 50% 42%,#FFF8EA 0%,#F6E6C4 62%,#EED6A6 100%);display:flex;align-items:center;justify-content:center;overflow:hidden;box-shadow:inset 0 0 0 1px rgba(139,94,60,.12),0 24px 60px -30px rgba(61,31,10,.35)}
.pv-ring{position:absolute;width:78%;aspect-ratio:1/1;border-radius:50%;border:2px dashed rgba(196,96,58,.22);animation:pvspin 60s linear infinite}
.pv-hero{position:relative;width:74%;height:74%;object-fit:contain;filter:drop-shadow(0 26px 30px rgba(61,31,10,.28));transition:transform .5s cubic-bezier(.2,.9,.3,1)}
.pv-stage:hover .pv-hero{transform:scale(1.05) rotate(-1deg)}
.pv-badge{position:absolute;top:18px;left:18px;background:var(--forest-green);color:#fff;font:800 .72rem ${font};letter-spacing:.08em;text-transform:uppercase;padding:.4rem .8rem;border-radius:999px}
.pv-off{position:absolute;top:18px;right:18px;background:var(--terracotta);color:#fff;font:800 .74rem ${font};padding:.4rem .7rem;border-radius:999px}
.pv-thumbs{display:flex;gap:10px;margin-top:12px;overflow-x:auto}
.pv-thumb{width:72px;height:72px;border-radius:14px;border:2px solid transparent;background:#FBF1DC;padding:6px;cursor:pointer;flex-shrink:0}
.pv-thumb.on{border-color:var(--terracotta)}.pv-thumb img{width:100%;height:100%;object-fit:contain}
.pv-eyebrow{font:800 .74rem ${font};letter-spacing:.16em;text-transform:uppercase;color:var(--terracotta)}
.pv-title{font-family:'Playfair Display',serif;font-weight:900;color:var(--rich-brown);font-size:clamp(2rem,4.4vw,3.1rem);line-height:1.05;margin:.35rem 0 .7rem}
.pv-spice{display:flex;align-items:center;gap:3px;font:700 .8rem ${font};color:var(--aged-wood);margin-bottom:.9rem}
.pv-spice span{margin-right:6px}.pv-spice i{font-style:normal;filter:grayscale(1);opacity:.3}.pv-spice i.on{filter:none;opacity:1}
.pv-desc{font-family:${font};color:#5a4636;font-size:1rem;line-height:1.7;margin-bottom:1.3rem}
.pv-price{display:flex;flex-wrap:wrap;align-items:baseline;gap:.6rem;padding:1rem 0;border-top:1px solid rgba(139,94,60,.15)}
.pv-price b{font-family:'Playfair Display',serif;font-size:2.1rem;font-weight:900;color:var(--rich-brown)}
.pv-price s{font-family:${font};color:#9a8a7a;font-size:1.05rem}
.pv-price em{font:800 .82rem ${font};font-style:normal;color:var(--forest-green);background:#E8F3E5;padding:.25rem .6rem;border-radius:999px}
.pv-tax{flex-basis:100%;font:500 .78rem ${font};color:var(--aged-wood)}
.pv-block{margin:.4rem 0 1.2rem}
.pv-label{display:flex;align-items:center;gap:6px;font:800 .78rem ${font};letter-spacing:.1em;text-transform:uppercase;color:var(--rich-brown);margin-bottom:.6rem}
.pv-sizes{display:flex;flex-wrap:wrap;gap:10px}
.pv-size{min-width:96px;display:flex;flex-direction:column;align-items:flex-start;gap:2px;padding:.7rem .95rem;border-radius:14px;border:1.8px solid rgba(61,31,10,.18);background:#fff;cursor:pointer;font-family:${font};transition:all .2s}
.pv-size span{font-weight:800;color:var(--rich-brown)}.pv-size small{color:var(--aged-wood);font-weight:600}
.pv-size:hover:not(:disabled){border-color:var(--terracotta)}
.pv-size.on{border-color:var(--terracotta);background:#FFF4EC;box-shadow:0 0 0 3px rgba(196,96,58,.15)}
.pv-size:disabled{opacity:.45;cursor:not-allowed;text-decoration:line-through}
.pv-buy{display:flex;flex-wrap:wrap;align-items:center;gap:10px;margin:.2rem 0 .6rem}
.pv-qty{display:inline-flex;align-items:center;border:1.8px solid rgba(61,31,10,.2);border-radius:999px;background:#fff;height:50px}
.pv-qty button{width:42px;height:100%;border:none;background:none;cursor:pointer;color:var(--rich-brown);display:flex;align-items:center;justify-content:center}
.pv-qty span{min-width:26px;text-align:center;font:800 1rem ${font};color:var(--rich-brown)}
.pv-btn{height:50px;padding:0 1.5rem;border-radius:999px;border:none;cursor:pointer;font:800 .9rem ${font};letter-spacing:.04em;display:inline-flex;align-items:center;justify-content:center;text-decoration:none;transition:transform .15s,box-shadow .2s}
.pv-btn:hover{transform:translateY(-1px)}
.pv-primary{background:var(--terracotta);color:#fff;box-shadow:0 12px 24px -12px rgba(196,96,58,.8);flex:1;min-width:150px}
.pv-dark{background:var(--rich-brown);color:#fff;flex:1;min-width:120px}
.pv-heart{width:50px;height:50px;border-radius:50%;border:1.8px solid rgba(61,31,10,.2);background:#fff;display:flex;align-items:center;justify-content:center;cursor:pointer;color:var(--rich-brown)}
.pv-heart.on{border-color:#C2273A;background:#FFF0F2}
.pv-incart{font:600 .85rem ${font};color:var(--forest-green)}.pv-incart a{color:var(--terracotta);font-weight:800}
.pv-note{font:600 .92rem ${font};color:#8A5A00;background:#FFF3DC;border-radius:14px;padding:.9rem 1rem;margin:.6rem 0}
.pv-pin{margin-top:1.2rem;padding:1rem;border-radius:18px;background:#fff;border:1px solid rgba(139,94,60,.14)}
.pv-pin-row{display:flex;gap:8px}
.pv-pin-row input{flex:1;height:46px;border-radius:12px;border:1.5px solid rgba(139,94,60,.3);padding:0 .9rem;font:700 1rem ${font};letter-spacing:.14em;color:var(--rich-brown);background:#FFFDF8;outline:none}
.pv-pin-row input:focus{border-color:var(--terracotta)}
.pv-pin-row button{height:46px;padding:0 1.2rem;border-radius:12px;border:none;background:var(--forest-green);color:#fff;font:800 .85rem ${font};cursor:pointer}
.pv-pin-msg{display:flex;flex-direction:column;gap:2px;margin-top:.6rem;font:500 .84rem ${font}}
.pv-pin-msg.good{color:#5a4636}.pv-pin-msg.good b{color:var(--forest-green)}.pv-pin-msg.bad{color:#B3261E;font-weight:700}
.pv-trust{list-style:none;padding:0;margin:1.2rem 0 0;display:grid;grid-template-columns:1fr 1fr;gap:10px}
.pv-trust li{display:flex;align-items:center;gap:8px;font:600 .82rem ${font};color:var(--rich-brown);background:rgba(255,255,255,.6);border-radius:12px;padding:.65rem .75rem}
.pv-trust svg{color:var(--terracotta);flex-shrink:0}
.pv-section{margin-top:clamp(3rem,7vw,5rem)}
.pv-h2{font-family:'Playfair Display',serif;font-weight:900;color:var(--rich-brown);font-size:clamp(1.5rem,3vw,2.1rem);margin-bottom:1.2rem}
.pv-pairs{display:grid;grid-template-columns:repeat(auto-fill,minmax(260px,1fr));gap:16px}
.pv-pair{display:flex;flex-direction:column;gap:6px;padding:1.1rem;border-radius:20px;background:#fff;border:1px solid rgba(139,94,60,.12);text-decoration:none;transition:transform .2s,box-shadow .2s}
.pv-pair:hover,.pv-card:hover{transform:translateY(-3px);box-shadow:0 18px 40px -24px rgba(61,31,10,.45)}
.pv-pair-imgs{display:flex;align-items:center;justify-content:center;gap:6px;background:#FBF1DC;border-radius:14px;padding:.8rem}
.pv-pair-imgs img{width:84px;height:84px;object-fit:contain}.pv-pair-imgs span{font:900 1.3rem ${font};color:var(--terracotta)}
.pv-pair b,.pv-card b{font-family:'Playfair Display',serif;color:var(--rich-brown);font-size:1.05rem}
.pv-pair small,.pv-card small{font:600 .8rem ${font};color:var(--aged-wood)}
.pv-similar{display:grid;grid-template-columns:repeat(auto-fill,minmax(200px,1fr));gap:16px}
.pv-card{display:flex;flex-direction:column;gap:6px;padding:1rem;border-radius:20px;background:#fff;border:1px solid rgba(139,94,60,.12);text-decoration:none;transition:transform .2s,box-shadow .2s}
.pv-card-img{aspect-ratio:1/1;border-radius:14px;background:radial-gradient(circle,#FFF8EA,#F3E1BC);display:flex;align-items:center;justify-content:center}
.pv-card-img img{width:78%;height:78%;object-fit:contain}
.pv-rating{display:inline-flex;align-items:center;gap:6px;font:600 .88rem ${font};color:var(--aged-wood);text-decoration:none;margin:-.3rem 0 .8rem}
.pv-rating b{color:var(--rich-brown)}
.pv-stars{color:#E8A820;letter-spacing:1px}.pv-stars i{font-style:normal;color:rgba(139,94,60,.25)}.pv-stars.big{font-size:1.3rem}
.pv-feats{list-style:none;padding:0;margin:-.4rem 0 1.2rem;display:flex;flex-wrap:wrap;gap:8px}
.pv-feats li{display:inline-flex;align-items:center;gap:5px;font:700 .78rem ${font};color:var(--forest-green);background:#E8F3E5;border-radius:999px;padding:.35rem .75rem}
.pv-fssai{display:flex;align-items:center;gap:6px;font:700 .8rem ${font};color:var(--aged-wood);margin-top:.9rem;letter-spacing:.03em}.pv-fssai svg{color:var(--forest-green)}
.pv-details{display:grid;grid-template-columns:repeat(auto-fill,minmax(230px,1fr));gap:12px}
.pv-detail{background:#fff;border-radius:20px;padding:1.1rem 1.2rem;border:1px solid rgba(139,94,60,.12)}
.pv-detail.wide{grid-column:1/-1}
.pv-detail p{font:500 .92rem ${font};color:#5a4636;line-height:1.6;margin-top:.3rem}
.pv-dhead{display:flex;align-items:center;gap:8px;font:800 .8rem ${font};letter-spacing:.08em;text-transform:uppercase;color:var(--rich-brown)}
.pv-dhead svg{color:var(--terracotta)}
.pv-ings{display:flex;flex-wrap:wrap;gap:8px;margin-top:.7rem}
.pv-ings span{font:700 .86rem ${font};color:var(--rich-brown);background:#FBF1DC;border:1px solid rgba(139,94,60,.15);border-radius:999px;padding:.45rem .9rem}
.pv-dnote{font:500 .8rem ${font} !important;color:var(--aged-wood) !important;margin-top:.6rem}
.pv-notify{margin:.6rem 0;padding:1rem;border-radius:16px;background:#FFF6EC;border:1px dashed rgba(196,96,58,.45)}
.pv-notify p{font:500 .86rem ${font};color:#5a4636;margin:.35rem 0 .6rem}
.pv-notify-ok{font:700 .88rem ${font};color:var(--forest-green);background:#E8F3E5;border-radius:12px;padding:.7rem .9rem}
.pv-rv-head{display:flex;align-items:center;justify-content:space-between;gap:1rem;flex-wrap:wrap}
.pv-rv-empty{font:500 .95rem ${font};color:var(--aged-wood);margin-top:.9rem}
.pv-rv-form{margin-top:1rem;padding:1.2rem;border-radius:20px;background:#fff;border:1px solid rgba(139,94,60,.14);display:flex;flex-direction:column;gap:.7rem;max-width:640px}
.pv-rv-form input,.pv-rv-form textarea{width:100%;border:1.5px solid rgba(139,94,60,.3);border-radius:12px;padding:.75rem .9rem;font:500 .95rem ${font};color:var(--rich-brown);background:#FFFDF8;outline:none;resize:vertical}
.pv-rv-form input:focus,.pv-rv-form textarea:focus{border-color:var(--terracotta)}
.pv-rv-row{display:grid;grid-template-columns:1fr 1fr;gap:.6rem}
.pv-rv-pick{display:flex;gap:2px}
.pv-rv-pick button{border:none;background:none;font-size:1.9rem;line-height:1;cursor:pointer;color:rgba(139,94,60,.25);padding:0 2px;transition:transform .15s}
.pv-rv-pick button.on{color:#E8A820}.pv-rv-pick button:hover{transform:scale(1.15)}
.pv-rv-grid{display:grid;grid-template-columns:260px minmax(0,1fr);gap:1.4rem;margin-top:1.2rem;align-items:start}
.pv-rv-sum{display:flex;flex-direction:column;align-items:center;gap:4px;background:#fff;border-radius:20px;padding:1.3rem;border:1px solid rgba(139,94,60,.12);position:sticky;top:130px}
.pv-rv-sum>b{font:900 3rem 'Playfair Display',serif;color:var(--rich-brown);line-height:1}
.pv-rv-sum small{font:600 .82rem ${font};color:var(--aged-wood)}
.pv-rv-bars{width:100%;margin-top:.8rem;display:flex;flex-direction:column;gap:5px}
.pv-rv-bars div{display:grid;grid-template-columns:30px 1fr 24px;align-items:center;gap:6px;font:700 .76rem ${font};color:var(--aged-wood)}
.pv-rv-bars i{display:block;height:8px;border-radius:8px;background:rgba(139,94,60,.12);overflow:hidden}
.pv-rv-bars em{display:block;height:100%;background:#E8A820;border-radius:8px}
.pv-rv-list{display:flex;flex-direction:column;gap:12px}
.pv-rv{background:#fff;border-radius:20px;padding:1.1rem 1.2rem;border:1px solid rgba(139,94,60,.12)}
.pv-rv-top{display:flex;align-items:center;gap:10px}
.pv-rv-top>span:nth-child(2){flex:1;display:flex;flex-direction:column;font-family:${font}}
.pv-rv-top b{color:var(--rich-brown);font-size:.95rem}.pv-rv-top small{color:var(--aged-wood);font-size:.78rem}
.pv-rv-av{width:40px;height:40px;border-radius:50%;background:var(--turmeric);color:var(--rich-brown);display:flex;align-items:center;justify-content:center;font:900 1rem 'Playfair Display',serif;flex-shrink:0}
.pv-rv p{font:500 .94rem ${font};color:#4a3a2c;line-height:1.65;margin-top:.7rem;white-space:pre-line}
.pv-rv-photo{margin-top:.7rem;max-height:160px;border-radius:12px}
.pv-more{align-self:flex-start;border:none;background:none;font:800 .88rem ${font};color:var(--terracotta);cursor:pointer;padding:.3rem 0}
.pv-sticky{display:none}
.pv-sk{border-radius:18px;background:linear-gradient(90deg,#efe3c8 25%,#f7eedb 50%,#efe3c8 75%);background-size:200% 100%;animation:pvsk 1.2s infinite}
@keyframes pvsk{to{background-position:-200% 0}}
@keyframes pvspin{to{transform:rotate(360deg)}}
@media (max-width:860px){
 .pv-grid{grid-template-columns:1fr}.pv-gallery{position:static}
 .pv-rv-grid{grid-template-columns:1fr}.pv-rv-sum{position:static}.pv-rv-row{grid-template-columns:1fr}
 .pv-trust{grid-template-columns:1fr}
 .pv-sticky{display:flex;position:fixed;left:0;right:0;bottom:0;z-index:60;align-items:center;justify-content:space-between;gap:12px;padding:.7rem 16px calc(.7rem + env(safe-area-inset-bottom));background:#FFFDF8;box-shadow:0 -10px 30px rgba(61,31,10,.12)}
 .pv-sticky div{display:flex;flex-direction:column}.pv-sticky b{font:900 1.2rem 'Playfair Display',serif;color:var(--rich-brown)}.pv-sticky small{font:600 .75rem ${font};color:var(--aged-wood)}
 .pv-sticky .pv-btn{flex:0 0 auto;min-width:150px}
}
@media (prefers-reduced-motion:reduce){.pv-ring{animation:none}}
`;
