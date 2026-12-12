// Page title & description for /addresses (the page itself is a client component, so its metadata lives here).
export const metadata = {
  title: 'My Addresses',
  description: 'Your saved delivery addresses.',
  robots: { index: false, follow: false },
};

export default function Layout({ children }) {
  return children;
}
