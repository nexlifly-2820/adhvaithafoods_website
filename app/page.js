// Home page. The page itself (components/HomePage) is interactive; this server file adds
// the home page's own canonical link and share card for Google and WhatsApp.
import HomePage from '@/components/HomePage';
import { SHARE_IMAGE } from '@/components/seo';

export const metadata = {
  alternates: { canonical: '/' },
  openGraph: {
    title: 'Ambhujakshi — Authentic Andhra Pickles, Podis & Sweets',
    description: 'Andhra pickles, karam podis, snacks and sweets made in small batches by Adhvaitha Foods in Deshmukhi, Telangana. Delivered across India.',
    url: '/',
    type: 'website',
    siteName: 'Ambhujakshi',
    locale: 'en_IN',
    images: [SHARE_IMAGE],
  },
};

export default function Page() {
  return <HomePage />;
}
