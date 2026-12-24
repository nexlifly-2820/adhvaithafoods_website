'use client';
import { useId } from 'react';
// Lotus behind the product bowl — "Ambhujakshi" means lotus-eyed. Almond (eye-shaped) petals in three
// layers, tinted from the product's colour, with two lotus leaves and a gold centre.
// The viewBox is zoomed in (~1.3x) so the lotus sits larger than the bowl; overflow stays visible.
// active: full colour (hover / always-on cards). bloom: petals open a little wider.
// line: rose-pink petals (soft colour from the base to the tip) with gold edges, for a coloured card
//       (light = deeper pink with maroon edges, for pale colours).
// opening: the lotus opens petal by petal when it first appears (product page).

const MUTED = { back: '#EFE6D8', mid: '#E7DDCF', front: '#DDD0BE', vein: '#F7F1E8', leaf: '#DCD1C0', leafVein: '#EDE5D8', gold: '#E2D3B8' };

const BASE_X = 120;
const BASE_Y = 158;

// almond petal standing on the base point, pointing up (length L, half-width W)
const petal = (L, W) =>
  `M ${BASE_X} ${BASE_Y} C ${BASE_X - W} ${BASE_Y - L * 0.25}, ${BASE_X - W * 0.9} ${BASE_Y - L * 0.78}, ${BASE_X} ${BASE_Y - L} C ${BASE_X + W * 0.9} ${BASE_Y - L * 0.78}, ${BASE_X + W} ${BASE_Y - L * 0.25}, ${BASE_X} ${BASE_Y} Z`;

const BACK = [-86, -57, -28, 0, 28, 57, 86];
const MID = [-80, -48, -16, 16, 48, 80];
const FRONT = [-30, 0, 30];

// fit: 'large' (zoomed, for the big product-page hero) or 'card' (fits inside product grid cards without spilling out).
const OPEN_CSS = `
@keyframes ltOpen{0%{transform:rotate(calc(var(--a) * .05)) scale(.35);opacity:0}30%{opacity:1}100%{transform:rotate(var(--a)) scale(1);opacity:1}}
@keyframes ltDot{0%{transform:scale(0);opacity:0}70%{transform:scale(1.25)}100%{transform:scale(1);opacity:1}}
.lt-open .lt-p{animation:ltOpen 1.25s cubic-bezier(.22,.9,.28,1) var(--d) both}
.lt-open .lt-c{transform-box:fill-box;transform-origin:50% 50%;animation:ltDot .55s ease-out .95s both}
@media (prefers-reduced-motion:reduce){.lt-open .lt-p,.lt-open .lt-c{animation:none}}
`;
const VIEWBOX = { large: '28 20 184 184', card: '0 -10 240 240' };

export default function LotusSvg({ color = '#C0392B', active = true, bloom = false, mono = false, light = false, line = false, opening = false, fit = 'large', className, style }) {
  // mono: soft pink lotus without leaves (used on the product cards)
  // light: cream/white lotus for coloured backgrounds (card hover)
  const gid = 'lt' + useId().replace(/[^a-zA-Z0-9_-]/g, '');
  // petal colours: [tip, base] for the back, middle and front rows
  const G = line
    ? (light
      ? { back: ['rgba(255, 214, 226, 0.75)', 'rgba(232, 128, 160, 0.55)'], mid: ['rgba(255, 196, 214, 0.85)', 'rgba(220, 92, 134, 0.7)'], front: ['rgba(255, 182, 204, 0.95)', 'rgba(196, 58, 104, 0.9)'] }
      : { back: ['rgba(255, 214, 226, 0.64)', 'rgba(236, 140, 172, 0.44)'], mid: ['rgba(255, 198, 216, 0.84)', 'rgba(228, 104, 146, 0.64)'], front: ['rgba(255, 184, 206, 0.94)', 'rgba(208, 70, 118, 0.84)'] })
    : null;
  const c = line
    ? { back: `url(#${gid}b)`, mid: `url(#${gid}m)`, front: `url(#${gid}f)`, stroke: light ? 'rgba(122, 20, 38, 0.5)' : 'rgba(250, 222, 150, 0.85)', gold: light ? '#B8860B' : '#F6D57A' }
    : mono && light
    ? { back: 'rgba(255, 248, 236, 0.22)', mid: 'rgba(255, 248, 236, 0.40)', front: 'rgba(255, 248, 236, 0.62)', vein: 'rgba(255,255,255,.5)', leaf: '#2F7A4D', leafVein: '#6DB387', gold: '#F6D57A' }
    : mono
    ? {
        // soft pink lotus (see-through) — reads well on every product page colour
        back: 'rgba(247, 190, 206, 0.45)',
        mid: 'rgba(236, 128, 160, 0.70)',
        front: 'rgba(214, 80, 120, 0.92)',
        vein: 'rgba(255, 235, 242, 0.7)',
        leaf: '#2F7A4D',
        leafVein: '#6DB387',
        gold: '#E7B53C',
      }
    : active
    ? {
        back: `color-mix(in srgb, ${color} 42%, #fff)`,
        mid: color,
        front: `color-mix(in srgb, ${color} 78%, #000)`,
        vein: `color-mix(in srgb, ${color} 20%, #fff)`,
        leaf: '#2F7A4D',
        leafVein: '#6DB387',
        gold: '#E7B53C',
      }
    : MUTED;
  const spread = bloom ? 1.12 : 1;
  const t = 'transform .9s cubic-bezier(.2,.8,.2,1), fill .45s ease';
  // each petal turns around its own base point (bottom-centre of its box)
  const rot = (a) => ({ transform: `rotate(${a * spread}deg)`, transformBox: 'fill-box', transformOrigin: '50% 100%', transition: t });
  // opening: each petal starts closed and turns out to its place; centre petals first, outer ones last
  const open = (a, base) => (opening ? { '--a': `${a * spread}deg`, '--d': `${base + Math.abs(a) * 2.2}ms` } : null);
  const pc = opening ? 'lt-p' : undefined;
  const edge = line ? { stroke: c.stroke, strokeWidth: 1.5, vectorEffect: 'non-scaling-stroke' } : null;

  return (
    <svg viewBox={VIEWBOX[fit] || VIEWBOX.large} width="100%" height="100%" className={[className, opening && 'lt-open'].filter(Boolean).join(' ') || undefined} style={{ overflow: 'visible', ...style }} aria-hidden="true">
      {opening && <style>{OPEN_CSS}</style>}
      {G && (
        <defs>
          {[['b', G.back], ['m', G.mid], ['f', G.front]].map(([k, [tip, base]]) => (
            <linearGradient key={k} id={`${gid}${k}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor={tip} />
              <stop offset="1" stopColor={base} />
            </linearGradient>
          ))}
        </defs>
      )}
      {/* back petals */}
      {BACK.map((a) => (
        <path key={`b${a}`} className={pc} d={petal(150, 32)} style={{ ...rot(a), fill: c.back, ...edge, ...open(a, 0) }} />
      ))}
      {/* lotus leaves — drawn over the outer petals so they always show */}
      {!mono && !line && (
      <g style={{ transition: 'fill .45s ease' }}>
        <path d={`M ${BASE_X - 2} ${BASE_Y + 10} C ${BASE_X - 60} ${BASE_Y - 6}, ${BASE_X - 156} ${BASE_Y + 8}, ${BASE_X - 168} ${BASE_Y + 30} C ${BASE_X - 116} ${BASE_Y + 44}, ${BASE_X - 34} ${BASE_Y + 38}, ${BASE_X - 2} ${BASE_Y + 10} Z`} style={{ fill: c.leaf }} />
        <path d={`M ${BASE_X - 2} ${BASE_Y + 10} C ${BASE_X - 54} ${BASE_Y + 18}, ${BASE_X - 130} ${BASE_Y + 24}, ${BASE_X - 162} ${BASE_Y + 30}`} style={{ stroke: c.leafVein }} strokeWidth="1.5" fill="none" />
        <path d={`M ${BASE_X + 2} ${BASE_Y + 10} C ${BASE_X + 60} ${BASE_Y - 6}, ${BASE_X + 156} ${BASE_Y + 8}, ${BASE_X + 168} ${BASE_Y + 30} C ${BASE_X + 116} ${BASE_Y + 44}, ${BASE_X + 34} ${BASE_Y + 38}, ${BASE_X + 2} ${BASE_Y + 10} Z`} style={{ fill: c.leaf }} />
        <path d={`M ${BASE_X + 2} ${BASE_Y + 10} C ${BASE_X + 54} ${BASE_Y + 18}, ${BASE_X + 130} ${BASE_Y + 24}, ${BASE_X + 162} ${BASE_Y + 30}`} style={{ stroke: c.leafVein }} strokeWidth="1.5" fill="none" />
      </g>
      )}
      {/* middle petals with a soft centre vein */}
      {MID.map((a) => (
        <g key={`m${a}`} className={pc} style={{ ...rot(a), ...open(a, 230) }}>
          <path d={petal(128, 27)} style={{ fill: c.mid, transition: 'fill .45s ease', ...edge }} />
          {!mono && !line && <path d={`M ${BASE_X} ${BASE_Y - 10} Q ${BASE_X + 2} ${BASE_Y - 64} ${BASE_X} ${BASE_Y - 112}`} style={{ stroke: c.vein }} strokeWidth="1.6" fill="none" opacity=".8" />}
        </g>
      ))}
      {/* front petals */}
      {FRONT.map((a) => (
        <path key={`f${a}`} className={pc} d={petal(100, 22)} style={{ ...rot(a), fill: c.front, ...edge, ...open(a, 470) }} />
      ))}
      {/* gold centre */}
      <g className={opening ? 'lt-c' : undefined} style={{ fill: c.gold, transition: 'fill .45s ease' }}>
        <circle cx={BASE_X} cy={BASE_Y - 92} r="4.5" />
        <circle cx={BASE_X - 11} cy={BASE_Y - 85} r="3" />
        <circle cx={BASE_X + 11} cy={BASE_Y - 85} r="3" />
      </g>
    </svg>
  );
}
