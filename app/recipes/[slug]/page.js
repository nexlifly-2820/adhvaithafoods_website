import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Lilita_One, Manrope } from 'next/font/google';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import RecipeCard from '@/components/shop/RecipeCard';
import { getRecipe, getRecipes } from '@/components/shop/recipesData';
import '../recipes.css';

const lilita = Lilita_One({ weight: '400', subsets: ['latin'], variable: '--font-lilita' });
const manrope = Manrope({ subsets: ['latin'], variable: '--font-manrope' });

export const revalidate = 60;

export async function generateStaticParams() {
  return (await getRecipes()).map((r) => ({ slug: r.slug }));
}

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const { recipe } = await getRecipe(slug);
  if (!recipe) return { title: 'Recipe not found' };
  return {
    title: recipe.title,
    description: String(recipe.intro || '').slice(0, 160),
    alternates: { canonical: `/recipes/${recipe.slug}` },
    openGraph: { images: recipe.image ? [recipe.image] : undefined },
  };
}

export default async function RecipePage({ params }) {
  const { slug } = await params;
  const { recipe: r, all } = await getRecipe(slug);
  if (!r) notFound();

  const same = all.filter((x) => x.slug !== r.slug && x.category === r.category);
  const rest = all.filter((x) => x.slug !== r.slug && x.category !== r.category);
  const more = [...same, ...rest].slice(0, 6);
  const showTime = (t) => t && !/^0\b/.test(t);

  const jsonLd = {
    '@context': 'https://schema.org', '@type': 'Recipe', name: r.title, description: r.intro,
    image: r.image ? [r.image.startsWith('/') ? `https://adhvaithafoods.in${r.image}` : r.image] : undefined,
    recipeYield: r.serves, recipeCategory: r.category,
    recipeIngredient: (r.ingredients || []).flatMap((g) => g.items),
    recipeInstructions: (r.steps || []).map((s) => ({ '@type': 'HowToStep', text: s })),
    author: { '@type': 'Organization', name: 'Adhvaitha Foods' },
  };

  return (
    <div className={`rx ${lilita.variable} ${manrope.variable}`}>
      <Navbar />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <main className="rx-wrap">
        <header className="rd-top">
          <p className="rd-label"><Link href="/recipes">Recipes</Link> · {r.category}</p>
          <h1 className="rd-h1">{r.title}</h1>
        </header>
        {r.image && <div className="rd-img"><img src={r.image} alt={r.title} /></div>}

        <article className="rd-body">
          <div className="rd-meta">
            <div className="rd-times">
              {showTime(r.prepTime) && <p>Prep time: {r.prepTime}</p>}
              {showTime(r.cookTime) && <p>Cook time: {r.cookTime}</p>}
              {r.serves && <p>Serves: {r.serves}</p>}
            </div>
            <div className="rd-tags">{(r.tags || []).slice(0, 3).map((t) => <span key={t} className="rd-tag">{t}</span>)}</div>
          </div>

          {r.intro && <p className="rd-intro">{r.intro}</p>}

          {r.product && (
            <>
              <h2 className="rd-h2">Featured product</h2>
              <Link href={`/products/${r.productSlug}`} className="rd-prod">
                {r.image && <img src={r.image} alt={r.product} />}
                <div>
                  <h3>Ambhujakshi {r.product}</h3>
                  <small>Made in small batches at our kitchen</small>
                </div>
                <u>Shop</u>
              </Link>
            </>
          )}

          <section className="rd-ing">
            <h2>Ingredients</h2>
            {(r.ingredients || []).map((g, i) => (
              <div key={i}>
                {g.group && <h4>{g.group}:</h4>}
                <ul>{g.items.map((it, k) => <li key={k}>{it}</li>)}</ul>
              </div>
            ))}
          </section>

          <section className="rd-prep">
            <h2>Prep</h2>
            {(r.steps || []).map((s, i) => (
              <div key={i} className="rd-step"><b>{i + 1}</b><p>{s}</p></div>
            ))}
            {r.tip && <p className="rd-note"><strong>Pro tip:</strong> {r.tip}</p>}
            {r.storage && <p className="rd-note"><strong>Storage note:</strong> {r.storage}</p>}
          </section>
        </article>
      </main>

      {more.length > 0 && (
        <section className="rd-rec">
          <div className="rx-wrap">
            <h2>Recommended recipes</h2>
            <div className="rd-row">{more.map((x) => <RecipeCard key={x.slug} r={x} />)}</div>
          </div>
        </section>
      )}
      <Footer />
    </div>
  );
}
