// Page title & description for /offers (the page itself is a client component, so its metadata lives here).
export const metadata = {
  title: 'Offers & Coupons',
  description: 'Current offers and coupon codes on Ambhujakshi pickles, podis, snacks and sweets.',
  alternates: { canonical: '/offers' },
};

export default function Layout({ children }) {
  return children;
}
