import { Router } from 'express';
import mongoose from 'mongoose';
import Product from '../models/Product.js';
import { summarizeProducts } from '../services/gemini.js';

const router = Router();

const isProductPair = (ids) =>
  Array.isArray(ids) && ids.length === 2 && ids.every((id) => mongoose.isValidObjectId(id));

const hasRequiredData = (p) => Boolean(p.name) && Number.isFinite(p.price) && p.price >= 0;

const fallbackSummary = ([a, b]) => `AI is unavailable. ${a.name} costs PKR ${a.price}; ${b.name} costs PKR ${b.price}.`;

router.post('/compare', async (req, res) => {
  try {
    const { ids } = req.body;
    if (!isProductPair(ids)) return res.status(400).json({ message: 'Send two product ids' });

    const products = await Product.find({ _id: { $in: ids } })
      .select('name brand category price stock description').lean();
    if (products.length !== 2) return res.status(404).json({ message: 'Product not found' });

    if (!products.every(hasRequiredData)) return res.status(422).json({ message: 'Product data is incomplete' });

    try {
      res.json({ summary: await summarizeProducts(products) });
    } catch (err) {
      console.error(err.message);
      res.json({ summary: fallbackSummary(products), fallback: true });
    }
  } catch (err) {
    console.error(err.message);
    res.status(502).json({ message: 'AI summary unavailable' });
  }
});

export default router;