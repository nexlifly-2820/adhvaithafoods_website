import './globals.css';
import WhatsAppFab from '@/components/shop/WhatsAppFab';
import MobileTabBar from '@/components/shop/MobileTabBar';
import { SITE_URL, SHARE_IMAGE } from '@/components/seo';

// Fonts are loaded from Google Fonts in the browser (not downloaded during the build),
// so a Google Fonts hiccup on Vercel can no longer break the deploy. Same fonts, same CSS variables.
const fontVars = {
  // Brand type system: Playfair Display for headings & product names, Inter for everything else.
  '--font-head': "'Playfair Display', Georgia, serif",
  '--font-script': "'Playfair Display', Georgia, serif",
  '--font-playfair': "'Playfair Display', Georgia, serif",
  '--font-lilita': "'Playfair Display', Georgia, serif",
  '--font-yellowtail': "'Playfair Display', Georgia, serif",
  '--font-dancing': "'Playfair Display', Georgia, serif",
  '--font-crimson': "'Playfair Display', Georgia, serif",
  '--font-body': "'Inter', system-ui, sans-serif",
  '--font-montserrat': "'Inter', system-ui, sans-serif",
  '--font-lato': "'Inter', system-ui, sans-serif",
  '--font-manrope': "'Inter', system-ui, sans-serif",
};

export const metadata = {
  // full links in canonical / share tags use the www address (the bare domain redirects there)
  metadataBase: new URL(SITE_URL),
  title: 'Ambhujakshi — Our Traditional Flavour in Every Home | Authentic Andhra Pickles by Adhvaitha Foods',
  description: 'Andhra pickles, karam podis, snacks and sweets by Ambhujakshi™, made in small batches by Adhvaitha Foods in Deshmukhi, Telangana, from family recipes. Mango Avakaya, Gongura, Lemon and more, delivered across India.',
  keywords: 'Indian pickles, mango avakaya, gongura pickle, lemon pickle, traditional pickles, home-style pickles, Andhra pickles, karam podi, Telugu sweets',
  // every page gets the default share picture unless it sets its own
  openGraph: {
    type: 'website',
    siteName: 'Ambhujakshi',
    locale: 'en_IN',
    images: [SHARE_IMAGE],
  },
  // Meta (Facebook) domain verification: set NEXT_PUBLIC_FB_DOMAIN_VERIFICATION in Vercel to the "content" value Meta gives you.
  other: {
    'facebook-domain-verification': process.env.NEXT_PUBLIC_FB_DOMAIN_VERIFICATION || 'pd9bfuac7nyjg2ypyzn0o3fwsiy7w7',
  },
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <head>
        <link rel="icon" href="/images/brand/ambhujakshi-icon.png" />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&family=Playfair+Display:ital,wght@0,400..900;1,400..900&display=swap" rel="stylesheet" />
      </head>
      <body style={fontVars}>
        {children}
        <WhatsAppFab />
        <MobileTabBar />
      </body>
    </html>
  );
}
