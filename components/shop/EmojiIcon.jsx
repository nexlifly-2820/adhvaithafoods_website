// Shows an emoji typed in the admin (for example a meal icon on the pairings) as a drawn icon,
// so the website never shows emojis. Plain words are shown as they are.
import { Sunrise, Sun, Moon, Coffee, Soup, CookingPot, UtensilsCrossed, Flame, Leaf, Wheat, Cookie, Candy, Gift, Heart, Sparkles, Salad, Milk, Croissant, Popcorn, IceCreamBowl, CakeSlice } from 'lucide-react';

const MAP = [
  [/🌅|🌄|🌇/u, Sunrise],
  [/☀|🌞|🌤/u, Sun],
  [/🌙|🌛|🌜|🌃/u, Moon],
  [/☕|🍵|🫖/u, Coffee],
  [/🍚|🥣|🍲|🍜|🍙/u, Soup],
  [/🍛|🥘|🍳|🫕/u, CookingPot],
  [/🪔|🔥|🌶/u, Flame],
  [/🌿|🍃|🌱|🥬/u, Leaf],
  [/🌾|🫓|🥞/u, Wheat],
  [/🍪|🥨/u, Cookie],
  [/🍬|🍭|🍯/u, Candy],
  [/🎁/u, Gift],
  [/❤|💛|💚|🧡|💕/u, Heart],
  [/✨|⭐|🌟/u, Sparkles],
  [/🥗|🥒|🥕/u, Salad],
  [/🥛/u, Milk],
  [/🥐|🍞/u, Croissant],
  [/🍿/u, Popcorn],
  [/🍨|🍧|🍦/u, IceCreamBowl],
  [/🍰|🎂|🧁/u, CakeSlice],
];
const PICTO = /\p{Extended_Pictographic}/u;

export default function EmojiIcon({ e, size = 14, style, ...rest }) {
  const s = String(e || '').trim();
  if (!s) return null;
  if (!PICTO.test(s)) return <>{s}</>;
  const Icon = (MAP.find(([re]) => re.test(s)) || [null, UtensilsCrossed])[1];
  return <Icon size={size} aria-hidden="true" style={{ display: 'inline-block', verticalAlign: '-2px', flexShrink: 0, ...style }} {...rest} />;
}
