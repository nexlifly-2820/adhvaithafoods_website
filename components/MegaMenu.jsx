'use client';
// Products dropdown (desktop navbar). Real photos only — no emojis.
// Your own photos: drop files into /public/images/mega/ with the names below and they are used automatically;
// until then the site's existing product and kitchen photos are shown.
import Link from 'next/link';
import { useEffect } from 'react';
import { ShieldCheck, Gift, HeartHandshake, TicketPercent, BookOpen, ArrowRight } from 'lucide-react';
import { useShop, loadCatalog, findShopProduct, rupees } from './shop/shopStore';

const CATEGORIES = [
  { title: 'Pickles', sub: 'Avakaya, gongura, usirikaya and more', mega: 'cat-pickles.jpg', img: '/images/bowls/pickle_maagaya.png', href: '/products?category=Prepared%20Foods#shop', key: 'pickles' },
  { title: 'Podis & masalas', sub: 'Stone-ground karam podis and spice blends', mega: 'cat-podis.jpg', img: '/images/bowls/sp_kura_karam_podi.png', href: '/products?category=Salts,%20spices,%20soups#shop', key: 'powders' },
  { title: 'Snacks', sub: 'Chekkalu, mixture, chakinalu, papads', mega: 'cat-snacks.jpg', img: '/images/bowls/snack_khara_mixture.png', href: '/products?category=Ready-to-eat%20savouries#shop', key: 'snacks' },
  { title: 'Sweets', sub: 'Laddus, sunnundalu and festive sweets', mega: 'cat-sweets.jpg', img: '/images/bowls/sweet_dryfruit_laddu.png', href: '/products?category=Indian%20Sweets%20%26%20Snacks#shop', key: 'sweets' },
  { title: 'Groceries', sub: 'Flours, whole spices, powders and rock salt', mega: 'cat-podis.jpg', img: '/images/cutouts/jeera.png', href: '/products?category=Groceries#shop', key: 'groceries' },
];

const PROMISES = [
  { title: 'Home-style recipes', sub: 'Made the way our family makes it at home', mega: 'why-home.jpg', img: '/images/promise_grandmother.png', href: '/our-story' },
  { title: 'Small batches', sub: 'Packed the week you order, never warehoused', mega: 'why-batches.jpg', img: '/images/Hand-packing.png', href: '/how-we-make-it' },
  { title: 'Made by hand', sub: 'Cut, mixed and stone-ground in Deshmukhi', mega: 'why-hand.jpg', img: '/images/Stone_Grind.png', href: '/how-we-make-it' },
];

const WAYS = [
  { title: "Amma's Combo Box", href: '/combo-box', Icon: Gift },
  { title: 'The Art of Pairing', href: '/pairing', Icon: HeartHandshake },
  { title: 'Offers & coupons', href: '/offers', Icon: TicketPercent },
  { title: 'Recipes', href: '/recipes', Icon: BookOpen },
];

const FEATURED = { name: 'Bellam Avakaya', kicker: 'Featured this season', desc: 'Raw mango, red chilli, mustard and jaggery, mixed the old way for a sweet-spicy Andhra classic.', mega: 'featured.jpg', img: '/images/bowls/pickle_bellam_avakaya.png', href: '/products/bellam-avakaya' };

// try /images/mega/<file> first, then the existing photo
function Photo({ mega, img, alt = '', className }) {
  return (
    <img className={className} src={`/images/mega/${mega}`} alt={alt} loading="lazy"
      onError={(e) => { const el = e.currentTarget; if (el.dataset.f) return; el.dataset.f = '1'; el.src = img; }} />
  );
}

export default function MegaMenu({ onClose }) {
  const { catalog } = useShop();
  useEffect(() => { loadCatalog(); }, []);
  const products = (catalog?.products || []).filter((p) => (p.variants || []).some((v) => v.inStock !== false && v.price > 0));
  const count = (k) => products.filter((p) => String(p.categoryName || p.category || '').toLowerCase() === k).length;
  const fp = findShopProduct(catalog, FEATURED.name);
  const from = fp ? Math.min(...(fp.variants || []).filter((v) => v.price > 0).map((v) => v.price)) : 0;

  return (
    <div className="mm">
      <div className="mm-grid">
        <section>
          <h4 className="mm-h">Shop by category</h4>
          <ul className="mm-list">
            {CATEGORIES.map((c) => {
              const n = count(c.key);
              return (
                <li key={c.title}>
                  <Link href={c.href} onClick={onClose} className="mm-row">
                    <span className="mm-thumb bowl"><Photo mega={c.mega} img={c.img} /></span>
                    <span className="mm-tx"><b>{c.title}{n > 0 && <i>{n}</i>}</b><small>{c.sub}</small></span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </section>

        <section>
          <h4 className="mm-h">Why Ambhujakshi</h4>
          <ul className="mm-list">
            {PROMISES.map((p) => (
              <li key={p.title}>
                <Link href={p.href} onClick={onClose} className="mm-row">
                  <span className="mm-thumb"><Photo mega={p.mega} img={p.img} /></span>
                  <span className="mm-tx"><b>{p.title}</b><small>{p.sub}</small></span>
                </Link>
              </li>
            ))}
            <li>
              <div className="mm-row mm-static">
                <span className="mm-thumb mm-ic"><ShieldCheck size={24} strokeWidth={1.6} /></span>
                <span className="mm-tx"><b>FSSAI licensed</b><small>Licence no. 23626046000228</small></span>
              </div>
            </li>
          </ul>
        </section>

        <section className="mm-feat-wrap">
          <h4 className="mm-h">Featured</h4>
          <Link href={FEATURED.href} onClick={onClose} className="mm-feat">
            <span className="mm-feat-img"><Photo mega={FEATURED.mega} img={FEATURED.img} alt={FEATURED.name} /></span>
            <span className="mm-feat-body">
              <span className="mm-kick">{FEATURED.kicker}</span>
              <b>{FEATURED.name}</b>
              <small>{FEATURED.desc}</small>
              <span className="mm-feat-foot">
                {from > 0 && <span className="mm-from">from <strong>{rupees(from)}</strong></span>}
                <span className="mm-cta">View product<ArrowRight size={15} /></span>
              </span>
            </span>
          </Link>
        </section>
      </div>

      <div className="mm-foot">
        <div className="mm-ways">
          {WAYS.map(({ title, href, Icon }) => (
            <Link key={href} href={href} onClick={onClose} className="mm-way"><Icon size={16} strokeWidth={1.75} />{title}</Link>
          ))}
        </div>
        <Link href="/products#shop" onClick={onClose} className="mm-all">Shop all{products.length ? ` ${products.length}` : ''} products<ArrowRight size={16} /></Link>
      </div>

      <style>{`
        .mm{font-family:"Inter",system-ui,sans-serif;color:#3D1F0A}
        .mm-grid{display:grid;grid-template-columns:1fr 1fr 1.05fr;gap:2.4rem}
        .mm-h{margin:0 0 1rem;font-size:.7rem;font-weight:700;letter-spacing:.18em;text-transform:uppercase;color:#9A6A44}
        .mm-list{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:.35rem}
        .mm-row{display:flex;align-items:center;gap:14px;padding:.5rem .55rem;margin:0 -.55rem;border-radius:14px;text-decoration:none;color:inherit;transition:background .18s}
        a.mm-row:hover{background:#FBF3E4}
        .mm-static{cursor:default}
        .mm-thumb{width:58px;height:58px;flex:none;border-radius:14px;overflow:hidden;background:#F3E6CF;display:grid;place-items:center}
        .mm-thumb img{width:100%;height:100%;object-fit:cover;transition:transform .35s}
        .mm-thumb.bowl img[data-f]{object-fit:contain;padding:4px;box-sizing:border-box}
        a.mm-row:hover .mm-thumb img{transform:scale(1.07)}
        .mm-ic{background:#EEF4EA;color:#2D5A27}
        .mm-tx{display:flex;flex-direction:column;min-width:0}
        .mm-tx b{display:flex;align-items:center;gap:8px;font-family:'Playfair Display',serif;font-weight:700;font-size:1.02rem;line-height:1.25}
        .mm-tx b i{font-style:normal;font-family:"Inter",sans-serif;font-size:.66rem;font-weight:700;color:#9A6A44;background:#F5EADB;border-radius:999px;padding:1px 7px}
        .mm-tx small{font-size:.78rem;line-height:1.4;color:#7A5A45;margin-top:2px}
        .mm-feat{display:flex;flex-direction:column;height:calc(100% - 1.9rem);border-radius:20px;overflow:hidden;background:#3A0D16;color:#F7EBDA;text-decoration:none}
        .mm-feat-img{display:block;height:170px;background:#F1E2C6}
        .mm-feat-img img{width:100%;height:100%;object-fit:cover;transition:transform .45s}
        .mm-feat-img img[data-f]{object-fit:contain;padding:12px;box-sizing:border-box}
        .mm-feat:hover .mm-feat-img img{transform:scale(1.05)}
        .mm-feat-body{display:flex;flex-direction:column;gap:6px;padding:1.1rem 1.2rem 1.2rem;flex:1}
        .mm-kick{font-size:.66rem;font-weight:700;letter-spacing:.18em;text-transform:uppercase;color:#D9B26A}
        .mm-feat-body b{font-family:'Playfair Display',serif;font-weight:800;font-size:1.45rem;line-height:1.15;color:#FBF3E4}
        .mm-feat-body small{font-size:.84rem;line-height:1.5;color:#E6D3BE}
        .mm-feat-foot{margin-top:auto;padding-top:.8rem;display:flex;align-items:center;justify-content:space-between;gap:10px}
        .mm-from{font-size:.8rem;color:#E6D3BE}
        .mm-from strong{font-size:1.05rem;color:#fff;margin-left:3px}
        .mm-cta{display:inline-flex;align-items:center;gap:6px;background:#D9B26A;color:#3A0D16;font-weight:700;font-size:.84rem;border-radius:999px;padding:.55rem 1rem}
        .mm-foot{margin-top:1.6rem;padding-top:1.1rem;border-top:1px solid rgba(61,31,10,.1);display:flex;align-items:center;justify-content:space-between;gap:1rem;flex-wrap:wrap}
        .mm-ways{display:flex;flex-wrap:wrap;gap:.4rem}
        .mm-way{display:inline-flex;align-items:center;gap:7px;padding:.5rem .85rem;border-radius:999px;border:1px solid rgba(61,31,10,.14);color:#3D1F0A;text-decoration:none;font-size:.82rem;font-weight:600;transition:border-color .18s,background .18s}
        .mm-way svg{color:#A34E2E}
        .mm-way:hover{border-color:#A34E2E;background:#FFF8EF}
        .mm-all{display:inline-flex;align-items:center;gap:7px;color:#3A0D16;font-weight:700;font-size:.9rem;text-decoration:none}
        .mm-all:hover svg{transform:translateX(3px)}
        .mm-all svg{transition:transform .2s}
        @media (max-width:1150px){.mm-grid{gap:1.6rem}.mm-tx small{display:none}}
      `}</style>
    </div>
  );
}
