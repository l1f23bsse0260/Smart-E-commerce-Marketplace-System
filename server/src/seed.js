import 'dotenv/config';
import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import Product from './models/Product.js';
import User from './models/User.js';

const img = (t) => `https://placehold.co/400x300?text=${encodeURIComponent(t)}`;
const items = [
  ['Basic Cotton Tee', 'Zara', 'Men', 3990, 'Regular fit cotton t-shirt.'],
  ['Slim Fit Jeans', 'Zara', 'Men', 7990, 'Stretch denim, slim fit.'],
  ['Linen Shirt', 'Zara', 'Men', 5990, 'Lightweight linen shirt.'],
  ['Embroidered Kurta', 'J.', 'Women', 6500, 'Cambric kurta with embroidery.'],
  ['Cotton Shalwar Kameez', 'J.', 'Men', 5200, 'Plain 2-piece cotton suit.'],
  ['Printed Lawn Suit', 'Khaadi', 'Women', 7400, '3-piece printed lawn.'],
  ['Cotton Kurta', 'Khaadi', 'Men', 4800, 'Everyday cotton kurta.'],
  ['Basic Cotton Tee', 'Khaadi', 'Men', 2900, 'Round-neck cotton tee.'],
  ['Embroidered Kurta', 'Khaadi', 'Women', 6900, 'Embroidered kurta, regular fit.'],
  ['Denim Jacket', 'J.', 'Men', 8900, 'Classic denim jacket.'],
];

await mongoose.connect(process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/shopsphere');
await Product.deleteMany({});
await Product.insertMany(
  items.map(([name, brand, category, price, description]) => ({
    name, brand, category, price, description, imageUrl: img(`${brand} ${name}`), stock: 20, sellerType: 'brand',
  }))
);
if (!(await User.findOne({ email: 'seller@shopsphere.pk' }))) {
  await User.create({ name: 'Demo Seller', email: 'seller@shopsphere.pk', password: await bcrypt.hash('seller123', 10), role: 'seller' });
}
console.log(`Seeded ${items.length} products. Demo seller: seller@shopsphere.pk / seller123`);
await mongoose.disconnect();
