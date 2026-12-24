// /products and the product groups (/products?category=Prepared%20Foods, …).
// The shop itself is interactive (components/ProductsPage); this server file gives each
// product group its own title, description and canonical link for Google.
import ProductsPage from '@/components/ProductsPage';
import { categoryPage } from '@/components/shop/categoryPages';

export async function generateMetadata({ searchParams }) {
  const { category } = await searchParams;
  const c = categoryPage(category);
  // no group (or an unknown one): keep the Products page title, description and canonical from layout.js
  if (!c) return {};
  return {
    title: `${c.title} | Ambhujakshi`,
    description: c.description,
    alternates: { canonical: `/products?category=${c.query}` },
  };
}

export default function Page() {
  return <ProductsPage />;
}
