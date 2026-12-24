import { readFileSync } from 'node:fs';

// Pictures that also have a small WebP copy next to them (same name, .webp) — listed in webp-images.json.
// A browser that says it accepts WebP gets the WebP copy; everything else (the Android app, emails,
// WhatsApp / Facebook link previews, old browsers) still gets the original PNG/JPG. Same link, same picture.
const WEBP = JSON.parse(readFileSync(new URL('./webp-images.json', import.meta.url), 'utf8'));

function webpRewrites() {
  const groups = new Map();
  for (const p of WEBP) {
    const m = /^(\/images(?:\/[A-Za-z0-9_-]+)*)\/([A-Za-z0-9_-]+)\.(png|jpe?g)$/i.exec(p);
    if (!m) continue;
    const key = `${m[1]}|${m[3]}`;
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(m[2]);
  }
  return [...groups].map(([key, names]) => {
    const [dir, ext] = key.split('|');
    return {
      source: `${dir}/:name(${names.join('|')}).${ext}`,
      has: [{ type: 'header', key: 'accept', value: '.*image/webp.*' }],
      destination: `${dir}/:name.webp`,
    };
  });
}

/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'firebasestorage.googleapis.com',
      },
      {
        protocol: 'https',
        hostname: 'images.unsplash.com',
      },
      // pictures uploaded in Admin → Website & App Content
      { protocol: 'https', hostname: 'media.nexlifly.in' },
      { protocol: 'https', hostname: 'admin.adhvaithafoods.in' },
    ],
  },
  experimental: {
    optimizePackageImports: ['lucide-react'],
  },
  async rewrites() {
    return { beforeFiles: webpRewrites(), afterFiles: [], fallback: [] };
  },
  async headers() {
    // one picture link can answer with WebP or the original, so caches keep the two apart
    return [{ source: '/images/:path*', headers: [{ key: 'Vary', value: 'Accept' }] }];
  },
};

export default nextConfig;
