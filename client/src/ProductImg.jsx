// Generates a brand-coloured product image locally (no internet needed).
const BRAND = { Zara: ['#1c2028', '#4c5565'], 'J.': ['#0d5c52', '#35a592'], Khaadi: ['#7d2744', '#d9708f'] };
const OTHER = [['#2b3cff', '#8a94ff'], ['#9a5200', '#f2b45e'], ['#46297f', '#a183dc']];

function colours(brand) {
  if (BRAND[brand]) return BRAND[brand];
  let h = 0;
  for (const c of brand || '?') h = (h * 31 + c.charCodeAt(0)) % OTHER.length;
  return OTHER[h];
}
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

function art(product) {
  const [a, b] = colours(product.brand);
  const letter = esc((product.brand || '?').charAt(0).toUpperCase());
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="480" height="560" viewBox="0 0 480 560">
    <defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient></defs>
    <rect width="480" height="560" fill="url(#g)"/>
    <text x="50%" y="56%" font-family="Georgia,serif" font-size="360" font-weight="700" fill="#fff" fill-opacity="0.16" text-anchor="middle" dominant-baseline="middle">${letter}</text>
    <text x="28" y="526" font-family="Arial,sans-serif" font-size="22" font-weight="700" fill="#fff" fill-opacity="0.9">${esc(product.brand)}</text>
  </svg>`;
  return 'data:image/svg+xml;utf8,' + encodeURIComponent(svg);
}

export default function ProductImg({ product }) {
  const fallback = art(product);
  const useUrl = product.imageUrl && !product.imageUrl.includes('placehold.co');
  return (
    <img
      src={useUrl ? product.imageUrl : fallback}
      alt={product.name}
      loading="lazy"
      onError={(e) => { e.currentTarget.onerror = null; e.currentTarget.src = fallback; }}
    />
  );
}
