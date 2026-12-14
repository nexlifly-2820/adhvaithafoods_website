import { Lilita_One, Manrope } from 'next/font/google';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { getRecipes } from '@/components/shop/recipesData';
import RecipesIndex from './RecipesIndex';
import './recipes.css';

const lilita = Lilita_One({ weight: '400', subsets: ['latin'], variable: '--font-lilita' });
const manrope = Manrope({ subsets: ['latin'], variable: '--font-manrope' });

export const revalidate = 60;
export const metadata = {
  title: 'Recipes with Andhra Pickles, Podis & Sweets',
  description: 'Easy home recipes using Ambhujakshi pickles, podis, masalas, snacks and sweets — from podi idli and sambar to Andhra chicken curry.',
  alternates: { canonical: '/recipes' },
};

export default async function RecipesPage() {
  const recipes = await getRecipes();
  return (
    <div className={`rx ${lilita.variable} ${manrope.variable}`}>
      <Navbar />
      <RecipesIndex recipes={recipes} />
      <Footer />
    </div>
  );
}
