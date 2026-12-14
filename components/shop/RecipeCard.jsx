import Link from 'next/link';

export default function RecipeCard({ r }) {
  return (
    <Link href={`/recipes/${r.slug}`} className="rcard">
      <div className="rcard-img">
        <img src={r.image} alt={r.title} loading="lazy" />
        <span className="rcard-pill">{r.category}</span>
      </div>
      <p className="rcard-meta">Ready in: {[r.prepTime, r.cookTime].filter((t) => t && !/^0\b/.test(t)).join(' + ')}</p>
      <h3 className="rcard-title">{r.title}</h3>
    </Link>
  );
}
