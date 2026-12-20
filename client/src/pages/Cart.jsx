import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api } from '../api.js';
import { useApp } from '../context.jsx';
import ProductImg from '../ProductImg.jsx';

// FYP-7 view/update/remove cart, FYP-8 place order (COD)
export default function Cart() {
  const { cart, setQty, removeFromCart, clearCart, auth } = useApp();
  const nav = useNavigate();
  const [address, setAddress] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const total = cart.reduce((s, i) => s + i.product.price * i.qty, 0);

  async function placeOrder() {
    setError(''); setBusy(true);
    try {
      await api('/orders', {
        method: 'POST', token: auth.token,
        body: { address, items: cart.map((i) => ({ productId: i.product._id, qty: i.qty })) },
      });
      clearCart();
      nav('/orders');
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  }

  if (cart.length === 0) {
    return (
      <div className="emptybox">
        <h2>Your cart is empty</h2>
        <p className="muted">Add something you like and it will show up here.</p>
        <Link to="/" className="btn-solid">Browse products</Link>
      </div>
    );
  }
  return (
    <>
      <h1 className="pagetitle">Your cart</h1>
      <div className="cartgrid">
        <div>
          {cart.map(({ product, qty }) => (
            <div className="cartitem" key={product._id}>
              <div className="thumb"><ProductImg product={product} /></div>
              <div className="ci-info">
                <Link to={`/product/${product._id}`}><b>{product.name}</b></Link>
                <span className="muted">{product.brand} · PKR {product.price.toLocaleString()}</span>
                <div className="stepper">
                  <button onClick={() => setQty(product._id, qty - 1)} disabled={qty <= 1} aria-label="Decrease">−</button>
                  <span>{qty}</span>
                  <button onClick={() => setQty(product._id, qty + 1)} aria-label="Increase">+</button>
                </div>
              </div>
              <div className="ci-end">
                <b>PKR {(product.price * qty).toLocaleString()}</b>
                <button className="danger" onClick={() => removeFromCart(product._id)}>Remove</button>
              </div>
            </div>
          ))}
        </div>
        <aside className="summary">
          <h3>Order summary</h3>
          <div className="sumrow"><span>Subtotal</span><span>PKR {total.toLocaleString()}</span></div>
          <div className="sumrow"><span>Delivery</span><span>Free</span></div>
          <div className="sumrow total"><span>Total</span><span>PKR {total.toLocaleString()}</span></div>
          {auth ? (
            <>
              <label>Delivery address<textarea placeholder="House, street, city" value={address} onChange={(e) => setAddress(e.target.value)} /></label>
              <p className="muted">Payment: cash on delivery</p>
              {error && <p className="error">{error}</p>}
              <button className="lg full" disabled={!address.trim() || busy} onClick={placeOrder}>{busy ? 'Placing order…' : 'Place order'}</button>
            </>
          ) : (
            <Link to="/login" className="btn-solid full center">Log in to order</Link>
          )}
        </aside>
      </div>
    </>
  );
}
