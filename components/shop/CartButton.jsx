'use client';
import { useCallback, useState } from 'react';
import Link from 'next/link';
import { ShoppingBag, User, Heart, Search } from 'lucide-react';
import { useShop, cartCount } from './shopStore';
import SearchOverlay from './SearchOverlay';

// Search + account + wishlist + cart icons for the navbar. Hidden when the shop is switched off and the cart is empty.
export default function CartButton({ color }) {
  const { cart, wish, catalog, hydrated, token } = useShop();
  const [searching, setSearching] = useState(false);
  const close = useCallback(() => setSearching(false), []);
  const n = cartCount(cart);
  if (!hydrated || (catalog?.shopEnabled === false && !n && !token)) return null;
  const icon = { color, display: 'inline-flex', alignItems: 'center', position: 'relative', padding: '0.4rem', transition: 'transform .2s ease', background: 'none', border: 'none', cursor: 'pointer' };
  return (
    <div className="nav-icons" style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', marginRight: '0.35rem' }}>
      <button type="button" onClick={() => setSearching(true)} aria-label="Search products" title="Search" style={icon}>
        <Search size={22} />
      </button>
      <Link href="/account" aria-label={token ? 'My account' : 'Log in'} title={token ? 'My account' : 'Log in'} style={icon}>
        <User size={22} />
        {token && <span style={{ position: 'absolute', bottom: 4, right: 4, width: 8, height: 8, borderRadius: '50%', background: '#2D5A27', boxShadow: '0 0 0 2px #fff' }} />}
      </Link>
      <Link href="/wishlist" aria-label={`Wishlist, ${wish.length} items`} title="Wishlist" style={icon}>
        <Heart size={22} />
        {wish.length > 0 && (
          <span style={{ position: 'absolute', top: 0, right: -2, minWidth: 18, height: 18, padding: '0 4px', borderRadius: 999, background: '#C2273A', color: '#fff', fontSize: 11, fontWeight: 800, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: '"Inter", system-ui, sans-serif', lineHeight: 1 }}>
            {wish.length > 99 ? '99+' : wish.length}
          </span>
        )}
      </Link>
      <Link href="/cart" aria-label={`Cart, ${n} items`} title="Cart" style={icon}>
        <ShoppingBag size={23} />
        {n > 0 && (
          <span style={{ position: 'absolute', top: 0, right: -2, minWidth: 18, height: 18, padding: '0 4px', borderRadius: 999, background: 'var(--terracotta)', color: '#fff', fontSize: 11, fontWeight: 800, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: '"Inter", system-ui, sans-serif', lineHeight: 1 }}>
            {n > 99 ? '99+' : n}
          </span>
        )}
      </Link>
      <SearchOverlay open={searching} onClose={close} />
    </div>
  );
}
