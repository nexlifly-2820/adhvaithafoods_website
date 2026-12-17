'use client';
// For WhatsApp accounts: bring orders, addresses and wishlist from an older email login into this account (one time).
import { useState } from 'react';
import { Mail, Check } from 'lucide-react';
import { api, login } from './shopStore';
import { ui } from './ShopShell';

export default function LinkEmail({ onLinked }) {
  const [open, setOpen] = useState(false);
  const [step, setStep] = useState('email');
  const [email, setEmail] = useState('');
  const [code, setCode] = useState('');
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const [done, setDone] = useState(null);

  const send = async (e) => {
    e?.preventDefault(); setErr('');
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim())) { setErr('Please enter a valid email address.'); return; }
    setBusy(true);
    const { ok, data } = await api('auth/otp/send', { method: 'POST', body: { email: email.trim() } });
    setBusy(false);
    if (!ok) { setErr(data?.error || 'Could not send the code.'); return; }
    setStep('code');
  };

  const link = async (e) => {
    e.preventDefault(); setErr('');
    if (!/^\d{6}$/.test(code)) { setErr('Enter the 6-digit code from your email.'); return; }
    setBusy(true);
    const { ok, data } = await api('me/link-email', { method: 'POST', body: { email: email.trim(), otp: code } });
    setBusy(false);
    if (!ok || !data?.token) { setErr(data?.error || 'Could not link the account.'); return; }
    login(data.token, data.user);
    setDone(Number(data.moved) || 0);
    onLinked?.();
  };

  const box = { ...ui.card, marginTop: '1.25rem', padding: '1.1rem 1.25rem' };

  if (done !== null) {
    return (
      <div style={{ ...box, display: 'flex', gap: 12, alignItems: 'center' }}>
        <span style={{ width: 36, height: 36, borderRadius: '50%', background: '#DDF1E5', color: '#128C4A', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', flex: 'none' }}><Check size={18} /></span>
        <div style={ui.muted}><b style={{ color: 'var(--rich-brown)' }}>Email linked.</b> {done ? `${done} older order${done > 1 ? 's' : ''} moved here, ` : ''}with your saved addresses and wishlist. You can now log in with WhatsApp or that email in the app.</div>
      </div>
    );
  }

  if (!open) {
    return (
      <div style={{ ...box, display: 'flex', gap: 12, alignItems: 'center', flexWrap: 'wrap' }}>
        <span style={{ width: 36, height: 36, borderRadius: 10, background: 'rgba(139,94,60,0.1)', color: 'var(--rich-brown)', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', flex: 'none' }}><Mail size={18} /></span>
        <div style={{ flex: '1 1 220px', minWidth: 0 }}>
          <b style={{ fontFamily: '"Inter", system-ui, sans-serif', color: 'var(--rich-brown)' }}>Ordered before with an email?</b>
          <div style={ui.muted}>Link it once to see those orders, addresses and wishlist here.</div>
        </div>
        <button type="button" style={ui.btnOutline} onClick={() => setOpen(true)}>Link email</button>
      </div>
    );
  }

  return (
    <div style={box}>
      <b style={{ fontFamily: '"Inter", system-ui, sans-serif', color: 'var(--rich-brown)' }}>Link your older email account</b>
      {step === 'email' ? (
        <form onSubmit={send} style={{ display: 'flex', gap: '0.6rem', marginTop: '0.75rem', flexWrap: 'wrap' }}>
          <input style={{ ...ui.input, flex: '1 1 220px' }} type="email" autoComplete="email" placeholder="you@example.com" value={email} onChange={(e) => setEmail(e.target.value)} />
          <button style={ui.btn} disabled={busy}>{busy ? 'Sending…' : 'Send code'}</button>
        </form>
      ) : (
        <form onSubmit={link} style={{ marginTop: '0.75rem' }}>
          <p style={ui.muted}>We sent a 6-digit code to {email.trim()}. Check your inbox (and spam).</p>
          <div style={{ display: 'flex', gap: '0.6rem', marginTop: '0.6rem', flexWrap: 'wrap' }}>
            <input style={{ ...ui.input, flex: '1 1 160px', letterSpacing: '0.4em', textAlign: 'center' }} inputMode="numeric" maxLength={6} placeholder="••••••" value={code} onChange={(e) => setCode(e.target.value.replace(/\D/g, ''))} autoFocus />
            <button style={ui.btn} disabled={busy}>{busy ? 'Linking…' : 'Link account'}</button>
          </div>
          <button type="button" style={{ ...ui.link, marginTop: '0.6rem' }} onClick={() => { setStep('email'); setCode(''); }}>Change email</button>
        </form>
      )}
      {err && <p style={ui.error}>{err}</p>}
      <button type="button" style={{ ...ui.link, marginTop: '0.6rem', marginLeft: step === 'code' ? 16 : 0 }} onClick={() => { setOpen(false); setErr(''); }}>Not now</button>
    </div>
  );
}
