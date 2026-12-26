import { describe, it, expect, vi } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { MemoryRouter } from 'react-router-dom';
import Cart from '../src/pages/Cart.jsx';
import Compare from '../src/pages/Compare.jsx';

let app;
vi.mock('../src/context.jsx', () => ({ useApp: () => app }));

const a = { _id: '1', name: 'Shirt', brand: 'Khaadi', category: 'Men', price: 2000, stock: 5 };
const b = { _id: '2', name: 'Kurta', brand: 'Outfitters', category: 'Women', price: 3500, stock: 8 };

const render = (Page, state) => {
  app = { cart: [], compare: [], auth: null, ...state };
  return renderToStaticMarkup(<MemoryRouter><Page /></MemoryRouter>);
};

describe('Cart', () => {
  it('empty', () => expect(render(Cart, {})).toMatchSnapshot());
  it('one item, 5% discount', () => {
    const html = render(Cart, { cart: [{ product: a, qty: 1 }] });
    expect(html).toContain('Discount (5%)');
    expect(html).toMatchSnapshot();
  });
  it('many items, 10% discount, logged in', () => {
    const html = render(Cart, { cart: [{ product: a, qty: 2 }, { product: b, qty: 1 }], auth: { token: 't' } });
    expect(html).toContain('Discount (10%)');
    expect(html).toMatchSnapshot();
  });
});

describe('Compare', () => {
  it('less than 2 products', () => expect(render(Compare, { compare: [a] })).toMatchSnapshot());
  it('different products', () => expect(render(Compare, { compare: [a, b] })).toMatchSnapshot());
  it('same price, stock, brand, category', () =>
    expect(render(Compare, { compare: [a, { ...a, _id: '3', name: 'Polo' }] })).toMatchSnapshot());
});