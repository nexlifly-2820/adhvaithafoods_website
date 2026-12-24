// /sitemap.xml — every public page plus one entry per product (from Admin → Products).
import { SITE_URL } from '@/components/seo';
import { CATEGORY_PAGES } from '@/components/shop/categoryPages';

const SITE = SITE_URL;
const ADMIN = (process.env.ADMIN_API_URL || 'https://admin.adhvaithafoods.in').replace(/\/$/, '');
const slugify = (s) => String(s || '').toLowerCase().normalize('NFKD').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 80);

export const revalidate = 3600;

const PAGES = [
  ['/', 1.0, 'daily'],
  ['/products', 0.9, 'daily'],
  ['/offers', 0.7, 'weekly'],
  ['/combo-box', 0.7, 'weekly'],
  ['/pairing', 0.6, 'weekly'],
  ['/about', 0.6, 'monthly'],
  ['/recipes', 0.8, 'weekly'],
  ['/our-story', 0.6, 'monthly'],
  ['/how-we-make-it', 0.6, 'monthly'],
  ['/contact', 0.6, 'monthly'],
  ['/shipping-policy', 0.3, 'yearly'],
  ['/refund-policy', 0.3, 'yearly'],
  ['/privacy-policy', 0.3, 'yearly'],
  ['/terms-and-conditions', 0.3, 'yearly'],
];

export default async function sitemap() {
  const now = new Date();
  const out = PAGES.map(([path, priority, changeFrequency]) => ({ url: `${SITE}${path}`, lastModified: now, changeFrequency, priority }));
  // one page per product group (Pickles, Podis, Snacks, Sweets, Groceries) — each has its own title
  for (const c of CATEGORY_PAGES) out.push({ url: `${SITE}/products?category=${c.query}`, lastModified: now, changeFrequency: 'daily', priority: 0.8 });
  try {
    const r = await fetch(`${ADMIN}/api/shop/catalog`, { next: { revalidate: 3600 } });
    const j = await r.json();
    const seen = new Set();
    for (const p of Array.isArray(j?.products) ? j.products : []) {
      const slug = slugify(p.name);
      if (!slug || seen.has(slug)) continue;
      seen.add(slug);
      out.push({ url: `${SITE}/products/${slug}`, lastModified: now, changeFrequency: 'weekly', priority: 0.8 });
    }
  } catch {
    // Admin not reachable at build time — the page list above is still published.
  }
  try {
    const { getRecipes } = await import('@/components/shop/recipesData');
    for (const r of await getRecipes()) out.push({ url: `${SITE}/recipes/${r.slug}`, lastModified: now, changeFrequency: 'monthly', priority: 0.6 });
  } catch {}
  return out;
}
