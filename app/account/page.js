'use client';
// My Account: who is logged in, shortcuts to orders / addresses / wishlist / offers, help and log out.
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Package, MapPin, Heart, Tag, ShoppingBag, Gift, MessageCircle, FileText, LogOut, Trash2, ChevronRight } from 'lucide-react';
import ShopShell, { ui } from '@/components/shop/ShopShell';
import LoginBox from '@/components/shop/LoginBox';
import LinkEmail from '@/components/shop/LinkEmail';
import { accountLabel } from '@/components/shop/WhatsAppLogin';
import { useShop, api, logout, cartCount, rupees } from '@/components/shop/shopStore';

const font = '"Inter", system-ui, sans-serif';

export default function AccountPage() {
  const { token, user, hydrated, cart, wish } = useShop();
  const [orders, setOrders] = useState(null);
  const [addresses, setAddresses] = useState(null);

  useEffect(() => {
    if (!token) return;
    api('me/orders').then(({ ok, data }) => setOrders(ok ? data.orders || [] : []));
    api('me/addresses').then(({ ok, data }) => setAddresses(ok && Array.isArray(data?.items) ? data.items : []));
  }, [token]);

  if (!hydrated) return <ShopShell><p style={ui.muted}>Loading…</p></ShopShell>;
  if (!token) {
    return (
      <ShopShell max={640}>
        <div style={ui.card}><LoginBox title="Log in to your account" subtitle="One account for the website and the Adhvaitha app — orders, addresses and wishlist stay in sync." /></div>
      </ShopShell>
    );
  }

  const name = (user?.name || '').trim() || (user?.email ? String(user.email).split('@')[0] : 'Customer');
  const initials = name.split(/[\s._-]+/).filter(Boolean).slice(0, 2).map((w) => w[0].toUpperCase()).join('') || 'A';
  const active = (orders || []).filter((o) => !/deliver|reject|cancel/i.test(o.status) || /out/i.test(o.status));
  const last = (orders || [])[0];
  const spent = (orders || []).filter((o) => !/reject|cancel/i.test(o.status)).reduce((s, o) => s + (Number(o.total) || 0), 0);

  const phoneAccount = String(user?.id || '').startsWith('USER-PH-') && !user?.email;

  const tiles = [
    { href: '/my-orders', icon: Package, title: 'My Orders', sub: orders === null ? '…' : orders.length ? `${orders.length} order${orders.length > 1 ? 's' : ''}${active.length ? ` · ${active.length} on the way` : ''}` : 'No orders yet' },
    { href: '/addresses', icon: MapPin, title: 'Addresses', sub: addresses === null ? '…' : addresses.length ? `${addresses.length} saved` : 'Add a delivery address' },
    { href: '/wishlist', icon: Heart, title: 'Wishlist', sub: wish.length ? `${wish.length} saved` : 'Save products you love' },
    { href: '/cart', icon: ShoppingBag, title: 'Cart', sub: cartCount(cart) ? `${cartCount(cart)} item(s)` : 'Your cart is empty' },
    { href: '/offers', icon: Tag, title: 'Offers & coupons', sub: 'Codes you can use today' },
    { href: '/combo-box', icon: Gift, title: "Amma's Combo Box", sub: 'Pick jars, save more' },
  ];

  return (
    <ShopShell max={980}>
      <section className="ac-hero">
        <div className="ac-avatar" aria-hidden>{initials}</div>
        <div style={{ minWidth: 0 }}>
          <div className="ac-hi">Namaste,</div>
          <h1 className="ac-name">{name}</h1>
          <div className="ac-mail">{accountLabel(user)}</div>
        </div>
        {orders && orders.length > 0 && (
          <div className="ac-stats">
            <div><b>{orders.length}</b><span>Orders</span></div>
            <div><b>{rupees(spent)}</b><span>Spent</span></div>
          </div>
        )}
      </section>

      {phoneAccount && <LinkEmail />}

      {last && (
        <Link href="/my-orders" className="ac-last">
          <div>
            <div className="ac-label">Latest order</div>
            <b>#{last.id}</b>
            <span>{last.items?.length || 0} item(s) · {rupees(last.total)}</span>
          </div>
          <span className={`ac-pill ${/reject|cancel/i.test(last.status) ? 'bad' : /deliver/i.test(last.status) && !/out/i.test(last.status) ? 'good' : ''}`}>{prettyStatus(last.status)}</span>
          <ChevronRight size={18} />
        </Link>
      )}

      <div className="ac-grid">
        {tiles.map((t) => (
          <Link key={t.href} href={t.href} className="ac-tile">
            <span className="ac-ico"><t.icon size={20} /></span>
            <span style={{ minWidth: 0 }}><b>{t.title}</b><small>{t.sub}</small></span>
            <ChevronRight size={18} className="ac-chev" />
          </Link>
        ))}
      </div>

      <div className="ac-list">
        <div className="ac-label" style={{ padding: '0 .2rem .4rem' }}>Help & account</div>
        <Link href="/contact" className="ac-row"><MessageCircle size={18} /> Contact us <ChevronRight size={16} /></Link>
        <Link href="/refund-policy" className="ac-row"><FileText size={18} /> Cancellation & refund policy <ChevronRight size={16} /></Link>
        <Link href="/shipping-policy" className="ac-row"><FileText size={18} /> Shipping policy <ChevronRight size={16} /></Link>
        <button type="button" className="ac-row" onClick={() => logout(true)}><LogOut size={18} /> Log out <ChevronRight size={16} /></button>
        <Link href="/delete-account" className="ac-row danger"><Trash2 size={18} /> Delete my account <ChevronRight size={16} /></Link>
      </div>

      <style>{`
        .ac-hero{display:flex;align-items:center;gap:1.2rem;flex-wrap:wrap;padding:clamp(1.3rem,3vw,2rem);border-radius:26px;color:#fff;background:linear-gradient(135deg,var(--forest-dark),var(--forest-green) 60%,#4f7d3f);box-shadow:0 24px 50px -28px rgba(30,61,26,.8);position:relative;overflow:hidden}
        .ac-hero:after{content:'';position:absolute;right:-60px;top:-60px;width:220px;height:220px;border-radius:50%;border:30px solid rgba(232,168,32,.18)}
        .ac-avatar{width:72px;height:72px;border-radius:50%;background:var(--turmeric);color:var(--rich-brown);display:flex;align-items:center;justify-content:center;font:900 1.6rem 'Playfair Display',serif;flex-shrink:0;box-shadow:0 0 0 4px rgba(255,255,255,.25)}
        .ac-hi{font:600 .85rem ${font};opacity:.8}
        .ac-name{font-family:'Playfair Display',serif;font-weight:900;font-size:clamp(1.6rem,4vw,2.3rem);line-height:1.1;overflow:hidden;text-overflow:ellipsis}
        .ac-mail{font:500 .88rem ${font};opacity:.85;word-break:break-all}
        .ac-stats{margin-left:auto;display:flex;gap:1.4rem;position:relative;z-index:1}
        .ac-stats div{display:flex;flex-direction:column;align-items:flex-end}.ac-stats b{font:900 1.4rem 'Playfair Display',serif}.ac-stats span{font:600 .75rem ${font};opacity:.8;letter-spacing:.06em;text-transform:uppercase}
        .ac-last{display:flex;align-items:center;gap:1rem;margin-top:1rem;padding:1rem 1.2rem;border-radius:18px;background:#fff;border:1px solid rgba(139,94,60,.14);text-decoration:none;color:var(--rich-brown)}
        .ac-last>div{flex:1;display:flex;flex-direction:column;font-family:${font}}.ac-last b{font-weight:800}.ac-last span{font-size:.85rem;color:var(--aged-wood)}
        .ac-label{font:800 .72rem ${font};letter-spacing:.14em;text-transform:uppercase;color:var(--terracotta)}
        .ac-pill{font:800 .75rem ${font} !important;padding:.3rem .7rem;border-radius:999px;background:#FFF3DC;color:#8A5A00 !important}
        .ac-pill.good{background:#E8F3E5;color:var(--forest-green) !important}.ac-pill.bad{background:#FDECEA;color:#B3261E !important}
        .ac-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(270px,1fr));gap:12px;margin-top:1.2rem}
        .ac-tile{display:flex;align-items:center;gap:.9rem;padding:1.1rem;border-radius:18px;background:#fff;border:1px solid rgba(139,94,60,.12);text-decoration:none;transition:transform .18s,box-shadow .2s}
        .ac-tile:hover{transform:translateY(-2px);box-shadow:0 16px 34px -22px rgba(61,31,10,.45)}
        .ac-tile b{display:block;font:800 .98rem ${font};color:var(--rich-brown)}.ac-tile small{display:block;font:500 .82rem ${font};color:var(--aged-wood);margin-top:2px}
        .ac-ico{width:44px;height:44px;border-radius:14px;background:#FFF1E7;color:var(--terracotta);display:flex;align-items:center;justify-content:center;flex-shrink:0}
        .ac-chev{margin-left:auto;color:rgba(61,31,10,.35);flex-shrink:0}
        .ac-list{margin-top:1.4rem;padding:1rem;border-radius:20px;background:rgba(255,255,255,.65);border:1px solid rgba(139,94,60,.12)}
        .ac-row{width:100%;display:flex;align-items:center;gap:.8rem;padding:.85rem .6rem;border:none;background:none;border-bottom:1px solid rgba(139,94,60,.1);font:600 .93rem ${font};color:var(--rich-brown);text-decoration:none;cursor:pointer;text-align:left}
        .ac-row:last-child{border-bottom:none}.ac-row svg:last-child{margin-left:auto;opacity:.4}.ac-row:hover{color:var(--terracotta)}
        .ac-row.danger{color:#B3261E}
        @media (max-width:560px){.ac-stats{margin-left:0;width:100%;justify-content:flex-start}.ac-stats div{align-items:flex-start}}
      `}</style>
    </ShopShell>
  );
}

function prettyStatus(s) {
  const t = String(s || '').toLowerCase();
  if (/reject|cancel/.test(t)) return 'Cancelled';
  if (t.includes('out_for') || t.includes('out for')) return 'Out for delivery';
  if (t.includes('deliver')) return 'Delivered';
  if (t.includes('ship')) return 'Shipped';
  if (t.includes('pack')) return 'Packed';
  if (t.includes('accept')) return 'Preparing';
  return 'Placed';
}
