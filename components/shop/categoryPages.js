// The five product groups on /products?category=… — same names as the shop filters and the footer links.
// Each group gets its own page title and description for Google (used by app/products/page.js and the sitemap).
export const CATEGORY_PAGES = [
  {
    param: 'Prepared Foods',
    query: 'Prepared%20Foods',
    title: 'Andhra Pickles — Avakaya, Gongura & more',
    description: 'Shop Ambhujakshi Andhra pickles — Bellam Avakaya, Gongura, Maagaya, Usirikaya, Lemon, Tomato and more, made in small batches by Adhvaitha Foods. Delivered across India.',
  },
  {
    param: 'Salts, spices, soups',
    query: 'Salts,%20spices,%20soups',
    title: 'Karam Podis & Masala Powders',
    description: 'Stone-ground karam podis and masalas by Ambhujakshi — Idli Karam, Karvepaku, Putnala, Allam Velluli, Sambhar Masala and more. Delivered across India.',
  },
  {
    param: 'Ready-to-eat savouries',
    query: 'Ready-to-eat%20savouries',
    title: 'Andhra Snacks — Chakinalu, Janthukalu & more',
    description: 'Crunchy Telugu snacks by Ambhujakshi — Chakinalu, Karam Janthukalu, Bundhi, Khara Mixture, Allu Chips, papads and more. Delivered across India.',
  },
  {
    param: 'Indian Sweets & Snacks',
    query: 'Indian%20Sweets%20%26%20Snacks',
    title: 'Telugu Sweets — Sunnunda, Laddus & more',
    description: 'Sunnunda Laddu, Dry Fruits Laddu, Gondh Laddu, Millets Laddu, Palli Patti, Thill Patti and Kova Gulab Jamun by Ambhujakshi. Delivered across India.',
  },
  {
    param: 'Groceries',
    query: 'Groceries',
    title: 'Groceries — Whole Spices, Powders & Flours',
    description: 'Jeera, Dhaniyalu, Menthulu, Black Mustard, Coriander Powder, Ragi Flour, Rock Salt and more pantry staples from Ambhujakshi. Delivered across India.',
  },
];

export function categoryPage(param) {
  const v = String(Array.isArray(param) ? param[0] : param || '').trim().toLowerCase();
  return CATEGORY_PAGES.find((c) => c.param.toLowerCase() === v) || null;
}
