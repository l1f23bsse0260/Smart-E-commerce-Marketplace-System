import test from 'node:test';
import assert from 'node:assert/strict';
import express from 'express';
import Product from '../src/models/Product.js';
import aiRoutes from '../src/routes/ai.js';

const realFetch = globalThis.fetch;
const ids = ['a'.repeat(24), 'b'.repeat(24)];

async function call(body, { products = [{ name: 'A', price: 1 }, { name: 'B', price: 2 }], gemini } = {}) {
  Product.find = () => ({ select: () => ({ lean: async () => products }) });
  globalThis.fetch = async () => gemini;
  const app = express();
  app.use(express.json());
  app.use('/api/ai', aiRoutes);
  const server = app.listen(0);
  const res = await realFetch(`http://localhost:${server.address().port}/api/ai/compare`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  const result = [res.status, await res.json()];
  server.close();
  return result;
}

const reply = (data, ok = true) => ({ ok, status: ok ? 200 : 500, json: async () => data });

test('success', async () => {
  const gemini = reply({ candidates: [{ content: { parts: [{ text: 'Hello ' }, { text: 'world' }] } }] });
  assert.deepEqual(await call({ ids }, { gemini }), [200, { summary: 'Hello world' }]);
});
test('invalid ids', async () => {
  assert.deepEqual(await call({ ids: ['1'] }), [400, { message: 'Send two product ids' }]);
});
test('product not found', async () => {
  assert.deepEqual(await call({ ids }, { products: [] }), [404, { message: 'Product not found' }]);
});
test('Gemini error', async () => {
  assert.deepEqual(await call({ ids }, { gemini: reply({}, false) }), [200, { summary: 'AI is unavailable. A costs PKR 1; B costs PKR 2.', fallback: true }]);
});
test('empty Gemini reply', async () => {
  assert.deepEqual(await call({ ids }, { gemini: reply({}) }), [200, { summary: 'AI is unavailable. A costs PKR 1; B costs PKR 2.', fallback: true }]);
});
test('incomplete product data', async () => {
  assert.deepEqual(await call({ ids }, { products: [{ name: 'A' }, { name: 'B' }] }), [422, { message: 'Product data is incomplete' }]);
});
