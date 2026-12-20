
import { Router } from 'express';
import Product from '../models/Product.js';
import Order from '../models/Order.js';
import { requireAuth } from '../middleware/auth.js';

const router = Router();

// FYP-8: Place an order (cash on delivery).
// Prices and discounts are calculated securely on the server.
router.post('/', requireAuth, async (req, res) => {
  const { items, address } = req.body;

  if (!Array.isArray(items) || items.length === 0 || !address) {
    return res.status(400).json({
      message: 'Cart items and delivery address are required',
    });
  }

  const lines = [];
  let subtotal = 0;
  let itemCount = 0;

  for (const it of items) {
    const product = await Product.findById(it.productId);
    const qty = Number(it.qty);

    if (!product || !Number.isInteger(qty) || qty < 1) {
      return res.status(400).json({
        message: 'Invalid item in cart',
      });
    }

    if (product.stock < qty) {
      return res.status(409).json({
        message: `Only ${product.stock} left of ${product.name}`,
      });
    }

    lines.push({
      product: product._id,
      name: product.name,
      price: product.price,
      qty,
    });

    subtotal += product.price * qty;
    itemCount += qty;
  }

  // Automatic discount:
  // One unit = 5% discount.
  // Two or more units = 10% discount.
  const discountPercent =
    itemCount === 1 ? 5 : itemCount > 1 ? 10 : 0;

  const discountAmount =
    Math.round(subtotal * discountPercent) / 100;

  const total = subtotal - discountAmount;

  // Update product stock.
  for (const line of lines) {
    await Product.updateOne(
      { _id: line.product },
      { $inc: { stock: -line.qty } }
    );
  }

  // Save order and discount details.
  const order = await Order.create({
    user: req.user.id,
    items: lines,
    subtotal,
    discountPercent,
    discountAmount,
    total,
    address,
  });

  res.status(201).json(order);
});

// FYP-8: Get logged-in user's orders.
router.get('/mine', requireAuth, async (req, res) => {
  const orders = await Order.find({
    user: req.user.id,
  }).sort({ createdAt: -1 });

  res.json(orders);
});

export default router;
