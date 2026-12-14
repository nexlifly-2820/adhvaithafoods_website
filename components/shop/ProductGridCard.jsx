'use client';
// Product card used on the Products page look-alike lists (wishlist): flower behind the bowl, name, pill, description, size/price/Add to cart.
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import AddToCart from './AddToCart';
import WishHeart from './WishHeart';
import { productHref } from './shopKit';
import LotusSvg from './LotusBg';
import NamePatternBg from './NamePatternBg';
import useTouchInView from './useTouchInView';

const DISPLAY_WEIGHT = 'min 250g - 2kg';

const CARD_BG_COLORS = [
  '#C0392B', // Vibrant Chilli Red
  '#D35400', // Warm Amber Ochre
  '#E67E22', // Golden Saffron / Turmeric
  '#2E7D32', // Rich Curry Green
  '#00838F', // Deep Peacock Teal
  '#8E24AA', // Royal Plum
];

function CardBackgroundDesign({ color, isHovered }) {
  // When not hovered: soft muted translucent warm beige/cream matching the user's reference
  // When hovered: vibrant spice color with dynamic rotation and scale

  return (
    <div
      className="product-card-mandala"
      style={{
        position: 'absolute',
        top: '50%',
        left: '50%',
        width: '310px',
        height: '310px',
        marginTop: '-155px',
        marginLeft: '-155px',
        pointerEvents: 'none',
        zIndex: 1,
        transition: 'transform 0.85s cubic-bezier(0.2, 0.9, 0.3, 1)',
        transform: isHovered ? 'scale(1.06)' : 'scale(1)',
      }}
    >
      <LotusSvg fit="card" mono light={isHovered} bloom={isHovered} style={{ opacity: isHovered ? 1 : 0.75, transition: 'opacity .45s ease' }} />
    </div>
  );
}

const getBustedUrl = (url) => {
  if (!url) return '/images/products/mango-pickle-real.jpg?v=20261022v2';
  if (url.startsWith('/images/')) {
    return url.includes('?') ? url : `${url}?v=20261022v2`;
  }
  return url;
};

export default function ProductGridCard({ product, index }) {
  const router = useRouter();
  const [isHovered, setIsHovered] = useState(false);
  const touchRef = useTouchInView(setIsHovered);
  const [imgSrc, setImgSrc] = useState(getBustedUrl(product.img));
  const bgColor = CARD_BG_COLORS[index % CARD_BG_COLORS.length];
  // Staggered floating wave delay so each card floats gently at its own pace
  const floatDelay = `${(index % 4) * 0.75}s`;

  useEffect(() => {
    setImgSrc(getBustedUrl(product.img));
  }, [product.img]);

  return (
    <div
      id={`product-${product.id}`}
      className="product-card-reveal product-grid-card"
      style={{
        position: 'relative',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        background: 'transparent',
        padding: '0 1rem 2.5rem 1rem',
        marginTop: '10px',
        animationDelay: `${Math.min(index, 8) * 0.06}s`,
        cursor: 'pointer',
      }}
      ref={touchRef}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      onClick={() => router.push(productHref(product))}
    >
      {/* Product Image Stage with Rolling Background Design */}
      <div
        className="product-stage"
        style={{
          position: 'relative',
          width: '100%',
          height: '240px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          marginBottom: '1.25rem',
          overflow: 'visible',
        }}
      >
        {/* Rolling Background Mandala Design */}
        <NamePatternBg name={product.name} color={bgColor} active={isHovered} />
        <CardBackgroundDesign color={bgColor} isHovered={isHovered} />

        {/* Wishlist heart (same wishlist as the app) */}
        <WishHeart product={product} />

        {/* Floating Jar/Packaging Container with Zoom-out on Hover */}
        <div
          className="product-floating-anim"
          style={{
            position: 'relative',
            zIndex: 2,
            animation: 'productFloat 3.8s ease-in-out infinite alternate',
            animationDelay: floatDelay,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <div
            className="product-img-wrap"
            style={{
              position: 'relative',
              width: '210px',
              height: '210px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              transition: 'transform 0.55s cubic-bezier(0.2, 0.9, 0.3, 1), filter 0.55s ease',
              transform: isHovered ? 'scale(0.98)' : 'scale(0.86)', // product a little smaller so the lotus frames it
              filter: isHovered
                ? 'drop-shadow(0 22px 28px rgba(0,0,0,0.36))'
                : 'drop-shadow(0 10px 16px rgba(0,0,0,0.2))',
            }}
          >
            <img
              src={imgSrc}
              alt={product.name}
              onError={() => {
                if (imgSrc !== getBustedUrl(product.fallbackImg) && product.fallbackImg) {
                  setImgSrc(getBustedUrl(product.fallbackImg));
                } else if (imgSrc !== getBustedUrl('/images/products/mango-pickle-real.jpg')) {
                  setImgSrc(getBustedUrl('/images/products/mango-pickle-real.jpg'));
                }
              }}
              style={{
                maxWidth: '100%',
                maxHeight: '100%',
                objectFit: 'contain',
                borderRadius: '16px',
              }}
            />
          </div>
        </div>
      </div>

      {/* Title */}
      <h3
        className="product-grid-title"
        style={{
          fontFamily: 'Playfair Display, serif',
          fontSize: '1.45rem',
          fontWeight: 900,
          color: '#111',
          textAlign: 'center',
          lineHeight: 1.2,
          marginBottom: '0.75rem',
          minHeight: '3.2rem',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          letterSpacing: '-0.01em',
        }}
      >
        <Link href={productHref(product)} onClick={(e) => e.stopPropagation()} style={{ color: 'inherit', textDecoration: 'none' }}>{product.name}</Link>
      </h3>

      {/* Stats Pill / Badge */}
      <div
        className="product-grid-pill"
        style={{
          backgroundColor: '#111',
          padding: '0.35rem 0.9rem',
          marginBottom: '1rem',
          borderRadius: '999px',
          display: 'inline-flex',
          alignItems: 'center',
          gap: '6px',
        }}
      >
        <span
          className="product-grid-pill-text"
          style={{
            fontFamily: '"Inter", system-ui, sans-serif',
            fontSize: '0.72rem',
            fontWeight: 800,
            color: '#fff',
            textTransform: 'uppercase',
            letterSpacing: '0.06em',
          }}
        >
          ✓ {product.badge || 'AUTHENTIC'} • {Array.isArray(product.variants) && product.variants.length ? product.variants.map((v) => v.label).join(' · ') : DISPLAY_WEIGHT}
        </span>
      </div>

      {/* Description */}
      <p
        className="product-grid-desc"
        style={{
          fontFamily: '"Inter", system-ui, sans-serif',
          fontSize: '0.88rem',
          fontWeight: 500,
          color: '#555',
          textAlign: 'center',
          lineHeight: 1.55,
          marginBottom: '0',
          flex: 1,
          maxWidth: '92%',
        }}
      >
        {product.desc}
      </p>

      {/* Size, price and Add to cart (same prices as the app) */}
      <AddToCart product={product} />
    </div>
  );
}


export const productGridCss = `@keyframes productFloat{0%{transform:translateY(0)}50%{transform:translateY(-9px)}100%{transform:translateY(2px)}}`;
