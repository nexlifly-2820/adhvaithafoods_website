'use client';
// "Continue with WhatsApp" — customer sends a login code to our WhatsApp number and is logged in.
// On/off and mode are set in Admin › App › WhatsApp Login.
import { useEffect, useRef, useState } from 'react';
import { api, login } from './shopStore';
import { ui } from './ShopShell';

const GREEN = '#128C4A';
const QR_LIB = 'https://cdn.jsdelivr.net/npm/qrcode-generator@1.4.4/qrcode.js';

function WaIcon({ size = 18 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm0 18.2a8.2 8.2 0 0 1-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2Zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.3-.4.3-.4.7-1.4.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.7 11.8 11.8 0 0 0 4.5 4c1.7.7 2.3.8 3.2.6.5-.1 1.5-.6 1.7-1.2.2-.6.2-1.1.2-1.2-.1-.1-.3-.2-.6-.3Z" />
    </svg>
  );
}

function loadQrLib() {
  if (typeof window === 'undefined') return Promise.reject();
  if (window.qrcode) return Promise.resolve(window.qrcode);
  return new Promise((res, rej) => {
    const s = document.createElement('script');
    s.src = QR_LIB; s.async = true;
    s.onload = () => (window.qrcode ? res(window.qrcode) : rej());
    s.onerror = rej;
    document.head.appendChild(s);
  });
}

function Qr({ text }) {
  const [svg, setSvg] = useState('');
  useEffect(() => {
    let live = true;
    loadQrLib().then((qrcode) => {
      const q = qrcode(0, 'M'); q.addData(text); q.make();
      if (live) setSvg(q.createSvgTag({ cellSize: 4, margin: 2, scalable: true }));
    }).catch(() => {});
    return () => { live = false; };
  }, [text]);
  if (!svg) return <div style={{ width: 150, height: 150, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 12, color: '#8a7563' }}>Loading…</div>;
  return <div style={{ width: 150, height: 150 }} dangerouslySetInnerHTML={{ __html: svg }} />;
}

// undefined = still loading, null = WhatsApp login switched off (or server not reachable)
export function useWhatsAppConfig() {
  const [cfg, setCfg] = useState(undefined);
  useEffect(() => {
    api('auth/login-config').then(({ ok, data }) => {
      const wa = data?.whatsapp;
      setCfg(ok && wa && wa.enabled !== false ? { mode: wa.mode || 'wa_verify' } : null);
    });
  }, []);
  return cfg;
}

/** What to show for the logged-in customer: their email, or their WhatsApp number. */
export function accountLabel(user) {
  if (user?.email) return user.email;
  const p = String(user?.phone || '').replace(/\D/g, '');
  if (p.length === 12 && p.startsWith('91')) return `+91 ${p.slice(2, 7)} ${p.slice(7)}`;
  return p ? `+${p}` : '';
}

export function WhatsAppButton({ onClick }) {
  return (
    <button type="button" onClick={onClick} style={{ ...ui.btn, background: GREEN, borderColor: GREEN, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8 }}>
      <WaIcon /> Continue with WhatsApp
    </button>
  );
}

export default function WhatsAppLogin({ mode = 'wa_verify', onCancel, cancelLabel = 'Use email instead' }) {
  const [s, setS] = useState(null); // {session, secret, code, link}
  const [left, setLeft] = useState(600);
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);
  const [mobile, setMobile] = useState(false);
  const [phone, setPhone] = useState('');
  const [otp, setOtp] = useState('');
  const checking = useRef(false);

  useEffect(() => { setMobile(/Android|iPhone|iPad|iPod/i.test(navigator.userAgent) || window.innerWidth < 700); }, []);

  const start = async () => {
    setErr(''); setBusy(true);
    const { ok, data } = await api('auth/wa/start', { method: 'POST', body: {} });
    setBusy(false);
    if (!ok || !data?.session) { setErr(data?.error || 'Could not start WhatsApp login. Please try again.'); return; }
    setS(data); setLeft(data.expiresIn || 600);
    if (/Android|iPhone|iPad|iPod/i.test(navigator.userAgent)) window.location.href = data.link;
  };

  useEffect(() => { if (mode === 'wa_verify') start(); }, [mode]); // eslint-disable-line react-hooks/exhaustive-deps

  const check = async () => {
    if (!s || checking.current) return;
    checking.current = true;
    const { data } = await api('auth/wa/status', { method: 'POST', body: { session: s.session, secret: s.secret } });
    checking.current = false;
    if (data?.status === 'verified' && data.token) login(data.token, data.user || {});
    else if (['expired', 'used', 'invalid'].includes(data?.status)) { setS(null); setErr('This code expired. Get a new code.'); }
  };

  useEffect(() => {
    if (!s || mode !== 'wa_verify') return;
    const t = setInterval(() => { setLeft((v) => Math.max(0, v - 2.5)); check(); }, 2500);
    const vis = () => { if (document.visibilityState === 'visible') check(); };
    document.addEventListener('visibilitychange', vis);
    return () => { clearInterval(t); document.removeEventListener('visibilitychange', vis); };
  }, [s]); // eslint-disable-line react-hooks/exhaustive-deps

  const sendOtp = async (e) => {
    e.preventDefault(); setErr('');
    const p = phone.replace(/\D/g, '');
    if (!/^[6-9]\d{9}$/.test(p)) { setErr('Enter a valid 10-digit mobile number.'); return; }
    setBusy(true);
    const { ok, data } = await api('auth/wa/otp/send', { method: 'POST', body: { phone: p } });
    setBusy(false);
    if (!ok) { setErr(data?.error || 'Could not send the code.'); return; }
    setS(data);
  };
  const verifyOtp = async (e) => {
    e.preventDefault(); setErr('');
    if (!/^\d{6}$/.test(otp)) { setErr('Enter the 6-digit code from WhatsApp.'); return; }
    setBusy(true);
    const { ok, data } = await api('auth/wa/otp/verify', { method: 'POST', body: { session: s.session, secret: s.secret, otp } });
    setBusy(false);
    if (!ok || !data?.token) { setErr(data?.error || 'Wrong code, please try again.'); return; }
    login(data.token, data.user || {});
  };

  const mm = Math.floor(left / 60), ss = String(Math.floor(left % 60)).padStart(2, '0');
  const box = { background: '#fff', border: '1px solid #EADCC4', borderRadius: 12, padding: 14 };
  const back = <button type="button" style={{ ...ui.link, marginTop: 12 }} onClick={onCancel}>{cancelLabel}</button>;

  if (mode === 'wa_otp') {
    return (
      <div style={{ textAlign: 'left' }}>
        {!s ? (
          <form onSubmit={sendOtp} style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            <p style={ui.muted}>Enter your WhatsApp number to get a login code.</p>
            <input style={ui.input} inputMode="numeric" maxLength={10} placeholder="10-digit mobile number" value={phone} onChange={(e) => setPhone(e.target.value.replace(/\D/g, ''))} />
            <button style={{ ...ui.btn, background: GREEN, borderColor: GREEN }} disabled={busy}>{busy ? 'Sending…' : 'Send code on WhatsApp'}</button>
          </form>
        ) : (
          <form onSubmit={verifyOtp} style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            <p style={ui.muted}>Enter the 6-digit code we sent on WhatsApp.</p>
            <input style={{ ...ui.input, letterSpacing: '0.5em', textAlign: 'center', fontSize: '1.3rem' }} inputMode="numeric" maxLength={6} value={otp} onChange={(e) => setOtp(e.target.value.replace(/\D/g, ''))} autoFocus />
            <button style={{ ...ui.btn, background: GREEN, borderColor: GREEN }} disabled={busy}>{busy ? 'Checking…' : 'Verify & continue'}</button>
            <button type="button" style={ui.link} onClick={() => { setS(null); setOtp(''); }}>Change number / resend</button>
          </form>
        )}
        {err && <p style={ui.error}>{err}</p>}
        <div style={{ textAlign: 'center' }}>{back}</div>
      </div>
    );
  }

  return (
    <div style={{ textAlign: 'left' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 12 }}>
        <span style={{ width: 36, height: 36, borderRadius: 10, background: '#DDF1E5', color: GREEN, display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}><WaIcon size={20} /></span>
        <strong style={{ fontSize: '1.05rem' }}>Continue with WhatsApp</strong>
      </div>
      {!s ? (
        <>
          <p style={ui.muted}>{busy ? 'Getting your login code…' : 'We will open WhatsApp with a login code. Just tap Send.'}</p>
          {!busy && <button type="button" style={{ ...ui.btn, background: GREEN, borderColor: GREEN, width: '100%', marginTop: 12 }} onClick={start}>Get a new code</button>}
        </>
      ) : (
        <div style={{ display: 'flex', gap: 18, alignItems: 'center', flexWrap: 'wrap' }}>
          <div style={{ flex: '1 1 200px', minWidth: 0 }}>
            <ol style={{ ...ui.muted, paddingLeft: 18, margin: '0 0 12px', lineHeight: 1.8 }}>
              {mobile ? (<><li>WhatsApp opens with the code typed</li><li>Tap Send</li><li>Come back here — you will be logged in</li></>)
                : (<><li>Scan the code with your phone camera</li><li>WhatsApp opens with the message typed</li><li>Tap Send — this page logs you in</li></>)}
            </ol>
            <div style={{ ...box, textAlign: 'center' }}>
              <div style={{ fontSize: 12, color: '#6B5545' }}>Your login code</div>
              <div style={{ fontSize: '1.5rem', letterSpacing: '0.3em', fontWeight: 600 }}>{s.code}</div>
              <div style={{ fontSize: 12, color: GREEN, marginTop: 4 }}>Waiting for your message · {mm}:{ss}</div>
            </div>
            <a href={s.link} target="_blank" rel="noopener noreferrer" style={{ ...ui.btn, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, marginTop: 12, background: '#fff', color: GREEN, borderColor: GREEN, textDecoration: 'none' }}>
              <WaIcon /> {mobile ? 'Open WhatsApp again' : 'Open WhatsApp on this computer'}
            </a>
          </div>
          {!mobile && <div style={{ ...box, padding: 8, margin: '0 auto' }}><Qr text={s.link} /><div style={{ fontSize: 11, color: '#6B5545', textAlign: 'center' }}>Scan with phone</div></div>}
        </div>
      )}
      {err && <p style={ui.error}>{err}</p>}
      <div style={{ textAlign: 'center' }}>{back}</div>
    </div>
  );
}
