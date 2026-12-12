// Page title & description for /my-orders (the page itself is a client component, so its metadata lives here).
export const metadata = {
  title: 'My Orders',
  description: 'Your Ambhujakshi orders.',
  robots: { index: false, follow: false },
};

export default function Layout({ children }) {
  return children;
}
