// Page title & description for /order-placed (the page itself is a client component, so its metadata lives here).
export const metadata = {
  title: 'Order Placed',
  description: 'Thank you for your order.',
  robots: { index: false, follow: false },
};

export default function Layout({ children }) {
  return children;
}
