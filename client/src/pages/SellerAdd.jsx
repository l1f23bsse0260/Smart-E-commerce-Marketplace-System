import { useState } from 'react';
import { api } from '../api.js';
import { useApp } from '../context.jsx';
import ProductImg from '../ProductImg.jsx';

// FYP-9: individual seller adds a product
export default function SellerAdd() {
  const { auth } = useApp();
  const empty = { name: '', brand: '', category: '', price: '', description: '', imageUrl: '', stock: 10 };
  const [form, setForm] = useState(empty);
  const [msg, setMsg] = useState('');
  const [error, setError] = useState('');
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  if (auth?.user?.role !== 'seller') return <div className="emptybox"><h2>Seller accounts only</h2><p className="muted">Register as an individual seller to list products.</p></div>;

  async function submit(e) {
    e.preventDefault();
    setMsg(''); setError('');
    try {
      await api('/products', { method: 'POST', token: auth.token, body: form });
      setMsg('Product listed. It now appears in the shop.');
      setForm(empty);
    } catch (err) {
      setError(err.message);
    }
  }

  const preview = { ...form, brand: form.brand || 'Brand', name: form.name || 'Product name' };
  return (
    <>
      <h1 className="pagetitle">List a product</h1>
      <div className="sellgrid">
        <form className="sellform" onSubmit={submit}>
          <label>Product name<input value={form.name} onChange={set('name')} required /></label>
          <div className="two">
            <label>Brand<input placeholder="e.g. Handmade" value={form.brand} onChange={set('brand')} required /></label>
            <label>Category<input placeholder="Men, Women…" value={form.category} onChange={set('category')} required /></label>
          </div>
          <div className="two">
            <label>Price (PKR)<input type="number" min="0" value={form.price} onChange={set('price')} required /></label>
            <label>Stock<input type="number" min="0" value={form.stock} onChange={set('stock')} /></label>
          </div>
          <label>Image URL (optional)<input value={form.imageUrl} onChange={set('imageUrl')} /></label>
          <label>Description<textarea value={form.description} onChange={set('description')} /></label>
          {msg && <p className="ok">{msg}</p>}
          {error && <p className="error">{error}</p>}
          <button className="lg" type="submit">List product</button>
        </form>
        <div className="previewbox">
          <p className="muted">Live preview</p>
          <article className="pcard">
            <div className="pimg"><ProductImg product={preview} /></div>
            <div className="pbody">
              <h3>{preview.name}</h3>
              <p className="muted">{preview.brand} · {form.category || 'Category'}</p>
              <b className="price">PKR {Number(form.price || 0).toLocaleString()}</b>
            </div>
          </article>
        </div>
      </div>
    </>
  );
}
