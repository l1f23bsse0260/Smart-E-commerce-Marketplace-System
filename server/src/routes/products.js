import { Router } from 'express';
import Product from '../models/Product.js';
import { requireAuth, requireSeller } from '../middleware/auth.js';

const router = Router();

// FYP-2, FYP-4, FYP-5: browse + filter + search
router.get('/', async (req, res) => {
  const { q, brand, category, minPrice, maxPrice } = req.query;
  const filter = {};
  if (q) filter.name = { $regex: q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), $options: 'i' };
  if (brand) filter.brand = brand;
  if (category) filter.category = category;
  if (minPrice || maxPrice) {
    filter.price = {};
    if (minPrice) filter.price.$gte = Number(minPrice);
    if (maxPrice) filter.price.$lte = Number(maxPrice);
  }
  const products = await Product.find(filter).sort({ createdAt: -1 });
  res.json(products);
});

// Filter options
router.get('/meta', async (_req, res) => {
  const [brands, categories] = await Promise.all([Product.distinct('brand'), Product.distinct('category')]);
  res.json({ brands, categories });
});

// FYP-3: product detail
router.get('/:id', async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) return res.status(404).json({ message: 'Product not found' });
    res.json(product);
  } catch {
    res.status(400).json({ message: 'Invalid product id' });
  }
});

// FYP-9: seller adds a product
router.post('/', requireAuth, requireSeller, async (req, res) => {
  const { name, brand, category, price, description, imageUrl, stock } = req.body;
  if (!name || !brand || !category || price === undefined || Number(price) < 0) {
    return res.status(400).json({ message: 'Name, brand, category and a valid price are required' });
  }
  const product = await Product.create({
    name, brand, category, price: Number(price), description, imageUrl,
    stock: Number(stock ?? 10),
    sellerType: 'individual',
    seller: req.user.id,
  });
  res.status(201).json(product);
});

export default router;
