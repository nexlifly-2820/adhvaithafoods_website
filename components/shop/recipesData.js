// Recipes come from Admin → Website → Recipe book. Until the admin saves that list,
// the starter recipes in /public/data/recipes.json are shown.
import starters from '@/public/data/recipes.json';

const ADMIN = (process.env.ADMIN_API_URL || 'https://admin.adhvaithafoods.in').replace(/\/$/, '');

export async function getRecipes() {
  try {
    const r = await fetch(`${ADMIN}/api/shop/recipes`, { next: { revalidate: 60 } });
    const j = await r.json();
    if (j?.success && Array.isArray(j.items)) return j.items;
  } catch {
    // Admin unreachable — fall back to the starter recipes below.
  }
  return starters.filter((x) => x.published !== false);
}

export async function getRecipe(slug) {
  const all = await getRecipes();
  return { recipe: all.find((r) => r.slug === slug) || null, all };
}
