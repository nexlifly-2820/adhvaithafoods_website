// /robots.txt — lets search engines crawl the shop, keeps private/account pages out of results.
import { SITE_URL } from '@/components/seo';

export default function robots() {
  return {
    rules: [
      {
        userAgent: '*',
        allow: '/',
        disallow: ['/api/', '/cart', '/checkout', '/account', '/my-orders', '/addresses', '/order-placed', '/wishlist', '/dashboard/', '/website/'],
      },
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
    host: SITE_URL,
  };
}
