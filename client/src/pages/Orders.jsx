import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api.js';
import { useApp } from '../context.jsx';

export default function Orders() {
  const { auth } = useApp();
  const [orders, setOrders] = useState([]);
  const [error, setError] = useState('');

  useEffect(() => {
    if (auth) api('/orders/mine', { token: auth.token }).then(setOrders).catch((e) => setError(e.message));
  }, [auth]);

  if (!auth) return <div className="emptybox"><h2>Log in to see your orders</h2><Link to="/login" className="btn-solid">Log in</Link></div>;
  return (
    <>
      <h1 className="pagetitle">My orders</h1>
      {error && <p className="error">{error}</p>}
      {orders.length === 0 && !error && <div className="emptybox"><h2>No orders yet</h2><p className="muted">Your placed orders will appear here.</p><Link to="/" className="btn-solid">Start shopping</Link></div>}
      {orders.map((o) => (
        <div className="order" key={o._id}>
          <div className="order-head">
            <div><b>Order #{o._id.slice(-6).toUpperCase()}</b><span className="muted"> · {new Date(o.createdAt).toLocaleDateString()}</span></div>
            <span className="status">{o.status}</span>
          </div>
          {o.items.map((i, k) => (
            <div className="order-line" key={k}><span>{i.qty} × {i.name}</span><span>PKR {(i.price * i.qty).toLocaleString()}</span></div>
          ))}
          <div className="order-foot">
            <span className="muted">Deliver to: {o.address} · {o.paymentMethod}</span>
            <b>PKR {o.total.toLocaleString()}</b>
          </div>
        </div>
      ))}
    </>
  );
}
