// One product's page: /products/<name>. The page itself is built on the server so Google can read it
// (title, description, price); the buying part is interactive (components/shop/ProductView).
import ProductView from '@/components/shop/ProductView';
import { SITE_URL, SHARE_IMAGE } from '@/components/seo';

export const dynamic = 'force-dynamic';

const ADMIN = (process.env.ADMIN_API_URL || 'https://admin.adhvaithafoods.in').replace(/\/$/, '');
const SITE = SITE_URL;
const slugify = (s) => String(s || '').toLowerCase().normalize('NFKD').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 80);

async function findProduct(slug) {
  try {
    const r = await fetch(`${ADMIN}/api/shop/catalog`, { next: { revalidate: 60 } });
    const j = await r.json();
    return (Array.isArray(j?.products) ? j.products : []).find((p) => slugify(p.name) === slug) || null;
  } catch {
    return null;
  }
}

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const p = await findProduct(slug);
  if (!p) return { title: 'Product | Ambhujakshi' };
  const desc = (p.description || `${p.name} — made in small batches by Adhvaitha Foods. Ambhujakshi™.`).slice(0, 160);
  const img = /^https?:\/\//.test(p.web?.image || '') ? p.web.image : /^https?:\/\//.test(p.image || '') ? p.image : undefined;
  return {
    title: `${p.name} | Ambhujakshi`,
    description: desc,
    alternates: { canonical: `${SITE}/products/${slug}` },
    openGraph: { title: p.name, description: desc, url: `${SITE}/products/${slug}`, type: 'website', siteName: 'Ambhujakshi', images: [img || SHARE_IMAGE] },
  };
}

export default async function ProductPage({ params }) {
  const { slug } = await params;
  const p = await findProduct(slug);
  const prices = (p?.variants || []).filter((v) => v.price > 0).map((v) => v.price);
  const img = /^https?:\/\//.test(p?.web?.image || '') ? p.web.image : /^https?:\/\//.test(p?.image || '') ? p.image : undefined;
  const jsonLd = p && prices.length
    ? {
        '@context': 'https://schema.org',
        '@type': 'Product',
        name: p.name,
        description: p.description || undefined,
        image: img ? [img] : undefined,
        brand: { '@type': 'Brand', name: 'Ambhujakshi' },
        manufacturer: { '@type': 'Organization', name: 'Adhvaitha Foods' },
        offers: {
          '@type': 'AggregateOffer',
          priceCurrency: 'INR',
          lowPrice: Math.min(...prices),
          highPrice: Math.max(...prices),
          offerCount: prices.length,
          availability: (p.variants || []).some((v) => v.inStock) ? 'https://schema.org/InStock' : 'https://schema.org/OutOfStock',
          url: `${SITE}/products/${slug}`,
        },
      }
    : null;
  return (
    <>
      {jsonLd && <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c') }} />}
      <ProductView slug={slug} />
    </>
  );
}
