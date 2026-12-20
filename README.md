# ShopSphere v1.0

Multi-brand fashion marketplace (MERN). Version 1.0 = simple, non-AI baseline.

## Run
Needs Node 18+ and MongoDB running locally (or a MongoDB Atlas URI).

```bash
# Terminal 1 - API
cd server && cp .env.example .env && npm install && npm run seed && npm run dev

# Terminal 2 - Web
cd client && npm install && npm run dev      # http://localhost:5173
```
Demo seller after seeding: `seller@shopsphere.pk` / `seller123`

## v1.0 stories (Jira keys: replace FYP with your project key)
| Key | Story | Main files |
|---|---|---|
| FYP-1 | Register and log in | server/src/routes/auth.js, middleware/auth.js, client/src/pages/Auth.jsx |
| FYP-2 | Browse products from multiple brands | routes/products.js, pages/Products.jsx |
| FYP-3 | View product details | routes/products.js (GET /:id), pages/ProductDetail.jsx |
| FYP-4 | Filter by brand, category, price | routes/products.js, pages/Products.jsx |
| FYP-5 | Search by product name | routes/products.js, pages/Products.jsx |
| FYP-6 | Add to cart | client/src/context.jsx, pages/Products.jsx |
| FYP-7 | View, update, remove cart items | context.jsx, pages/Cart.jsx |
| FYP-8 | Place order (cash on delivery) | routes/orders.js, models/Order.js, pages/Cart.jsx, pages/Orders.jsx |
| FYP-9 | Seller adds a product | routes/products.js (POST), pages/SellerAdd.jsx |
| FYP-10 | Compare two products side by side | pages/Compare.jsx |

## Commit rule
Every commit starts with its Jira key, e.g. `FYP-4: Add brand and price filters`.

## Design
Modern UI: animated hero banner, brand pills, hover/lift cards, toast feedback, cart summary, live seller preview, side-by-side compare.
All images are generated in the browser, so no internet is needed for pictures.
