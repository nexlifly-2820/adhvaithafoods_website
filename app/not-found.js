import Link from 'next/link';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';

export const metadata = {
  title: 'Page not found',
  robots: { index: false },
};

export default function NotFound() {
  return (
    <>
      <Navbar />
      <main style={{ background: '#FDF6EC', minHeight: '70vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 'clamp(8rem, 14vw, 10rem) 1.25rem 4rem', textAlign: 'center' }}>
        <div style={{ maxWidth: 620 }}>
          <p style={{ fontFamily: "'Manrope', 'Inter', sans-serif", fontWeight: 800, letterSpacing: '.14em', fontSize: '.85rem', color: '#C2601E', margin: '0 0 .8rem' }}>ERROR 404</p>
          <h1 style={{ fontFamily: "'Bebas Neue', 'Oswald', sans-serif", fontSize: 'clamp(3rem, 8vw, 5.5rem)', lineHeight: 1, color: '#8B261E', margin: '0 0 1rem' }}>
            This jar is empty!
          </h1>
          <p style={{ fontFamily: "'Lato', sans-serif", fontSize: '1.1rem', lineHeight: 1.7, color: '#3B1D10', margin: '0 0 2rem' }}>
            The page you are looking for has moved or does not exist. Let&apos;s get you back to something tasty.
          </p>
          <div style={{ display: 'flex', gap: '.8rem', justifyContent: 'center', flexWrap: 'wrap' }}>
            <Link href="/products" style={{ display: 'inline-flex', alignItems: 'center', height: 50, padding: '0 1.6rem', borderRadius: 999, background: '#241815', color: '#FBF3E4', fontWeight: 800, textDecoration: 'none', fontFamily: "'Manrope', 'Inter', sans-serif" }}>
              Shop products ›
            </Link>
            <Link href="/" style={{ display: 'inline-flex', alignItems: 'center', height: 50, padding: '0 1.6rem', borderRadius: 999, border: '1.5px solid #241815', color: '#241815', fontWeight: 800, textDecoration: 'none', fontFamily: "'Manrope', 'Inter', sans-serif" }}>
              Go to home
            </Link>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
