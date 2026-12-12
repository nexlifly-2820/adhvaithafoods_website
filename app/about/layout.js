// Page title & description for /about (the page itself is a client component, so its metadata lives here).
export const metadata = {
  title: 'About Us',
  description: 'Ambhujakshi™ is a food brand manufactured and marketed by Adhvaitha Foods, Deshmukhi, Yadadri Bhuvanagiri, Telangana. FSSAI Reg. No. 23626046000228.',
  alternates: { canonical: '/about' },
};

export default function Layout({ children }) {
  return children;
}
