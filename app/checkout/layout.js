// Page title & description for /checkout (the page itself is a client component, so its metadata lives here).
export const metadata = {
  title: 'Checkout',
  description: 'Checkout',
  robots: { index: false, follow: false },
};

export default function Layout({ children }) {
  return children;
}
