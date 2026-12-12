// Page title & description for /pairing (the page itself is a client component, so its metadata lives here).
export const metadata = {
  title: 'Perfect Pairings',
  description: 'Pickle and podi pairings for rice, idli, dosa and more — by Ambhujakshi.',
  alternates: { canonical: '/pairing' },
};

export default function Layout({ children }) {
  return children;
}
