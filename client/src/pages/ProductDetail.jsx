import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { api } from '../api.js';
import { useApp } from '../context.jsx';
import ProductImg from '../ProductImg.jsx';

// FYP-3: product detail
export default function ProductDetail() {
  const { id } = useParams();
  const { addToCart, compare, toggleCompare } = useApp();
  const [p, setP] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => { api(`/products/${id}`).then(setP).catch((e) => setError(e.message)); }, [id]);

  if (error) return <p className="error">{error}</p>;
  if (!p) return <div className="skeleton big" />;
  const on = compare.some((c) => c._id === p._id);
  return (
    <>
      <Link to="/" className="back">← Back to shop</Link>
      <div className="detail2">
        <div className="detail-img"><ProductImg product={p} /></div>
        <div className="detail-info">
          <span className="brandtag">{p.brand}</span>
          <h1>{p.name}</h1>
          <p className="big-price">PKR {p.price.toLocaleString()}</p>
          <p className="desc">{p.description || 'No description provided.'}</p>
          <ul className="facts">
            <li><span>Category</span><b>{p.category}</b></li>
            <li><span>Sold by</span><b>{p.sellerType === 'individual' ? 'Individual seller' : 'Brand store'}</b></li>
            <li><span>Availability</span><b className={p.stock > 0 ? 'ok' : 'error'}>{p.stock > 0 ? `${p.stock} in stock` : 'Out of stock'}</b></li>
          </ul>
          <div className="row">
            <button className="lg" disabled={p.stock === 0} onClick={() => addToCart(p)}>Add to cart</button>
            <button className={'lg outline' + (on ? ' on' : '')} onClick={() => toggleCompare(p)}>{on ? 'In comparison' : 'Compare'}</button>
          </div>
        </div>
      </div>
    </>
  );
}
