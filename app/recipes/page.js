import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { getRecipes } from '@/components/shop/recipesData';
import RecipesIndex from './RecipesIndex';
import './recipes.css';

export const revalidate = 60;
export const metadata = {
  title: 'Recipes with Andhra Pickles, Podis & Sweets',
  description: 'Easy home recipes using Ambhujakshi pickles, podis, masalas, snacks and sweets — from podi idli and sambar to Andhra chicken curry.',
  alternates: { canonical: '/recipes' },
};

export default async function RecipesPage() {
  const recipes = await getRecipes();
  return (
    <div className="rx">
      <Navbar />
      <RecipesIndex recipes={recipes} />
      <Footer />
    </div>
  );
}
