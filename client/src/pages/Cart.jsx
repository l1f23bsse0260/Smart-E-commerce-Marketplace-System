
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api } from '../api.js';
import { useApp } from '../context.jsx';
import ProductImg from '../ProductImg.jsx';

// FYP-7: View/update/remove cart
// FYP-8: Place order (COD)
// FYP-12: Automatic cart discount
export default function Cart() {
  const { cart, setQty, removeFromCart, clearCart, auth } = useApp();
  const nav = useNavigate();

  const [address, setAddress] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  // Calculate cart subtotal and total quantity
  const subtotal = cart.reduce(
    (sum, item) => sum + item.product.price * item.qty,
    0
  );

  const itemCount = cart.reduce(
    (sum, item) => sum + item.qty,
    0
  );

  // Discount rules
  const discountPercent =
    itemCount === 1 ? 5 : itemCount > 1 ? 10 : 0;

  const discountAmount = subtotal * discountPercent / 100;
  const total = subtotal - discountAmount;

  async function placeOrder() {
    setError('');
    setBusy(true);

    try {
      await api('/orders', {
        method: 'POST',
        token: auth.token,
        body: {
          address,
          items: cart.map((item) => ({
            productId: item.product._id,
            qty: item.qty
          }))
        }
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
        <p className="muted">
          Add something you like and it will show up here.
        </p>
        <Link to="/" className="btn-solid">
          Browse products
        </Link>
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
              <div className="thumb">
                <ProductImg product={product} />
              </div>

              <div className="ci-info">
                <Link to={`/product/${product._id}`}>
                  <b>{product.name}</b>
                </Link>

                <span className="muted">
                  {product.brand} · PKR {product.price.toLocaleString()}
                </span>

                <div className="stepper">
                  <button
                    onClick={() => setQty(product._id, qty - 1)}
                    disabled={qty <= 1}
                    aria-label="Decrease"
                  >
                    −
                  </button>

                  <span>{qty}</span>

                  <button
                    onClick={() => setQty(product._id, qty + 1)}
                    aria-label="Increase"
                  >
                    +
                  </button>
                </div>
              </div>

              <div className="ci-end">
                <b>
                  PKR {(product.price * qty).toLocaleString()}
                </b>

                <button
                  className="danger"
                  onClick={() => removeFromCart(product._id)}
                >
                  Remove
                </button>
              </div>
            </div>
          ))}
        </div>

        <aside className="summary">
          <h3>Order summary</h3>

          <div className="sumrow">
            <span>Items</span>
            <span>{itemCount}</span>
          </div>

          <div className="sumrow">
            <span>Subtotal</span>
            <span>PKR {subtotal.toLocaleString()}</span>
          </div>

          <div className="sumrow discount">
            <span>Discount ({discountPercent}%)</span>
            <span>
              − PKR {discountAmount.toLocaleString()}
            </span>
          </div>

          <p className="discount-note">
            {itemCount === 1
              ? '5% discount applied to one item.'
              : '10% multi-item discount applied.'}
          </p>

          <div className="sumrow">
            <span>Delivery</span>
            <span>Free</span>
          </div>

          <div className="sumrow total">
            <span>Final total</span>
            <span>PKR {total.toLocaleString()}</span>
          </div>

          {auth ? (
            <>
              <label>
                Delivery address
                <textarea
                  placeholder="House, street, city"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                />
              </label>

              <p className="muted">
                Payment: cash on delivery
              </p>

              {error && <p className="error">{error}</p>}

              <button
                className="lg full"
                disabled={!address.trim() || busy}
                onClick={placeOrder}
              >
                {busy ? 'Placing order…' : 'Place order'}
              </button>
            </>
          ) : (
            <Link to="/login" className="btn-solid full center">
              Log in to order
            </Link>
          )}
        </aside>
      </div>
    </>
  );
}
