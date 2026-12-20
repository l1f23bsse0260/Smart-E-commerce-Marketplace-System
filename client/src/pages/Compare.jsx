
import { Link } from 'react-router-dom';
import { useApp } from '../context.jsx';
import ProductImg from '../ProductImg.jsx';

// FYP-10: Product comparison with Smart Comparison Insights
export default function Compare() {
  const { compare, toggleCompare, addToCart } = useApp();

  if (compare.length < 2) {
    return (
      <div className="emptybox">
        <h2>Pick two products to compare</h2>
        <p className="muted">
          Use the Compare button on any product.
          You have chosen {compare.length} of 2.
        </p>
        <Link to="/" className="btn-solid">Choose products</Link>
      </div>
    );
  }

  const [a, b] = compare;
  const cheaper = a.price === b.price ? null : a.price < b.price ? a : b;
  const diff = Math.abs(a.price - b.price);

  const priceWinner = a.price === b.price ? null : (a.price < b.price ? a : b);

  const stockWinner =
    Number(a.stock || 0) === Number(b.stock || 0)
      ? null
      : (Number(a.stock || 0) > Number(b.stock || 0) ? a : b);

  const sameCategory =
    String(a.category || '').toLowerCase() ===
    String(b.category || '').toLowerCase();

  const insights = [
    priceWinner
      ? `${priceWinner.name} offers the lower price, saving PKR ${diff.toLocaleString()} compared with the other product.`
      : 'Both products have the same listed price.',
    sameCategory
      ? `Both products belong to the ${a.category || 'same'} category, so price and availability may be useful deciding factors.`
      : `These products are from different categories (${a.category || 'uncategorized'} and ${b.category || 'uncategorized'}), so choose based on your intended use.`,
    stockWinner
      ? `${stockWinner.name} currently has more listed stock (${Number(stockWinner.stock || 0)} units).`
      : 'Both products have the same listed stock quantity.',
    a.brand === b.brand
      ? `Both products are from ${a.brand}; compare their individual features and descriptions.`
      : `The products are from different brands: ${a.brand} and ${b.brand}.`
  ];

  const rows = [
    ['Brand', (p) => p.brand],
    ['Category', (p) => p.category],
    ['Price', (p) => `PKR ${p.price.toLocaleString()}`],
    ['Stock', (p) => p.stock],
    ['Sold by', (p) => (p.sellerType === 'individual' ? 'Individual seller' : 'Brand store')],
    ['Description', (p) => p.description || '—'],
  ];

  return (
    <>
      <h1 className="pagetitle">Compare products</h1>

      <section className="smart-insights" aria-labelledby="smart-insights-title">
        <div className="smart-insights-heading">
          <div>
            <span className="smart-kicker">SHOPSPHERE PRODUCT ASSISTANT</span>
            <h2 id="smart-insights-title">Smart comparison insights</h2>
          </div>
          <span className="offline-pill">Offline · No API required</span>
        </div>

        <p className="smart-intro">
          A rule-based analysis of the two products you selected:
        </p>

        <ul>
          {insights.map((insight, index) => (
            <li key={index}>{insight}</li>
          ))}
        </ul>

        <p className="smart-note">
          These insights are generated from the product information stored in
          ShopSphere. They are decision-support suggestions, not a guarantee
          of product quality.
        </p>
      </section>

      <div className="verdict">
        {cheaper
          ? <><b>{cheaper.brand} {cheaper.name}</b> is cheaper by <b>PKR {diff.toLocaleString()}</b>.</>
          : 'Both products cost the same.'}
      </div>

      <div className="cmpgrid">
        {[a, b].map((p) => (
          <article
            className={'cmpcard' + (cheaper?._id === p._id ? ' best' : '')}
            key={p._id}
          >
            {cheaper?._id === p._id && <span className="ribbon">Lower price</span>}
            <div className="pimg"><ProductImg product={p} /></div>
            <h3>{p.name}</h3>
            <p className="muted">{p.brand}</p>
            <div className="row">
              <button onClick={() => addToCart(p)}>Add to cart</button>
              <button className="danger" onClick={() => toggleCompare(p)}>
                Remove
              </button>
            </div>
          </article>
        ))}
      </div>

      <table className="cmptable">
        <tbody>
          {rows.map(([label, fn]) => (
            <tr key={label}>
              <th>{label}</th>
              <td>{fn(a)}</td>
              <td>{fn(b)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </>
  );
}
