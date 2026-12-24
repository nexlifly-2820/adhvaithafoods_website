// Shared by the page metadata, robots.txt and sitemap.xml (server-side, no browser code).
// The website lives on www (the bare domain redirects there), so every link Google and WhatsApp see uses www.
export const SITE_URL = 'https://www.adhvaithafoods.in';

// Default picture when a page is shared on WhatsApp / Facebook (1200 × 630, real product photo).
export const SHARE_IMAGE = {
  url: '/images/brand/share.jpg',
  width: 1200,
  height: 630,
  alt: 'Ambhujakshi pickles, podis and sweets by Adhvaitha Foods',
};
