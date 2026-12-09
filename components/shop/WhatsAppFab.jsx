'use client';
// Floating "Chat on WhatsApp" button on every page (number from Admin → Website → Contact).
import { useEffect, useState } from 'react';
import { usePathname } from 'next/navigation';

export default function WhatsAppFab() {
  const path = usePathname() || '';
  const [num, setNum] = useState('');
  const [hint, setHint] = useState(false);

  useEffect(() => {
    let on = true;
    fetch('/api/web-data?doc_id=contact_web')
      .then((r) => (r.ok ? r.json() : null))
      .then((j) => {
        const d = j?.data?.data || j?.data || {};
        const raw = String(d.whatsapp || d.phone || '').replace(/\D/g, '');
        if (on && raw.length >= 10) setNum(raw.length === 10 ? `91${raw}` : raw);
      })
      .catch(() => {});
    const t = setTimeout(() => setHint(true), 6000);
    const t2 = setTimeout(() => setHint(false), 14000);
    return () => { on = false; clearTimeout(t); clearTimeout(t2); };
  }, []);

  // keep out of the way of checkout and the admin pages
  if (!num || path.startsWith('/checkout') || path.startsWith('/dashboard') || path.startsWith('/website')) return null;
  const lifted = path.startsWith('/products/') || path.startsWith('/combo-box');
  const text = encodeURIComponent(path.startsWith('/products/') ? `Hi! I have a question about ${document.title.split('|')[0].trim()}` : 'Hi! I have a question about Ambhujakshi products');

  return (
    <>
      <a href={`https://wa.me/${num}?text=${text}`} target="_blank" rel="noopener noreferrer" aria-label="Chat with us on WhatsApp" className={`wa-fab${lifted ? ' up' : ''}`}>
        {hint && <span className="wa-hint">Questions? Chat with us</span>}
        <svg viewBox="0 0 32 32" width="30" height="30" aria-hidden="true"><path fill="#fff" d="M16 3C9 3 3.3 8.6 3.3 15.6c0 2.2.6 4.4 1.7 6.3L3 29l7.3-1.9c1.8 1 3.8 1.5 5.8 1.5 7 0 12.7-5.7 12.7-12.6S23 3 16 3zm0 23.1c-1.9 0-3.7-.5-5.3-1.4l-.4-.2-4.3 1.1 1.2-4.2-.3-.4a10.4 10.4 0 0 1-1.6-5.5C5.3 9.8 10.1 5 16 5s10.7 4.8 10.7 10.6S21.9 26.1 16 26.1zm5.9-7.9c-.3-.2-1.9-.9-2.2-1s-.5-.2-.7.2-.8 1-1 1.2-.4.2-.7.1a8.7 8.7 0 0 1-4.3-3.8c-.3-.6.3-.5.9-1.7.1-.2 0-.4 0-.5l-1-2.4c-.3-.6-.5-.5-.7-.5h-.6c-.2 0-.6.1-.9.4s-1.2 1.1-1.2 2.7 1.2 3.2 1.4 3.4 2.4 3.6 5.7 5c2.1.9 2.9 1 4 .8.6-.1 1.9-.8 2.2-1.5s.3-1.4.2-1.5-.3-.2-.6-.3z"/></svg>
      </a>
      <style>{`
        .wa-fab{position:fixed;right:20px;bottom:20px;z-index:1500;width:58px;height:58px;border-radius:50%;background:#25D366;display:flex;align-items:center;justify-content:center;box-shadow:0 12px 28px -8px rgba(37,211,102,.75),0 4px 10px rgba(0,0,0,.15);transition:transform .2s}
        .wa-fab:hover{transform:scale(1.07)}
        .wa-fab:before{content:'';position:absolute;inset:0;border-radius:50%;background:#25D366;opacity:.45;animation:wapulse 2.4s ease-out infinite;z-index:-1}
        @keyframes wapulse{0%{transform:scale(1);opacity:.45}100%{transform:scale(1.6);opacity:0}}
        .wa-hint{position:absolute;right:68px;white-space:nowrap;background:#fff;color:#1f2d1a;font:700 .82rem "Inter",system-ui,sans-serif;padding:.5rem .8rem;border-radius:12px;box-shadow:0 8px 20px rgba(0,0,0,.15);animation:wahint .3s ease}
        @keyframes wahint{from{opacity:0;transform:translateX(8px)}to{opacity:1;transform:none}}
        @media (max-width:860px){.wa-fab.up{bottom:92px}.wa-fab{width:52px;height:52px;right:14px}.wa-hint{display:none}}
        @media (prefers-reduced-motion:reduce){.wa-fab:before{animation:none}}
      `}</style>
    </>
  );
}
