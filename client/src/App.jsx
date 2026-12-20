import { Link, NavLink, Route, Routes } from 'react-router-dom';
import { useApp } from './context.jsx';
import Products from './pages/Products.jsx';
import ProductDetail from './pages/ProductDetail.jsx';
import Auth from './pages/Auth.jsx';
import Cart from './pages/Cart.jsx';
import Orders from './pages/Orders.jsx';
import SellerAdd from './pages/SellerAdd.jsx';
import Compare from './pages/Compare.jsx';

export default function App() {
  const { auth, logout, cart, compare, toast } = useApp();
  const count = cart.reduce((n, i) => n + i.qty, 0);
  return (
    <>
      <nav className="nav">
        <Link to="/" className="logo">ShopSphere</Link>
        <div className="navlinks">
          <NavLink to="/" end>Shop</NavLink>
          <NavLink to="/compare">Compare{compare.length > 0 && <span className="badge">{compare.length}</span>}</NavLink>
          {auth?.user?.role === 'seller' && <NavLink to="/seller/add">Sell</NavLink>}
          {auth && <NavLink to="/orders">Orders</NavLink>}
        </div>
        <span className="spacer" />
        <NavLink to="/cart" className="cartlink">
          Cart{count > 0 && <span key={count} className="badge pop">{count}</span>}
        </NavLink>
        {auth ? (
          <>
            <span className="hello">Hi, {auth.user.name.split(' ')[0]}</span>
            <button className="btn-ghost-dark" onClick={logout}>Log out</button>
          </>
        ) : (
          <Link to="/login" className="btn-solid">Log in</Link>
        )}
      </nav>
      <main className="container">
        <Routes>
          <Route path="/" element={<Products />} />
          <Route path="/product/:id" element={<ProductDetail />} />
          <Route path="/login" element={<Auth />} />
          <Route path="/cart" element={<Cart />} />
          <Route path="/orders" element={<Orders />} />
          <Route path="/seller/add" element={<SellerAdd />} />
          <Route path="/compare" element={<Compare />} />
        </Routes>
      </main>
      <footer className="footer"><b>ShopSphere</b><span className="muted">One cart for every brand · Final Year Project</span></footer>
      {toast && <div className="toast" role="status" key={toast}>{toast}</div>}
    </>
  );
}
