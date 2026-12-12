// Page title & description for /wishlist (the page itself is a client component, so its metadata lives here).
export const metadata = {
  title: 'Wishlist',
  description: 'Your saved Ambhujakshi products.',
  robots: { index: false, follow: false },
};

export default function Layout({ children }) {
  return children;
}
