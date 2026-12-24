'use client';
// Shared helpers for the shop pages: product links, the website product list, bundles, shop settings.
import { useEffect, useState } from 'react';
import { api, bumpShop } from './shopStore';

export const slugify = (s) => String(s || '').toLowerCase().normalize('NFKD').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 80);
export const productHref = (p) => `/products/${slugify(p?.name)}`;
const norm = (s) => String(s || '').toLowerCase().replace(/[^a-z0-9]/g, '');
export const FALLBACK_IMG = '/images/products/mango-pickle-real.jpg';

// ---- website products (same list the Products page shows) ----
let webPromise = null;
let webCache = null;
export function loadWebProducts() {
  if (webCache) return Promise.resolve(webCache);
  if (!webPromise) {
    webPromise = fetch('/api/web-products', { cache: 'no-store' })
      .then((r) => (r.ok ? r.json() : []))
      .then((list) => {
        webCache = (Array.isArray(list) ? list : []).map((p) => {
          const name = p.productName || p.name || '';
          const img = (Array.isArray(p.images) && p.images[0]) || p.img || p.image_url || FALLBACK_IMG;
          return { ...p, name, img, desc: p.productDescription || p.desc || p.description || '' };
        }).filter((p) => p.name);
        return webCache;
      })
      .catch(() => { webPromise = null; return []; });
  }
  return webPromise;
}
export function useWebProducts() {
  useEffect(() => { loadSiteContent(); }, []);
  const [list, setList] = useState(webCache);
  useEffect(() => { let on = true; loadWebProducts().then((l) => on && setList(l)); return () => { on = false; }; }, []);
  return list;
}

/** A real website photo for a product name (app pictures don't exist on the website). */
// Transparent "bowl" photos for banners/cards. Add one line per product: 'product-slug': '/images/cutouts/file.png'

// ---------- Website & App content from the admin (Admin → Website & App Content) ----------
// Only what the admin changed comes back; everything else keeps the built-in words and pictures.
let siteContent = { sections: {}, bowls: {} };
let sitePromise = null;
const siteListeners = new Set();
export function loadSiteContent() {
  if (!sitePromise && typeof window !== 'undefined') {
    sitePromise = api('shop/site-content').then(({ ok, data }) => {
      if (ok && data) { siteContent = { sections: data.sections || {}, bowls: data.bowls || {} }; siteListeners.forEach((l) => l(siteContent)); if (Object.keys(siteContent.bowls).length) bumpShop(); }
      return siteContent;
    }).catch(() => siteContent);
  }
  return sitePromise || Promise.resolve(siteContent);
}
// start loading as soon as any shop component is on the page
if (typeof window !== 'undefined') setTimeout(() => { loadSiteContent(); }, 0);

export function useSiteContent() {
  const [c, setC] = useState(siteContent);
  useEffect(() => { siteListeners.add(setC); loadSiteContent().then(setC); return () => { siteListeners.delete(setC); }; }, []);
  return c;
}
// Section overrides: on/off, fields, and item lists merged over the built-in defaults.
export function siteSection(c, key) { return (c && c.sections && c.sections[key]) || {}; }
export const sectionOn = (sec) => sec.enabled !== false;
export const pick = (sec, field, def) => (sec && typeof sec[field] === 'string' && sec[field].trim() ? sec[field] : def);
export function mergeItems(defaults, over, map = {}) {
  const arr = Array.isArray(over) ? over : [];
  return defaults.map((d, i) => {
    const o = arr[i] || {};
    const out = { ...d };
    Object.keys(o).forEach((k) => {
      const v = String(o[k] || '').trim();
      if (!v) return;
      out[map[k] || k] = k === 'tags' ? v.split(',').map((t) => t.trim()).filter(Boolean) : v;
    });
    return out;
  });
}

export const CUTOUTS = {
  // Groceries
  'ragi-flour': '/images/cutouts/ragi-flour.png',
  'amla-powder': '/images/cutouts/amla-powder.png',
  'tomato-powder': '/images/cutouts/tomato-powder.png',
  'amchur-powder': '/images/cutouts/amchur-powder.png',
  'rock-salt': '/images/cutouts/rock-salt.png',
  'jeera': '/images/cutouts/jeera.png',
  'jeera-powder': '/images/cutouts/jeera-powder.png',
  'dhaniyalu': '/images/cutouts/dhaniyalu.png',
  'coriander-powder': '/images/cutouts/coriander-powder.png',
  'menthulu': '/images/cutouts/menthulu.png',
  'menthi-powder': '/images/cutouts/menthi-powder.png',
  'black-mustard': '/images/cutouts/black-mustard.png',

  'idli-karam-podi': '/images/cutouts/idli-karam-podi.png',
  'bellam-avakaya': '/images/cutouts/bellam-avakaya.png',
  'gongura-pickle': '/images/cutouts/gongura-pickle.png',
  'allam-velluli-pickle': '/images/cutouts/allam-velluli-pickle.png',
  'usirikaya-pickle': '/images/cutouts/usirikaya-pickle.png',
  'maagaya-pickle': '/images/cutouts/maagaya-pickle.png',
  'lemon-pickle': '/images/cutouts/lemon-pickle.png',
  'pandu-mirapakaya': '/images/cutouts/pandu-mirapakaya.png',
  'tomato-pickle': '/images/cutouts/tomato-pickle.png',
  'uppava': '/images/cutouts/uppava.png',
  'allam-velluli-karam-podi': '/images/cutouts/allam-velluli-karam-podi.png',
  'karvepaku-karam-podi': '/images/cutouts/karvepaku-karam-podi.png',
  'munagaku-karam-podi': '/images/cutouts/munagaku-karam-podi.png',
  'kura-karam-podi': '/images/cutouts/kura-karam-podi.png',
  'putnala-karam-podi': '/images/cutouts/putnala-karam-podi.png',
  'menthi-podi': '/images/cutouts/menthi-podi.png',
  'sambhar-masala': '/images/cutouts/sambhar-masala.png',
  'garam-masala': '/images/cutouts/garam-masala.png',
  'chicken-masala': '/images/cutouts/chicken-masala.png',
  'mutton-masala': '/images/cutouts/mutton-masala.png',
  'daniya-powder': '/images/cutouts/daniya-powder.png',
  'haldi-powder': '/images/cutouts/haldi-powder.png',
  'chakinalu': '/images/cutouts/chakinalu.png',
  'khara-mixture': '/images/cutouts/khara-mixture.png',
  'karam-janthukalu': '/images/cutouts/karam-janthukalu.png',
  'allu-chips': '/images/cutouts/allu-chips.png',
  'bundhi': '/images/cutouts/bundhi.png',
  'onion-whills': '/images/cutouts/onion-whills.png',
  'nuvvula-papad': '/images/cutouts/nuvvula-papad.png',
  'rice-papad': '/images/cutouts/rice-papad.png',
  'tomato-chilli-papad': '/images/cutouts/tomato-chilli-papad.png',
  'sunnunda-laddu': '/images/cutouts/sunnunda-laddu.png',
  'dry-fruits-laddu': '/images/cutouts/dry-fruits-laddu.png',
  'gondh-laddu': '/images/cutouts/gondh-laddu.png',
  'kova-gulab-jamun': '/images/cutouts/kova-gulab-jamun.png',
  'millets-laddu': '/images/cutouts/millets-laddu.png',
  'palli-patti': '/images/cutouts/palli-patti.png',
  'thill-patti': '/images/cutouts/thill-patti.png',
  'sweet-chekki': '/images/cutouts/sweet-chekki.png',
};
export function cutoutFor(name) { const k = slugify(name || ''); return siteContent.bowls[k] || CUTOUTS[k] || ''; }
// Story/deal cards keep the original bowl art for these products
const STORY_KEEP = new Set(["allu-chips", "bundhi", "chakinalu", "karam-janthukalu", "onion-whills", "nuvvula-papad", "rice-papad", "tomato-chilli-papad", "sunnunda-laddu", "dry-fruits-laddu", "gondh-laddu", "kova-gulab-jamun", "millets-laddu", "palli-patti", "thill-patti", "bellam-avakaya", "gongura-pickle", "allam-velluli-pickle", "usirikaya-pickle", "maagaya-pickle", "lemon-pickle", "pandu-mirapakaya", "tomato-pickle", "uppava"]);
export function storyCutoutFor(name) { const k = slugify(name || ''); return STORY_KEEP.has(k) ? `/images/cutouts-story/${k}.png` : cutoutFor(name); }

export function photoFor(list, name, given) {
  const cut = cutoutFor(name);
  if (cut) return cut;
  if (given && /^(https?:)?\/\//.test(given)) return given;
  if (given && given.startsWith('/')) return given;
  const n = norm(name);
  const all = list || [];
  const hit = all.find((p) => norm(p.name) === n)
    || all.find((p) => { const m = norm(p.name); return n.length >= 4 && m.length >= 4 && (m.includes(n) || n.includes(m)); });
  return hit?.img || FALLBACK_IMG;
}

// ---- Combo Box + Art of Pairing ----
let bundlesPromise = null;
export function useBundles() {
  const [data, setData] = useState(null);
  const [err, setErr] = useState('');
  useEffect(() => {
    let on = true;
    if (!bundlesPromise) {
      bundlesPromise = api('shop/bundles').then(({ ok, data }) => {
        if (!ok) { bundlesPromise = null; throw new Error(data?.error || 'Could not load. Please try again.'); }
        return data;
      });
    }
    bundlesPromise.then((d) => on && setData(d)).catch((e) => on && setErr(e.message));
    return () => { on = false; };
  }, []);
  return { data, err };
}

// ---- Admin → App → Shop Settings (delivery days, gift option, popular searches) ----
let settingsPromise = null;
export function useShopSettings() {
  const [s, setS] = useState(null);
  useEffect(() => {
    let on = true;
    if (!settingsPromise) settingsPromise = api('shop-settings').then(({ ok, data }) => (ok ? data : null)).catch(() => null);
    settingsPromise.then((d) => on && setS(d || { minDays: 3, maxDays: 5, giftEnabled: true, popularSearches: [] }));
    return () => { on = false; };
  }, []);
  return s;
}

// Free-delivery amount from Admin → delivery settings, as the shop catalogue sends it.
// ₹500 (the admin's default) until the catalogue arrives, so the server page and the browser show the same words.
export function freeAbove(catalog) {
  const n = Number(catalog?.delivery?.free);
  return catalog?.delivery && Number.isFinite(n) && n >= 0 ? n : 500;
}

// ---- Admin → Website → Contact (phone, email, address, social links, Google Play link) — one request per page ----
let contactPromise = null;
export function useContactInfo() {
  const [c, setC] = useState(null);
  useEffect(() => {
    let on = true;
    if (!contactPromise) {
      contactPromise = fetch('/api/web-data?doc_id=contact_web')
        .then((r) => (r.ok ? r.json() : null))
        .then((j) => (j && j.success && j.data ? (j.data.data || j.data) : null))
        .catch(() => null);
    }
    contactPromise.then((d) => on && setC(d || {}));
    return () => { on = false; };
  }, []);
  return c;
}

export const dayLabel = (days) => new Date(Date.now() + days * 86400000).toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short' });

/** Pincode → { deliverable, cod, minDays, maxDays, fromDate, toDate, place, note } or { error } */
export async function checkPincode(pin) {
  const p = String(pin || '').replace(/\D/g, '');
  if (!/^[1-9]\d{5}$/.test(p)) return { error: 'Enter a valid 6-digit pincode' };
  const { ok, data } = await api(`delivery/check?pincode=${p}`);
  if (!ok) return { error: data?.error || 'Could not check right now. Please try again.' };
  return data;
}

/** India Post lookup → { city, state } for address forms */
export async function pinPlace(pin) {
  try {
    const r = await fetch(`https://api.postalpincode.in/pincode/${pin}`);
    const j = await r.json();
    const po = Array.isArray(j) ? j[0] : null;
    const f = po?.PostOffice?.[0];
    if (!f) return null;
    return { city: f.District || f.Block || '', state: f.State || '' };
  } catch { return null; }
}

export const fmtDate = (iso) => { const d = new Date(iso); return isNaN(d) ? '' : d.toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short' }); };
