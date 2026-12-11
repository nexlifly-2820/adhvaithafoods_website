import Link from 'next/link';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';

export const metadata = {
  title: 'About Ambhujakshi — Home Recipes by Adhvaitha Foods',
  description: 'Ambhujakshi™ is a food brand manufactured & marketed by Adhvaitha Foods, Deshmukhi, Yadadri Bhuvanagiri, Telangana. Home-style Andhra pickles, podis, snacks and sweets made in small batches.',
};

const ADDRESS = 'Plot No. 261, Survey No. 1, 9, Deshmukhi Road, Deshmukhi, Yadadri Bhuvanagiri, Telangana – 508284';

const POINTS = [
  { icon: '📜', title: 'Home recipes, not factory formulas', text: 'Every product follows a recipe made and loved in our own homes.' },
  { icon: '🫙', title: 'Small batches', text: 'We make in limited quantities so every jar gets proper attention.' },
  { icon: '🌶️', title: 'Honest ingredients', text: 'Quality oils, freshly ground spices and carefully chosen produce.' },
  { icon: '🤲', title: 'Made by hand', text: 'Cutting, drying, mixing and packing are done with care by our team at our Deshmukhi kitchen.' },
];

const RANGE = [
  { title: 'Pickles', text: 'Traditional Andhra pickles — mango avakaya, gongura, lemon and more.', href: '/products?category=Prepared%20Foods#shop', bg: '#FCE3D6' },
  { title: 'Podis & Powders', text: 'Stone-ground podis, masalas and spice mixes.', href: '/products?category=Salts,%20spices,%20soups#shop', bg: '#FFF1C9' },
  { title: 'Snacks', text: 'Crunchy ready-to-eat savouries.', href: '/products?category=Ready-to-eat%20savouries#shop', bg: '#DDF0DA' },
  { title: 'Sweets', text: 'Traditional Indian sweets and laddus.', href: '/products?category=Indian%20Sweets%20%26%20Snacks#shop', bg: '#EFE0F5' },
];

export default function AboutPage() {
  return (
    <>
      <Navbar />
      <main className="ab-page">
        <div aria-hidden="true" style={{ height: 'clamp(96px, 10vw, 116px)' }} />

        {/* Hero */}
        <section className="ab-hero ab-wrap">
          <p className="ab-kicker">ABOUT AMBHUJAKSHI</p>
          <h1 className="ab-h1">Our traditional flavour,<br />in every home.</h1>
          <p className="ab-lead">
            Ambhujakshi™ is a food brand manufactured and marketed by <strong>Adhvaitha Foods</strong>, a proprietorship
            founded by <strong>Thatipamula Anusha</strong> in Deshmukhi, Yadadri Bhuvanagiri, Telangana.
          </p>
          <p className="ab-lead">
            We are a young brand with old recipes. Ambhujakshi started from a simple thought — the pickles, podis and
            sweets we grew up with at home tasted nothing like what we could buy in shops.
          </p>
        </section>

        {/* Why we started */}
        <section className="ab-wrap ab-split">
          <div className="ab-card ab-dark">
            <h2 className="ab-h2">Why we started</h2>
            <p>
              In most Telugu homes, the best avakaya, gongura and kandi podi come from a family kitchen — made in small
              batches, the way elders taught. That taste is hard to find on a shop shelf. Packaged versions are often
              made in bulk, with shortcuts in oil, spice and time.
            </p>
            <p>
              We had those home recipes, and the people who knew how to make them. So we decided to bring that same
              home-kitchen taste to more families — without changing how it is made.
            </p>
          </div>
          <div className="ab-card ab-promise">
            <p className="ab-kicker" style={{ color: '#8B261E' }}>OUR PROMISE</p>
            <blockquote>
              “If it isn’t good enough for our own family’s table, it doesn’t go into an Ambhujakshi jar.”
            </blockquote>
          </div>
        </section>

        {/* Difference */}
        <section className="ab-wrap">
          <h2 className="ab-h2 ab-center">What makes Ambhujakshi different</h2>
          <div className="ab-grid4">
            {POINTS.map((p) => (
              <div key={p.title} className="ab-point">
                <span className="ab-icon" aria-hidden="true">{p.icon}</span>
                <h3>{p.title}</h3>
                <p>{p.text}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Range */}
        <section className="ab-wrap">
          <h2 className="ab-h2 ab-center">What we make</h2>
          <div className="ab-grid4">
            {RANGE.map((r) => (
              <Link key={r.title} href={r.href} className="ab-range" style={{ background: r.bg }}>
                <h3>{r.title}</h3>
                <p>{r.text}</p>
                <span className="ab-more">Shop {r.title} ›</span>
              </Link>
            ))}
          </div>
        </section>

        {/* Company details */}
        <section className="ab-wrap">
          <div className="ab-card ab-details">
            <h2 className="ab-h2">Company details</h2>
            <dl>
              <div><dt>Brand</dt><dd>Ambhujakshi™</dd></div>
              <div><dt>Manufactured &amp; marketed by</dt><dd>Adhvaitha Foods (Proprietor: Thatipamula Anusha)</dd></div>
              <div><dt>Address</dt><dd>{ADDRESS}</dd></div>
              <div><dt>FSSAI Reg. No.</dt><dd>23626046000228</dd></div>
              <div><dt>GSTIN</dt><dd>36ALPPT8590C1ZG</dd></div>
              <div><dt>Phone</dt><dd><a href="tel:+919393934200">+91 93939 34200</a></dd></div>
              <div><dt>Email</dt><dd><a href="mailto:adhvaithafoods6@gmail.com">adhvaithafoods6@gmail.com</a></dd></div>
            </dl>
            <div className="ab-ctas">
              <Link href="/products#shop" className="ab-btn ab-btn-solid">Shop our range ›</Link>
              <Link href="/contact" className="ab-btn ab-btn-line">Contact us ›</Link>
            </div>
          </div>
        </section>
      </main>
      <Footer />

      <style>{`
        .ab-page { background: #FDF6EC; color: #3B1D10; font-family: 'Manrope', 'Inter', sans-serif; padding-bottom: 4rem; }
        .ab-wrap { max-width: 1180px; margin: 0 auto; padding: 0 clamp(1rem, 3vw, 2rem); }
        .ab-kicker { font-weight: 800; letter-spacing: .14em; font-size: .82rem; color: #C2601E; margin: 0 0 .8rem; }
        .ab-h1 { font-family: 'Bricolage Grotesque', 'Manrope', sans-serif; font-weight: 800; color: #8B261E; font-size: clamp(2.3rem, 5.4vw, 4.2rem); line-height: 1.04; margin: 0 0 1.4rem; letter-spacing: -.02em; }
        .ab-h2 { font-family: 'Bricolage Grotesque', 'Manrope', sans-serif; font-weight: 800; font-size: clamp(1.6rem, 3vw, 2.2rem); margin: 0 0 1rem; color: inherit; letter-spacing: -.01em; }
        .ab-center { text-align: center; margin-bottom: 1.6rem; }
        .ab-hero { padding-top: clamp(1rem, 3vw, 2.5rem); padding-bottom: 3rem; }
        .ab-lead { font-size: clamp(1.02rem, 1.4vw, 1.18rem); line-height: 1.75; max-width: 760px; margin: 0 0 1rem; }
        .ab-split { display: grid; grid-template-columns: 1.4fr 1fr; gap: 1.4rem; margin-bottom: 4rem; }
        .ab-card { border-radius: 26px; padding: clamp(1.5rem, 3vw, 2.4rem); }
        .ab-card p { line-height: 1.75; margin: 0 0 1rem; font-size: 1.02rem; }
        .ab-dark { background: #241815; color: #FBF3E4; }
        .ab-dark .ab-h2 { color: #F5B841; }
        .ab-promise { background: #F5B841; display: flex; flex-direction: column; justify-content: center; }
        .ab-promise blockquote { margin: 0; font-family: 'Bricolage Grotesque', 'Manrope', sans-serif; font-weight: 800; font-size: clamp(1.35rem, 2.4vw, 1.9rem); line-height: 1.3; color: #241815; }
        .ab-grid4 { display: grid; grid-template-columns: repeat(4, 1fr); gap: 1.1rem; margin-bottom: 4rem; }
        .ab-point { background: #fff; border: 1px solid #F0DCC4; border-radius: 22px; padding: 1.5rem; }
        .ab-icon { font-size: 1.8rem; display: inline-flex; width: 54px; height: 54px; align-items: center; justify-content: center; border-radius: 16px; background: #FFF1DD; margin-bottom: .9rem; }
        .ab-point h3, .ab-range h3 { font-size: 1.08rem; font-weight: 800; margin: 0 0 .45rem; color: #3B1D10; }
        .ab-point p, .ab-range p { margin: 0; line-height: 1.6; font-size: .95rem; color: #5A3A28; }
        .ab-range { display: flex; flex-direction: column; border-radius: 22px; padding: 1.5rem; text-decoration: none; transition: transform .2s ease, box-shadow .2s ease; }
        .ab-range:hover { transform: translateY(-3px); box-shadow: 0 14px 28px rgba(59,29,16,.12); }
        .ab-more { margin-top: auto; padding-top: 1rem; font-weight: 800; color: #8B261E; font-size: .92rem; }
        .ab-details { background: #fff; border: 1px solid #F0DCC4; }
        .ab-details dl { margin: 0; display: grid; gap: .1rem; }
        .ab-details dl > div { display: grid; grid-template-columns: 240px 1fr; gap: 1rem; padding: .75rem 0; border-bottom: 1px dashed #EAD3B8; }
        .ab-details dt { font-weight: 800; color: #8B261E; }
        .ab-details dd { margin: 0; line-height: 1.55; }
        .ab-details a { color: #3B1D10; font-weight: 700; }
        .ab-ctas { display: flex; gap: .8rem; flex-wrap: wrap; margin-top: 1.6rem; }
        .ab-btn { display: inline-flex; align-items: center; height: 48px; padding: 0 1.4rem; border-radius: 12px; font-weight: 800; text-decoration: none; }
        .ab-btn-solid { background: #241815; color: #FBF3E4; }
        .ab-btn-line { border: 1.5px solid #241815; color: #241815; }
        @media (max-width: 960px) {
          .ab-split { grid-template-columns: 1fr; }
          .ab-grid4 { grid-template-columns: repeat(2, 1fr); }
        }
        @media (max-width: 560px) {
          .ab-grid4 { grid-template-columns: 1fr; }
          .ab-details dl > div { grid-template-columns: 1fr; gap: .2rem; }
        }
      `}</style>
    </>
  );
}
