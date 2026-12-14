'use client';
// Hover panel behind a product card: fills with the product's colour and shows the product name
// repeated in big faint letters, rows sliding in opposite directions. Sits behind the lotus and the bowl.

export default function NamePatternBg({ name = '', color = '#B8321F', active = false }) {
  const word = `${String(name).toUpperCase()} · `;
  const line = word.repeat(Math.max(4, Math.ceil(60 / Math.max(word.length, 1))));
  return (
    <div className={`npb${active ? ' on' : ''}`} style={{ '--npb': color }} aria-hidden="true">
      <div className="npb-rows">
        {Array.from({ length: 9 }, (_, i) => (
          <div key={i} className="npb-row" style={{ animationDirection: i % 2 ? 'reverse' : 'normal', animationDuration: `${16 + (i % 3) * 3}s` }}>
            <span>{line}</span>
            <span>{line}</span>
          </div>
        ))}
      </div>
      <style>{`
        .npb{position:absolute;left:4px;right:4px;top:-24px;bottom:-16px;border-radius:26px;overflow:hidden;pointer-events:none;z-index:0;
          background:var(--npb);opacity:0;transform:scale(.97);transition:opacity .35s ease, transform .45s cubic-bezier(.2,.9,.3,1)}
        .npb.on{opacity:1;transform:scale(1)}
        .npb-rows{position:absolute;inset:-35%;display:flex;flex-direction:column;justify-content:center;gap:2px;transform:rotate(-12deg)}
        .npb-row{display:flex;white-space:nowrap;width:max-content;animation:npbSlide 18s linear infinite;animation-play-state:paused}
        .npb.on .npb-row{animation-play-state:running}
        .npb-row span{font-family:'Lilita One','Bebas Neue',sans-serif;font-size:34px;line-height:1.05;letter-spacing:.02em;color:rgba(255,255,255,.17);padding-right:.4em}
        @keyframes npbSlide{from{transform:translateX(0)}to{transform:translateX(-50%)}}
        @media (prefers-reduced-motion:reduce){.npb-row{animation:none}}
      `}</style>
    </div>
  );
}
