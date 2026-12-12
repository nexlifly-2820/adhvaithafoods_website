// /robots.txt — lets search engines crawl the shop, keeps private/account pages out of results.
export default function robots() {
  return {
    rules: [
      {
        userAgent: '*',
        allow: '/',
        disallow: ['/api/', '/cart', '/checkout', '/account', '/my-orders', '/addresses', '/order-placed', '/wishlist', '/dashboard/', '/website/'],
      },
    ],
    sitemap: 'https://adhvaithafoods.in/sitemap.xml',
    host: 'https://adhvaithafoods.in',
  };
}
