import { Router } from 'express';
import mongoose from 'mongoose';
import Product from '../models/Product.js';

const router = Router();
const MODEL = process.env.GEMINI_MODEL || 'gemini-3.6-flash';

router.post('/compare', async (req, res) => {
  try {
    const { ids } = req.body;
    if (!Array.isArray(ids) || ids.length !== 2 || !ids.every((id) => mongoose.isValidObjectId(id))) {
      return res.status(400).json({ message: 'Send two product ids' });
    }
    const products = await Product.find({ _id: { $in: ids } })
      .select('name brand category price stock description').lean();
    if (products.length !== 2) return res.status(404).json({ message: 'Product not found' });

    const prompt = `Compare these two products for a shopper in under 80 words. Use only this data: ${JSON.stringify(products)}`;
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'x-goog-api-key': process.env.GEMINI_API_KEY },
        body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }] }),
        signal: AbortSignal.timeout(60000),
      }
    );
    if (!response.ok) throw new Error(`Gemini status ${response.status}`);
    const data = await response.json();
    const summary = data.candidates?.[0]?.content?.parts?.map((p) => p.text).join('');
    if (!summary) throw new Error('Empty Gemini response');
    res.json({ summary });
  } catch (err) {
    console.error(err.message);
    res.status(502).json({ message: 'AI summary unavailable' });
  }
});

export default router;