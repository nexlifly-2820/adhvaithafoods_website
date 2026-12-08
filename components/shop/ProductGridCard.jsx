'use client';
// Product card used on the Products page look-alike lists (wishlist): flower behind the bowl, name, pill, description, size/price/Add to cart.
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import AddToCart from './AddToCart';
import WishHeart from './WishHeart';
import { productHref } from './shopKit';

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
  const petalFill = isHovered ? color : '#E7DDCF';
  const petalOpacity = isHovered ? 0.98 : 0.65;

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
        transform: isHovered ? 'rotate(180deg) scale(1.08)' : 'rotate(0deg) scale(1)',
      }}
    >
      <svg viewBox="0 0 240 240" width="100%" height="100%" style={{ overflow: 'visible' }}>
        <g fill={petalFill} style={{ transition: 'fill 0.4s ease, opacity 0.4s ease', opacity: petalOpacity }}>
          {/* 16 Organic Rounded Petals matching Brar\'s silhouette */}
          {[0, 22.5, 45, 67.5, 90, 112.5, 135, 157.5, 180, 202.5, 225, 247.5, 270, 292.5, 315, 337.5].map((deg) => (
            <path
              key={`petal-${deg}`}
              d="M 120 12 C 132 12, 142 58, 120 74 C 98 58, 108 12, 120 12 Z"
              transform={`rotate(${deg} 120 120)`}
            />
          ))}
          {/* Interleaved secondary diamond flares */}
          {[11.25, 33.75, 56.25, 78.75, 101.25, 123.75, 146.25, 168.75, 191.25, 213.75, 236.25, 258.75, 281.25, 303.75, 326.25, 348.75].map((deg) => (
            <polygon
              key={`flare-${deg}`}
              points="120,28 129,82 120,72 111,82"
              transform={`rotate(${deg} 120 120)`}
            />
          ))}
          {/* Center disk */}
          <circle cx="120" cy="120" r="68" fill={petalFill} />
          {/* Inner decorative dotted ring */}
          <circle cx="120" cy="120" r="102" fill="none" stroke="#FFFFFF" strokeWidth="2" strokeDasharray="4 6" opacity={isHovered ? 0.7 : 0.35} />
        </g>
      </svg>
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
              transform: isHovered ? 'scale(1.14)' : 'scale(1)',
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
