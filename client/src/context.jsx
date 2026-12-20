import { createContext, useContext, useEffect, useState } from 'react';

const Ctx = createContext(null);
export const useApp = () => useContext(Ctx);

const load = (key, fallback) => {
  try { return JSON.parse(localStorage.getItem(key)) ?? fallback; } catch { return fallback; }
};

export function AppProvider({ children }) {
  const [auth, setAuth] = useState(() => load('auth', null)); // { token, user }
  const [cart, setCart] = useState(() => load('cart', [])); // [{ product, qty }]
  const [compare, setCompare] = useState([]); // up to 2 products
  const [toast, setToast] = useState('');

  useEffect(() => localStorage.setItem('auth', JSON.stringify(auth)), [auth]);
  useEffect(() => localStorage.setItem('cart', JSON.stringify(cart)), [cart]);
  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(''), 2200);
    return () => clearTimeout(t);
  }, [toast]);

  // FYP-6 / FYP-7: cart actions
  const addToCart = (product) => {
    setCart((c) => {
      const found = c.find((i) => i.product._id === product._id);
      return found
        ? c.map((i) => (i.product._id === product._id ? { ...i, qty: i.qty + 1 } : i))
        : [...c, { product, qty: 1 }];
    });
    setToast(`${product.name} added to cart`);
  };
  const setQty = (id, qty) =>
    setCart((c) => c.map((i) => (i.product._id === id ? { ...i, qty: Math.max(1, qty) } : i)));
  const removeFromCart = (id) => setCart((c) => c.filter((i) => i.product._id !== id));
  const clearCart = () => setCart([]);

  // FYP-10: comparison list
  const toggleCompare = (product) =>
    setCompare((c) =>
      c.some((p) => p._id === product._id)
        ? c.filter((p) => p._id !== product._id)
        : c.length < 2 ? [...c, product] : [c[1], product]
    );

  const logout = () => setAuth(null);

  return (
    <Ctx.Provider value={{ auth, setAuth, logout, cart, addToCart, setQty, removeFromCart, clearCart, compare, toggleCompare, toast }}>
      {children}
    </Ctx.Provider>
  );
}
