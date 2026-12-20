import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api.js';
import { useApp } from '../context.jsx';
import ProductImg from '../ProductImg.jsx';

// FYP-2 browse, FYP-4 filter, FYP-5 search
export default function Products() {
  const { addToCart, compare, toggleCompare } = useApp();
  const [products, setProducts] = useState([]);
  const [meta, setMeta] = useState({ brands: [], categories: [] });
  const [f, setF] = useState({ q: '', brand: '', category: '', minPrice: '', maxPrice: '' });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const shop = useRef(null);

  useEffect(() => { api('/products/meta').then(setMeta).catch(() => {}); }, []);
  useEffect(() => {
    const params = new URLSearchParams(Object.entries(f).filter(([, v]) => v));
    setLoading(true);
    api(`/products?${params}`)
      .then((d) => { setProducts(d); setError(''); })
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, [f]);

  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const loop = [...meta.brands, ...meta.brands, ...meta.brands, ...meta.brands];

  return (
    <>
      <section className="hero">
        <div className="hero-copy">
          <h1>Every brand.<br />One cart.</h1>
          <p>Compare Zara, J. and Khaadi side by side, then check out once.</p>
          <div className="row">
            <button className="btn-light" onClick={() => shop.current?.scrollIntoView({ behavior: 'smooth' })}>Start shopping</button>
            <Link className="btn-ghost" to="/compare">Compare products</Link>
          </div>
        </div>
        {loop.length > 0 && (
          <div className="marquee" aria-hidden="true">
            <div className="track">{loop.map((b, i) => <span key={i}>{b}</span>)}</div>
          </div>
        )}
      </section>

      <div ref={shop} className="toolbar">
        <input className="search" placeholder="Search kurtas, tees, jeans…" value={f.q} onChange={set('q')} />
        <div className="pills">
          <button className={'pill' + (f.brand === '' ? ' on' : '')} onClick={() => setF({ ...f, brand: '' })}>All brands</button>
          {meta.brands.map((b) => (
            <button key={b} className={'pill' + (f.brand === b ? ' on' : '')} onClick={() => setF({ ...f, brand: b })}>{b}</button>
          ))}
        </div>
        <div className="filters">
          <select value={f.category} onChange={set('category')}>
            <option value="">All categories</option>
            {meta.categories.map((c) => <option key={c}>{c}</option>)}
          </select>
          <input type="number" placeholder="Min PKR" value={f.minPrice} onChange={set('minPrice')} />
          <input type="number" placeholder="Max PKR" value={f.maxPrice} onChange={set('maxPrice')} />
        </div>
      </div>

      {error && <p className="error">{error}</p>}
      {!loading && !error && products.length === 0 && <p className="empty">No products match these filters. Clear a filter to see more.</p>}

      <div className="grid">
        {loading && products.length === 0 && Array.from({ length: 8 }).map((_, i) => <div key={i} className="pcard skeleton" />)}
        {products.map((p, idx) => {
          const on = compare.some((c) => c._id === p._id);
          return (
            <article className="pcard" key={p._id} style={{ '--i': Math.min(idx, 10) }}>
              <Link to={`/product/${p._id}`} className="pimg">
                <ProductImg product={p} />
                {p.sellerType === 'individual' && <span className="tag">Individual seller</span>}
              </Link>
              <div className="pbody">
                <h3><Link to={`/product/${p._id}`}>{p.name}</Link></h3>
                <p className="muted">{p.brand} · {p.category}</p>
                <div className="pfoot">
                  <b className="price">PKR {p.price.toLocaleString()}</b>
                  <button className="add" onClick={() => addToCart(p)}>Add to cart</button>
                </div>
                <button className={'chip' + (on ? ' on' : '')} onClick={() => toggleCompare(p)}>
                  {on ? 'In comparison' : 'Compare'}
                </button>
              </div>
            </article>
          );
        })}
      </div>
    </>
  );
}
