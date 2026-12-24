'use client';
import { useMemo, useState } from 'react';
import Link from 'next/link';
import RecipeCard from '@/components/shop/RecipeCard';

const ORDER = ['Breakfast', 'Rice & Mains', 'Curries', 'Snacks & Sides', 'Sweets'];

export default function RecipesIndex({ recipes = [] }) {
  const [cat, setCat] = useState('All Recipes');
  const chips = useMemo(() => {
    const cats = Array.from(new Set(recipes.map((r) => r.category).filter(Boolean)));
    cats.sort((a, b) => (ORDER.indexOf(a) + 1 || 99) - (ORDER.indexOf(b) + 1 || 99));
    const extra = ['Vegetarian', 'Non-Veg', 'Kid-Friendly', 'Quick'].filter((t) => recipes.some((r) => (r.tags || []).includes(t)));
    return ['All Recipes', ...cats, ...extra];
  }, [recipes]);
  const shown = cat === 'All Recipes' ? recipes : recipes.filter((r) => r.category === cat || (r.tags || []).includes(cat));
  const feat = recipes[0];

  return (
    <main className="rx-wrap">
      <section className="rx-hero">
        <div className="rx-hero-text">
          <p className="rx-kicker">From our jars to your plate</p>
          <h1 className="rx-h1">Ambhujakshi <span>Recipes</span></h1>
          {feat && (
            <>
              <h2 className="rx-feat">{feat.title}</h2>
              <p className="rx-lead">{feat.intro}</p>
              <Link href={`/recipes/${feat.slug}`} className="rx-btn">View recipe →</Link>
            </>
          )}
        </div>
        {feat && (
          <Link href={`/recipes/${feat.slug}`} className="rx-hero-img" aria-label={feat.title}>
            <img src={feat.image} alt={feat.title} />
          </Link>
        )}
      </section>

      <div className="rx-chipbar">
        <p className="rx-chiplabel">Quick options</p>
        <div className="rx-chips" role="tablist">
          {chips.map((c) => (
            <button key={c} role="tab" aria-selected={cat === c} className={`rx-chip${cat === c ? ' on' : ''}`} onClick={() => setCat(c)}>{c}</button>
          ))}
        </div>
      </div>

      <p className="rx-count">{shown.length} {shown.length === 1 ? 'recipe' : 'recipes'}</p>
      {shown.length ? (
        <div className="rx-grid">{shown.map((r) => <RecipeCard key={r.slug} r={r} />)}</div>
      ) : (
        <p className="rx-empty">No recipes here yet — check back soon.</p>
      )}
    </main>
  );
}
