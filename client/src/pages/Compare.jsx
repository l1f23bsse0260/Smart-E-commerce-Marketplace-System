
import { Link } from 'react-router-dom';
import { useApp } from '../context.jsx';
import ProductImg from '../ProductImg.jsx';
import AiSummary from '../components/AiSummary.jsx';
import { buildInsights } from '../utils/compareInsights.js';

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

  const insights = buildInsights(a, b);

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

      <AiSummary key={a._id + b._id} ids={[a._id, b._id]} />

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
