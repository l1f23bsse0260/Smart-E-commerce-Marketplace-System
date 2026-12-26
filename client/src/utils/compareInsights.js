const stockOf = (p) => Number(p.stock || 0);

function priceInsight(a, b) {
  if (a.price === b.price) return 'Both products have the same listed price.';
  const cheaper = a.price < b.price ? a : b;
  const diff = Math.abs(a.price - b.price);
  return `${cheaper.name} offers the lower price, saving PKR ${diff.toLocaleString()} compared with the other product.`;
}

function categoryInsight(a, b) {
  const same = String(a.category || '').toLowerCase() === String(b.category || '').toLowerCase();
  if (same) return `Both products belong to the ${a.category || 'same'} category, so price and availability may be useful deciding factors.`;
  return `These products are from different categories (${a.category || 'uncategorized'} and ${b.category || 'uncategorized'}), so choose based on your intended use.`;
}

function stockInsight(a, b) {
  if (stockOf(a) === stockOf(b)) return 'Both products have the same listed stock quantity.';
  const winner = stockOf(a) > stockOf(b) ? a : b;
  return `${winner.name} currently has more listed stock (${stockOf(winner)} units).`;
}

function brandInsight(a, b) {
  if (a.brand === b.brand) return `Both products are from ${a.brand}; compare their individual features and descriptions.`;
  return `The products are from different brands: ${a.brand} and ${b.brand}.`;
}

export function buildInsights(a, b) {
  return [priceInsight(a, b), categoryInsight(a, b), stockInsight(a, b), brandInsight(a, b)];
}