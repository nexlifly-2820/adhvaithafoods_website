'use client';
// Shared "N options available" pop-up (home page rows, product page recommendations).
import { useEffect } from 'react';
import Link from 'next/link';
import { createPortal } from 'react-dom';
import { addToCart, setQty, lineKey, rupees } from './shopStore';
import { photoFor, FALLBACK_IMG } from './shopKit';

const offPct = (v) => (v && v.mrp > v.price ? Math.round(((v.mrp - v.price) / v.mrp) * 100) : 0);

export default function OptionsModal({ p, vs, item, cart, web, onClose }) {
  useEffect(() => {
    const k = (e) => e.key === 'Escape' && onClose();
    document.addEventListener('keydown', k);
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => { document.removeEventListener('keydown', k); document.body.style.overflow = prev; };
  }, [onClose]);
  if (typeof document === 'undefined') return null;
  const img = photoFor(web, p.name, p.image);
  return createPortal(
    <div className="hom-back" onClick={onClose} role="dialog" aria-modal="true" aria-label={`${p.name} options`}>
      <div className="hom" onClick={(e) => e.stopPropagation()}>
        <div className="hom-head">
          <div><h3>{p.name}</h3><p>{vs.length} options available</p></div>
          <button className="hom-x" onClick={onClose} aria-label="Close">✕</button>
        </div>
        <div className="hom-grid">
          {vs.map((v) => {
            const it = item(v);
            const line = cart.find((x) => lineKey(x) === lineKey(it));
            const off = offPct(v);
            return (
              <div key={v.label} className={`hom-card${v.inStock ? '' : ' out'}`}>
                <div className="hom-pic">
                  {p.image2 ? (
                    <><img src={img} alt="" className="half" /><img src={p.image2} alt="" className="half b" /></>
                  ) : <img src={img} alt={p.name} onError={(e) => { e.currentTarget.src = FALLBACK_IMG; }} />}
                  {off > 0 && <span className="hom-off">{off}% OFF</span>}
                  <div className="hom-btn">
                    {!v.inStock ? <span className="hom-sold">Sold out</span> : line ? (
                      <div className="hsr-step">
                        <button onClick={() => setQty(lineKey(line), line.qty - 1)} aria-label="Less">−</button>
                        <span>{line.qty}</span>
                        <button onClick={() => setQty(lineKey(line), line.qty + 1)} aria-label="More">+</button>
                      </div>
                    ) : <button className="hsr-add" onClick={() => addToCart(it)}>ADD</button>}
                  </div>
                </div>
                <div className="hom-info">
                  <div className="hom-size">{v.label || 'Pack'}{p.kind === 'pair' ? ' each' : ''}</div>
                  <div className="hom-price"><b>{rupees(v.price)}</b>{v.mrp > v.price && <s>{rupees(v.mrp)}</s>}</div>
                  {off > 0 && <div className="hom-save">Save {off}%</div>}
                </div>
              </div>
            );
          })}
        </div>
        {cart.some((x) => vs.some((v) => lineKey(x) === lineKey(item(v)))) && (
          <Link href="/cart" className="hom-cart" onClick={onClose}>View cart →</Link>
        )}
      </div>
      <style>{CSS}</style>
    </div>,
    document.body,
  );
}

const CSS = `
.hom-back{position:fixed;inset:0;z-index:9999;background:rgba(30,12,4,.55);display:flex;align-items:center;justify-content:center;padding:16px;animation:homFade .2s ease;font-family:"Inter",system-ui,sans-serif}
@keyframes homFade{from{opacity:0}to{opacity:1}}
.hom{background:#fff;border-radius:22px;width:min(760px,100%);max-height:88vh;overflow:auto;padding:22px;box-shadow:0 30px 80px rgba(0,0,0,.35);animation:homUp .25s cubic-bezier(.2,.8,.2,1)}
@keyframes homUp{from{transform:translateY(24px);opacity:0}to{transform:none;opacity:1}}
.hom-head{display:flex;justify-content:space-between;align-items:flex-start;gap:12px;margin-bottom:16px}
.hom-head h3{margin:0;font-size:22px;font-weight:800;color:#1c0d05}.hom-head p{margin:4px 0 0;color:#7a6457;font-size:14px}
.hom-x{width:42px;height:42px;border-radius:50%;border:0;background:#f4ece4;font-size:18px;cursor:pointer;flex:0 0 auto}.hom-x:hover{background:#ead9c9}
.hom-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(200px,1fr));gap:14px}
.hom-card{border:1px solid #eedfcf;border-radius:16px;overflow:hidden;background:#fff;transition:box-shadow .2s}
.hom-card:hover{box-shadow:0 10px 26px rgba(90,26,18,.12)}.hom-card.out{opacity:.6}
.hom-pic{position:relative;aspect-ratio:1/1;background:radial-gradient(circle at 50% 45%,#fff7ea,#f3dfc4)}
.hom-pic img{position:absolute;inset:8%;width:84%;height:84%;object-fit:contain}
.hom-pic img.half{inset:auto;top:14%;width:52%;height:66%}.hom-pic img.half:not(.b){left:4%}.hom-pic img.half.b{right:4%}
.hom-off{position:absolute;left:10px;top:10px;background:#c62828;color:#fff;font-weight:900;font-size:12px;padding:4px 9px;border-radius:8px}
.hom-btn{position:absolute;right:10px;bottom:10px}
.hom-btn .hsr-add{background:#fff;min-width:96px;padding:8px 14px;font-size:14px;box-shadow:0 4px 12px rgba(0,0,0,.12)}
.hom-btn .hsr-add:hover{background:#1f5a3d}.hom-btn .hsr-step{min-width:96px}
.hom-sold{background:#fff;border-radius:10px;padding:7px 12px;font-weight:800;font-size:13px;color:#8a6a5a}
.hom-info{padding:12px 14px 14px}
.hom-size{font-size:15px;color:#2b1308}
.hom-price{display:flex;align-items:baseline;gap:8px;margin-top:4px}.hom-price b{font-size:19px;color:#1c0d05}.hom-price s{font-size:13px;color:#9a8579}
.hom-save{margin-top:10px;background:#e8f3ea;color:#1f5a3d;font-weight:800;font-size:13px;padding:7px 10px;border-radius:8px}
.hom-cart{display:block;text-align:center;margin-top:16px;background:#8b2a1c;color:#fff;font-weight:800;padding:12px;border-radius:12px;text-decoration:none}
@media (max-width:520px){.hom{padding:16px;border-radius:18px}.hom-grid{grid-template-columns:1fr 1fr;gap:10px}.hom-btn .hsr-add,.hom-btn .hsr-step{min-width:74px}.hom-head h3{font-size:18px}}
.hom .hsr-add{position:relative;border:2px solid #1f5a3d;color:#1f5a3d;background:#fff;border-radius:10px;font-weight:900;letter-spacing:.04em;cursor:pointer;transition:.2s;font-family:inherit}
.hom .hsr-add:hover{background:#1f5a3d;color:#fff}
.hom .hsr-step{display:flex;align-items:center;justify-content:space-between;background:#1f5a3d;border-radius:10px;overflow:hidden}
.hom .hsr-step button{border:0;background:transparent;color:#fff;width:32px;height:36px;font-size:18px;font-weight:800;cursor:pointer}
.hom .hsr-step span{color:#fff;font-weight:800;min-width:22px;text-align:center}
`;
