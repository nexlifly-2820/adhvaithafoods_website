'use client';
import { useEffect, useRef } from 'react';

// Phones have no hover: on touch screens, turn the card's "hover" look on while the card is mostly in view.
export default function useTouchInView(setActive, threshold = 0.6) {
  const ref = useRef(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || typeof window === 'undefined' || !window.matchMedia) return undefined;
    if (!window.matchMedia('(hover: none)').matches || !('IntersectionObserver' in window)) return undefined;
    const io = new IntersectionObserver(([e]) => setActive(e.isIntersecting && e.intersectionRatio >= threshold), { threshold: [0, threshold, 1] });
    io.observe(el);
    return () => io.disconnect();
  }, [setActive, threshold]);
  return ref;
}
