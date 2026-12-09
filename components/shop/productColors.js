// One colour per product (same as the product page hero), for cart / mini-lists.
import { slugify } from './shopKit';

export const PRODUCT_COLORS = {
  'bellam-avakaya': ['#C8401E', '#8E2810'], 'mango-pickle': ['#E07B12', '#A4550A'], 'maagaya-pickle': ['#E07B12', '#A4550A'],
  'gongura-pickle': ['#2E6930', '#1C4A1F'], 'allam-velluli-pickle': ['#B5651D', '#7C4210'], 'allam-avakaya': ['#9C4A1A', '#6A2E0E'],
  'usiri-pickle': ['#6B8E23', '#4A6516'], 'usirikaya-pickle': ['#6B8E23', '#4A6516'], 'lemon-pickle': ['#E8B10E', '#B48606'],
  'pandu-mirchi': ['#C43424', '#8A1F14'], 'pandu-mirapakaya': ['#C43424', '#8A1F14'], 'tomato-pickle': ['#D9453B', '#9E2B23'],
  'uppava': ['#7A5230', '#53361D'],
  'idli-karam-podi': ['#B8312F', '#7F1E1C'], 'special-idli-karam': ['#B8312F', '#7F1E1C'], 'special-idli-karam-podi': ['#B8312F', '#7F1E1C'],
  'allam-velluli-karam-podi': ['#A0522D', '#6E361C'], 'allam-velluli-karam': ['#A0522D', '#6E361C'],
  'karvepaku-karam-podi': ['#3F6B3A', '#284826'], 'karvepaku-karam': ['#3F6B3A', '#284826'],
  'munagaku-karam-podi': ['#557A2E', '#3A541E'], 'munagaku-karam': ['#557A2E', '#3A541E'], 'munagaku-powder': ['#557A2E', '#3A541E'],
  'kura-karam-podi': ['#8B2F1C', '#5E1E11'], 'special-kura-karam': ['#8B2F1C', '#5E1E11'], 'special-kura-karam-podi': ['#8B2F1C', '#5E1E11'],
  'putnala-karam-podi': ['#C99A3C', '#957026'], 'putnala-karam': ['#C99A3C', '#957026'], 'menthi-podi': ['#8F7A2A', '#62531A'],
  'sambhar-masala': ['#B4532A', '#7C381A'], 'garam-masala': ['#5C2E1F', '#3D1D13'], 'chicken-masala': ['#A63A1E', '#712612'],
  'mutton-masala': ['#7B2D26', '#521C17'], 'mutton-masala-powder': ['#7B2D26', '#521C17'], 'daniya-powder': ['#7D8C3C', '#576228'],
  'haldi-powder': ['#E0A80E', '#A97E06'], 'biryani-masala': ['#8A3B12', '#5E270A'], 'mirchi-powder': ['#C0281E', '#861A13'],
  'aamchur-powder': ['#C9A227', '#937517'], 'all-powder': ['#9B3A22', '#6A2716'], 'kandi-podi': ['#A86A2C', '#74481B'],
  'chakinalu': ['#D2862B', '#9A6019'], 'chakralu': ['#D2862B', '#9A6019'], 'khara-mixture': ['#C1561E', '#873B12'],
  'karam-janthukalu': ['#B9402A', '#80291A'], 'allu-chips': ['#E3A32B', '#AA7819'], 'bundhi': ['#D9701E', '#9F4F12'],
  'onion-whills': ['#9C4F8B', '#6C3560'], 'nuvvula-papad': ['#B98E4E', '#866535'], 'rice-papad': ['#C7A46A', '#937646'],
  'tomato-chilli-papad': ['#CF3E33', '#952A22'], 'muthyala-chudwa': ['#C9862E', '#93611C'], 'chakodi': ['#B8742A', '#86531A'],
  'makha-chips': ['#7E6A9E', '#58496F'], 'masala-murmura': ['#D08A2E', '#985F1C'], 'all-snacks': ['#C2621E', '#884312'],
  'chekkalu': ['#C27A2B', '#8D561A'], 'kaju-mixture': ['#B0702E', '#7C4E1D'],
  'sunnunda-laddu': ['#8E5A2B', '#613D1B'], 'dry-fruits-laddu': ['#7A3E2E', '#532A1F'], 'gondh-laddu': ['#B07A3A', '#7E5626'],
  'kova-gulab-jamun': ['#8C2F39', '#601F27'], 'kova-gulam-jamun': ['#8C2F39', '#601F27'], 'millets-laddu': ['#9A7B3F', '#6C5629'],
  'palli-patti': ['#B5763A', '#825325'], 'thill-patti': ['#A88A55', '#78623A'], 'sweet-chekki': ['#C08A3E', '#8C6328'],
  'ariselu': ['#9B4E2A', '#6B351B'],
};
// any product not listed gets a stable colour from this set
export const FALLBACK_COLORS = [['#C8401E', '#8E2810'], ['#2E6930', '#1C4A1F'], ['#8B261C', '#5C150F'], ['#B5651D', '#7C4210'], ['#A8326E', '#6E1C48'], ['#1F6F8B', '#134C61'], ['#6B4BA1', '#473170'], ['#D9661E', '#9E4410'], ['#3E7C59', '#28553C'], ['#9C3D54', '#6A2938']];

export function colorFor(name) {
  const k = slugify(name || '');
  if (PRODUCT_COLORS[k]) return PRODUCT_COLORS[k];
  let h = 0;
  for (const ch of k) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  return FALLBACK_COLORS[h % FALLBACK_COLORS.length];
}
