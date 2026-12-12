// Page title & description for /cart (the page itself is a client component, so its metadata lives here).
export const metadata = {
  title: 'Your Cart',
  description: 'Your Ambhujakshi cart.',
  robots: { index: false, follow: false },
};

export default function Layout({ children }) {
  return children;
}
