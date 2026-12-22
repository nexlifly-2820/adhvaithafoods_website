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
};

export default nextConfig;
