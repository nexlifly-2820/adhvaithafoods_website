import './globals.css';
import WhatsAppFab from '@/components/shop/WhatsAppFab';

// Fonts are loaded from Google Fonts in the browser (not downloaded during the build),
// so a Google Fonts hiccup on Vercel can no longer break the deploy. Same fonts, same CSS variables.
const fontVars = {
  '--font-playfair': "'Playfair Display', serif",
  '--font-lato': "'Lato', sans-serif",
  '--font-dancing': "'Dancing Script', cursive",
  '--font-crimson': "'Crimson Text', serif",
  '--font-montserrat': "'Montserrat', sans-serif",
  '--font-yellowtail': "'Yellowtail', cursive",
  '--font-lilita': "'Lilita One', cursive",
};

export const metadata = {
  metadataBase: new URL('https://adhvaithafoods.in'),
  title: {
    default: 'Ambhujakshi — Our Traditional Flavour in Every Home | Authentic Andhra Pickles by Adhvaitha Foods',
    template: '%s | Ambhujakshi by Adhvaitha Foods',
  },
  description: 'Home-style Andhra pickles, podis, snacks and sweets made in small batches by Adhvaitha Foods, Deshmukhi, Telangana. Mango avakaya, gongura, karam podis and more. Delivery across India.',
  keywords: 'Ambhujakshi, Adhvaitha Foods, Andhra pickles, mango avakaya, gongura pickle, idli karam podi, homemade pickles, Telugu snacks, Indian sweets',
  applicationName: 'Ambhujakshi',
  openGraph: {
    title: 'Ambhujakshi — Home-style Andhra Pickles, Podis, Snacks & Sweets',
    description: 'Made in small batches by Adhvaitha Foods, Deshmukhi, Telangana. Delivery across India.',
    url: 'https://adhvaithafoods.in',
    siteName: 'Ambhujakshi by Adhvaitha Foods',
    locale: 'en_IN',
    type: 'website',
    images: [{ url: '/images/og-image.jpg', width: 1200, height: 630, alt: 'Ambhujakshi pickles, podis, snacks and sweets' }],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Ambhujakshi — Home-style Andhra Pickles, Podis, Snacks & Sweets',
    description: 'Made in small batches by Adhvaitha Foods, Deshmukhi, Telangana.',
    images: ['/images/og-image.jpg'],
  },
  // Meta (Facebook) domain verification: set NEXT_PUBLIC_FB_DOMAIN_VERIFICATION in Vercel to the "content" value Meta gives you.
  other: {
    'facebook-domain-verification': process.env.NEXT_PUBLIC_FB_DOMAIN_VERIFICATION || 'pd9bfuac7nyjg2ypyzn0o3fwsiy7w7',
  },
};

const ORG_JSON_LD = {
  '@context': 'https://schema.org',
  '@type': 'Organization',
  name: 'Adhvaitha Foods',
  brand: { '@type': 'Brand', name: 'Ambhujakshi' },
  url: 'https://adhvaithafoods.in',
  logo: 'https://adhvaithafoods.in/images/brand/ambhujakshi-logo-900.png',
  email: 'adhvaithafoods6@gmail.com',
  telephone: '+91-9393934200',
  address: {
    '@type': 'PostalAddress',
    streetAddress: 'Plot No. 261, Survey No. 1, 9, Deshmukhi Road, Deshmukhi',
    addressLocality: 'Yadadri Bhuvanagiri',
    addressRegion: 'Telangana',
    postalCode: '508284',
    addressCountry: 'IN',
  },
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <head>
        <link rel="icon" href="/images/brand/ambhujakshi-icon.png" />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link href="https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,400..900;1,400..900&family=Lato:wght@300;400;700&family=Dancing+Script:wght@400..700&family=Crimson+Text:ital,wght@0,400;0,600;1,400;1,600&family=Montserrat:wght@400;700;800;900&family=Yellowtail&family=Lilita+One&display=swap" rel="stylesheet" />
        <link href="https://fonts.googleapis.com/css2?family=Bebas+Neue&family=Bricolage+Grotesque:opsz,wght@12..96,800&family=Caveat:wght@700&family=Fraunces:wght@800&family=Inter&family=Lato&family=Manrope:wght@500;700;800&family=Mr+Dafoe&family=Noto+Sans+Telugu:wght@800&family=Noto+Serif+Telugu:wght@700&family=Oswald:wght@600&display=swap" rel="stylesheet" />
      </head>
      <body style={fontVars}>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ORG_JSON_LD) }} />
        {children}
        <WhatsAppFab />
      </body>
    </html>
  );
}
