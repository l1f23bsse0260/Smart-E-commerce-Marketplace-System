import { Router } from 'express';
import Product from '../models/Product.js';
import Order from '../models/Order.js';
import { requireAuth } from '../middleware/auth.js';

const router = Router();

// FYP-8: place an order (cash on delivery). Prices are always read from the DB, never trusted from the client.
router.post('/', requireAuth, async (req, res) => {
  const { items, address } = req.body;
  if (!Array.isArray(items) || items.length === 0 || !address) {
    return res.status(400).json({ message: 'Cart items and delivery address are required' });
  }
  const lines = [];
  let total = 0;
  for (const it of items) {
    const product = await Product.findById(it.productId);
    const qty = Number(it.qty);
    if (!product || !Number.isInteger(qty) || qty < 1) {
      return res.status(400).json({ message: 'Invalid item in cart' });
    }
    if (product.stock < qty) {
      return res.status(409).json({ message: `Only ${product.stock} left of ${product.name}` });
    }
    lines.push({ product: product._id, name: product.name, price: product.price, qty });
    total += product.price * qty;
  }
  for (const l of lines) await Product.updateOne({ _id: l.product }, { $inc: { stock: -l.qty } });
  const order = await Order.create({ user: req.user.id, items: lines, total, address });
  res.status(201).json(order);
});

router.get('/mine', requireAuth, async (req, res) => {
  const orders = await Order.find({ user: req.user.id }).sort({ createdAt: -1 });
  res.json(orders);
});

export default router;
