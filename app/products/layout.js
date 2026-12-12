// Page title & description for /products (the page itself is a client component, so its metadata lives here).
export const metadata = {
  title: 'Shop Pickles, Podis, Snacks & Sweets',
  description: 'Shop home-style Andhra pickles, karam podis, snacks and sweets by Ambhujakshi. Made in small batches by Adhvaitha Foods. Delivery across India.',
  alternates: { canonical: '/products' },
};

export default function Layout({ children }) {
  return children;
}
