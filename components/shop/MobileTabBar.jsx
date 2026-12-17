'use client';
// Phones only: app-style bottom bar (Home · Shop · Cart · Account) + a cart summary above it on shopping pages.
// Hidden where a page already has its own bottom button (product pages, cart, checkout, combo box).
import { useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Home, LayoutGrid, ShoppingBag, User, ArrowRight } from 'lucide-react';
import { useShop, loadCatalog, cartCount, rupees } from './shopStore';

const HIDE = [/^\/products\/[^/]+/, /^\/cart/, /^\/checkout/, /^\/combo-box/, /^\/pairing/, /^\/order-placed/];
const SUMMARY = [/^\/$/, /^\/products\/?$/, /^\/offers/, /^\/wishlist/, /^\/recipes/];

export default function MobileTabBar() {
  const path = usePathname() || '/';
  const { cart, catalog, token, hydrated } = useShop();
  const hidden = HIDE.some((r) => r.test(path));
  useEffect(() => { loadCatalog(); }, []);
  useEffect(() => {
    document.body.classList.toggle('has-tabbar', !hidden);
    return () => document.body.classList.remove('has-tabbar');
  }, [hidden]);
  if (hidden) return null;

  const n = hydrated ? cartCount(cart) : 0;
  const total = cart.reduce((s, x) => s + (Number(x.price) || 0) * (Number(x.qty) || 0), 0);
  const free = catalog?.delivery?.free || 0;
  const toFree = Math.max(0, free - total);
  const showSum = n > 0 && SUMMARY.some((r) => r.test(path));
  const tabs = [
    { href: '/', label: 'Home', Icon: Home, on: path === '/' },
    { href: '/products#shop', label: 'Shop', Icon: LayoutGrid, on: path.startsWith('/products') || path.startsWith('/offers') },
    { href: '/cart', label: 'Cart', Icon: ShoppingBag, on: false, badge: n },
    { href: token ? '/account' : '/account', label: 'Account', Icon: User, on: /^\/(account|my-orders|addresses|wishlist)/.test(path) },
  ];

  return (
    <div className="mtb" role="navigation" aria-label="Quick menu">
      {showSum && (
        <Link href="/cart" className="mtb-sum">
          <span>
            <b>{n} item{n > 1 ? 's' : ''} · {rupees(total)}</b>
            <small>{free > 0 ? (toFree > 0 ? `Add ${rupees(toFree)} more for free delivery` : 'Free delivery unlocked') : 'Tap to review your cart'}</small>
          </span>
          <em>View cart<ArrowRight size={15} /></em>
        </Link>
      )}
      <nav className="mtb-bar">
        {tabs.map(({ href, label, Icon, on, badge }) => (
          <Link key={label} href={href} className={`mtb-t${on ? ' on' : ''}`} aria-current={on ? 'page' : undefined}>
            <span className="mtb-i"><Icon size={22} strokeWidth={1.8} />{badge > 0 && <i>{badge > 99 ? '99+' : badge}</i>}</span>
            {label}
          </Link>
        ))}
      </nav>
      <style>{`
        .mtb{display:none}
        @media (max-width:768px){
          body.has-tabbar{padding-bottom:calc(64px + env(safe-area-inset-bottom))}
          body.has-tabbar .wa-fab{bottom:calc(78px + env(safe-area-inset-bottom)) !important}
          body.has-tabbar:has(.mtb-sum) .wa-fab{bottom:calc(146px + env(safe-area-inset-bottom)) !important}
          .mtb{display:block;position:fixed;left:0;right:0;bottom:0;z-index:1400;font-family:"Inter",system-ui,sans-serif}
          .mtb-sum{display:flex;align-items:center;justify-content:space-between;gap:10px;margin:0 10px 8px;padding:.65rem .9rem;border-radius:14px;background:#2D5A27;color:#fff;text-decoration:none}
          .mtb-sum b{display:block;font-size:.85rem}
          .mtb-sum small{display:block;font-size:.72rem;color:#CFE6C8}
          .mtb-sum em{display:inline-flex;align-items:center;gap:5px;font-style:normal;font-weight:800;font-size:.84rem;white-space:nowrap}
          .mtb-bar{display:flex;height:64px;padding-bottom:env(safe-area-inset-bottom);box-sizing:content-box;background:#FFFDF8;border-top:1px solid rgba(61,31,10,.1)}
          .mtb-t{position:relative;flex:1;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:3px;font-size:.68rem;font-weight:600;color:#9A8270;text-decoration:none}
          .mtb-t.on{color:#3A0D16}
          .mtb-t.on::before{content:"";position:absolute;top:0;width:28px;height:3px;border-radius:0 0 3px 3px;background:#3A0D16}
          .mtb-i{position:relative;display:grid;place-items:center}
          .mtb-i i{position:absolute;top:-6px;left:14px;font-style:normal;background:#C4603A;color:#fff;font-size:.6rem;font-weight:800;min-width:17px;height:17px;padding:0 4px;box-sizing:border-box;border-radius:999px;display:grid;place-items:center}
        }
      `}</style>
    </div>
  );
}
