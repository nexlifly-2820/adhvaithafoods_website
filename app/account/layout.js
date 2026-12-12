// Page title & description for /account (the page itself is a client component, so its metadata lives here).
export const metadata = {
  title: 'My Account',
  description: 'Your Ambhujakshi account.',
  robots: { index: false, follow: false },
};

export default function Layout({ children }) {
  return children;
}
