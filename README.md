# CafeTime Backend

Express and MongoDB backend for CafeTime, a cafe ordering platform with account login, menu browsing, cart checkout, Stripe test payments, receipt emails, order history, discounts, recommendations, reviews, and delivery tracking.

This repository is the API/service layer for the CafeTime frontend:

- Frontend repo: https://github.com/John-Paul-Alvarez/cafeTimeFrontEnd
- Live frontend: https://cafe-time-front-end.vercel.app

## What It Shows

- REST API design with route/controller/model separation
- JWT authentication and password hashing
- MongoDB persistence through Mongoose models
- Cart, checkout, order, account, review, and recommendation workflows
- Stripe test payment handling and email receipt generation
- Delivery simulation with route lookup, ETA calculation, and status updates
- Jest/Supertest backend tests using an in-memory MongoDB server

## Tech Stack

- Node.js
- Express
- MongoDB and Mongoose
- JWT and bcrypt
- Stripe
- Nodemailer
- OSRM route API
- Jest, Supertest, and mongodb-memory-server

## API Areas

| Area | Base Route | Purpose |
| --- | --- | --- |
| Health | `/api/health` | Service and database status |
| Auth | `/api/auth` | Signup, login, and current-user lookup |
| Account | `/api/account` | Saved delivery address and user account data |
| Menu | `/api/menu` | Menu item listing, preview, and seed data |
| Cart | `/api/cart` | Authenticated cart add, update, delete, and summary |
| Payment | `/api/payment` | Stripe payment processing and saved-card display data |
| Orders | `/api/orders` | Order history, reorder flow, and delivered status |
| Delivery | `/api/delivery` | Delivery start, listing, tracking, ETA, and status state |
| Reviews | `/api/reviews` | Review creation and listing |
| Discounts | `/api/discount` | Discount-code validation |
| Recommendations | `/api/recommendations` | Menu recommendations based on order history |

## Getting Started

```bash
npm install
cp .env.example .env
npm start
```

The API runs on `http://localhost:5000` by default.

## Environment Variables

Create a `.env` file using `.env.example` as the starting point.

```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/cafetime
JWT_SECRET=replace-with-a-long-random-secret
STRIPE_SECRET_KEY=sk_test_replace_me
EMAIL_USER=your_email@example.com
EMAIL_PASS=your_email_app_password
CAFE_LAT=43.7758589718507
CAFE_LNG=-79.43421755936552
```

Do not commit real `.env` files, Stripe keys, database credentials, or email app passwords.

## Tests

```bash
npm test
```

The test suite covers the health endpoint, authentication flow, and saved-address API with `mongodb-memory-server`.

## Project Structure

```text
src/
  controllers/   Request handlers for payment, cart, delivery, and recommendations
  database/      Authentication and user persistence helpers
  helpers/       Payment-to-delivery workflow helpers
  middleware/    JWT authentication middleware
  models/        Mongoose schemas
  routes/        Express route modules
  services/      Delivery simulation, ETA, and routing services
  utils/         Pricing and email utilities
__tests__/       Jest/Supertest API tests
```

## Portfolio Notes

CafeTime is useful interview evidence because it is not just a static UI. It connects real product flows across authentication, database state, cart operations, checkout, receipts, order history, and delivery tracking.
