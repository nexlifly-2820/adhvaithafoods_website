'use client';
// Lotus behind the product bowl — "Ambhujakshi" means lotus-eyed. Almond (eye-shaped) petals in three
// layers, tinted from the product's colour, with two lotus leaves and a gold centre.
// active: full colour (hover / always-on cards). bloom: petals open a little wider.

const MUTED = { back: '#EFE6D8', mid: '#E7DDCF', front: '#DDD0BE', vein: '#F7F1E8', leaf: '#DCD1C0', leafVein: '#EDE5D8', gold: '#E2D3B8' };

const BASE_X = 120;
const BASE_Y = 152;
const ORIGIN = `${BASE_X}px ${BASE_Y}px`;

// almond petal standing on the base point, pointing up (length L, half-width W)
const petal = (L, W) =>
  `M ${BASE_X} ${BASE_Y} C ${BASE_X - W} ${BASE_Y - L * 0.25}, ${BASE_X - W * 0.9} ${BASE_Y - L * 0.78}, ${BASE_X} ${BASE_Y - L} C ${BASE_X + W * 0.9} ${BASE_Y - L * 0.78}, ${BASE_X + W} ${BASE_Y - L * 0.25}, ${BASE_X} ${BASE_Y} Z`;

const BACK = [-90, -60, -30, 0, 30, 60, 90];
const MID = [-75, -45, -15, 15, 45, 75];
const FRONT = [-30, 0, 30];

export default function LotusSvg({ color = '#C0392B', active = true, bloom = false, className, style }) {
  const c = active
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
  const rot = (a) => ({ transform: `rotate(${a * spread}deg)`, transformOrigin: ORIGIN, transition: t });

  return (
    <svg viewBox="0 0 240 240" width="100%" height="100%" className={className} style={{ overflow: 'visible', ...style }} aria-hidden="true">
      {/* lotus leaves */}
      <g style={{ transition: 'fill .45s ease' }}>
        <path d={`M ${BASE_X - 14} ${BASE_Y + 12} C ${BASE_X - 60} ${BASE_Y - 4}, ${BASE_X - 104} ${BASE_Y + 10}, ${BASE_X - 112} ${BASE_Y + 32} C ${BASE_X - 78} ${BASE_Y + 46}, ${BASE_X - 34} ${BASE_Y + 40}, ${BASE_X - 14} ${BASE_Y + 12} Z`} fill={c.leaf} />
        <path d={`M ${BASE_X - 14} ${BASE_Y + 12} C ${BASE_X - 54} ${BASE_Y + 20}, ${BASE_X - 86} ${BASE_Y + 26}, ${BASE_X - 108} ${BASE_Y + 32}`} stroke={c.leafVein} strokeWidth="1.5" fill="none" />
        <path d={`M ${BASE_X + 14} ${BASE_Y + 12} C ${BASE_X + 60} ${BASE_Y - 4}, ${BASE_X + 104} ${BASE_Y + 10}, ${BASE_X + 112} ${BASE_Y + 32} C ${BASE_X + 78} ${BASE_Y + 46}, ${BASE_X + 34} ${BASE_Y + 40}, ${BASE_X + 14} ${BASE_Y + 12} Z`} fill={c.leaf} />
        <path d={`M ${BASE_X + 14} ${BASE_Y + 12} C ${BASE_X + 54} ${BASE_Y + 20}, ${BASE_X + 86} ${BASE_Y + 26}, ${BASE_X + 108} ${BASE_Y + 32}`} stroke={c.leafVein} strokeWidth="1.5" fill="none" />
      </g>
      {/* back petals */}
      {BACK.map((a) => (
        <path key={`b${a}`} d={petal(118, 27)} fill={c.back} style={rot(a)} />
      ))}
      {/* middle petals with a soft centre vein */}
      {MID.map((a) => (
        <g key={`m${a}`} style={rot(a)}>
          <path d={petal(100, 22)} fill={c.mid} style={{ transition: 'fill .45s ease' }} />
          <path d={`M ${BASE_X} ${BASE_Y - 8} Q ${BASE_X + 2} ${BASE_Y - 50} ${BASE_X} ${BASE_Y - 86}`} stroke={c.vein} strokeWidth="1.6" fill="none" opacity=".8" />
        </g>
      ))}
      {/* front petals */}
      {FRONT.map((a) => (
        <path key={`f${a}`} d={petal(78, 18)} fill={c.front} style={rot(a)} />
      ))}
      {/* gold centre */}
      <g fill={c.gold} style={{ transition: 'fill .45s ease' }}>
        <circle cx={BASE_X} cy={BASE_Y - 70} r="4.5" />
        <circle cx={BASE_X - 11} cy={BASE_Y - 63} r="3" />
        <circle cx={BASE_X + 11} cy={BASE_Y - 63} r="3" />
      </g>
    </svg>
  );
}
