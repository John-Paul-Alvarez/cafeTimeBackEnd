# CafeTime Backend

Node.js/Express API for the CafeTime cafe ordering app. The backend handles user authentication, menu data, carts, checkout, Stripe test payments, receipt emails, order history, delivery simulation, reviews, discounts, and personalized recommendations.

Related frontend: [cafeTimeFrontEnd](https://github.com/John-Paul-Alvarez/cafeTimeFrontEnd)  
Live frontend demo: [cafe-time-front-end.vercel.app](https://cafe-time-front-end.vercel.app)

## Tech Stack

- Node.js
- Express
- MongoDB and Mongoose
- JWT authentication
- Stripe test payments
- Nodemailer and PDFKit receipts
- Jest, Supertest, and mongodb-memory-server

## Features

- Account signup, login, and current-user lookup with JWTs
- Menu listing, random menu preview, and development seed route
- Authenticated cart add, summary, quantity update, and remove workflows
- Saved delivery address and saved payment-card metadata
- Stripe charge flow with order creation and cart cleanup
- PDF/email receipt generation after successful payment
- Order history, reorder support, and delivered-status updates
- Delivery simulation with ETA/progress tracking
- Customer review creation and review listing
- Discount-code lookup
- Recommendation endpoint based on order history and recent popularity
- Health check endpoint reporting API and MongoDB connection state

## Project Structure

```text
server.js                 Express app entry point and route mounting
src/routes/               API route definitions
src/controllers/          Payment, cart, delivery, and recommendation handlers
src/models/               Mongoose schemas for users, orders, carts, menu items, reviews
src/services/             Delivery and ETA simulation logic
src/utils/                Email, receipt, pricing, and image utilities
src/database/             Shared auth/menu data-access helpers
__tests__/                Jest/Supertest integration-style tests
```

## Getting Started

### Prerequisites

- Node.js 18+
- npm
- MongoDB connection string
- Stripe test secret key for payment testing
- Gmail app password if receipt emails are enabled

### Install

```bash
npm install
```

### Configure Environment

Copy the example file and fill in your local values:

```bash
cp .env.example .env
```

Required variables:

| Variable | Purpose |
| --- | --- |
| `PORT` | Local API port. Defaults to `5000` if omitted. |
| `MONGO_URI` | MongoDB connection string. |
| `JWT_SECRET` | Secret used to sign and verify auth tokens. |
| `STRIPE_SECRET_KEY` | Stripe test secret key used by `/api/payment/process`. |
| `EMAIL_USER` | Gmail sender account for receipts. |
| `EMAIL_PASS` | Gmail app password for receipt emails. |
| `CAFE_LAT` | Cafe latitude used by delivery simulation. |
| `CAFE_LNG` | Cafe longitude used by delivery simulation. |

### Run

```bash
npm start
```

The API runs at:

```text
http://localhost:5000
```

### Test

```bash
npm test
```

The current test suite covers:

- `GET /api/health`
- `POST /api/auth/signup`
- `POST /api/auth/login`
- `GET /api/account/address`
- `POST /api/account/address`

Tests use `mongodb-memory-server` so they do not require a real MongoDB database.

## API Overview

Routes mounted in `server.js`:

| Method | Endpoint | Auth | Description |
| --- | --- | --- | --- |
| `GET` | `/` | No | API welcome response. |
| `GET` | `/api/health` | No | API health and MongoDB connection status. |
| `POST` | `/api/auth/signup` | No | Create a user and return a JWT. |
| `POST` | `/api/auth/login` | No | Authenticate a user and return a JWT. |
| `GET` | `/api/auth/me` | Yes | Return the current user without password data. |
| `GET` | `/api/menu` | No | Return all menu items. |
| `GET` | `/api/menu/preview` | No | Return four random menu items. |
| `GET` | `/api/menu/seed` | No | Seed default menu items for development. |
| `POST` | `/api/cart/add` | Yes | Add a menu item and customizations to the user's cart. |
| `GET` | `/api/cart/summary` | Yes | Return cart items and cart total. |
| `PATCH` | `/api/cart/:id` | Yes | Increase or decrease a cart line quantity. |
| `DELETE` | `/api/cart/:id` | Yes | Remove a cart line item. |
| `GET` | `/api/account/address` | Yes | Return the saved delivery address. |
| `POST` | `/api/account/address` | Yes | Create or update the saved delivery address. |
| `GET` | `/api/account/current` | Yes | Return the current user's email. |
| `POST` | `/api/payment/process` | Yes | Process Stripe payment, send receipt, create order, and start delivery. |
| `GET` | `/api/payment/saved` | Yes | Return saved payment-card metadata. |
| `POST` | `/api/payment/save` | Yes | Save payment-card metadata. |
| `GET` | `/api/orders` | Yes | Return the latest orders for the current user. |
| `POST` | `/api/orders/:id/reorder` | Yes | Build a reorder payload from a previous order. |
| `PATCH` | `/api/orders/:orderNumber/delivered` | Yes | Mark an order as delivered. |
| `GET` | `/api/delivery` | No | List active simulated deliveries. |
| `GET` | `/api/delivery/:orderId` | No | Return delivery status, progress, and ETA for an order. |
| `POST` | `/api/delivery/start` | No | Start a simulated delivery. |
| `POST` | `/api/reviews/create` | Optional | Create a customer review. |
| `GET` | `/api/reviews/my` | Optional | Return reviews for the current user when a valid JWT is provided. |
| `GET` | `/api/reviews/all` | No | Return recent customer reviews. |
| `GET` | `/api/discount/:code` | No | Return discount-code metadata if valid and not expired. |
| `GET` | `/api/recommendations?limit=8` | Yes | Return personalized or popular menu recommendations. |

Protected routes expect:

```text
Authorization: Bearer <jwt>
```

## Example Requests

Sign up:

```bash
curl -X POST http://localhost:5000/api/auth/signup \
  -H "Content-Type: application/json" \
  -d '{"username":"demo","email":"demo@example.com","password":"pass123"}'
```

Log in:

```bash
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"demo@example.com","password":"pass123"}'
```

Get cart summary:

```bash
curl http://localhost:5000/api/cart/summary \
  -H "Authorization: Bearer <jwt>"
```

## Security Notes

- Keep real secrets in `.env`; `.env` is ignored by Git.
- Use Stripe test keys while developing.
- Do not commit production database URLs, JWT secrets, email passwords, or Stripe secret keys.
- Rotate any credential immediately if it was ever committed publicly.

## Portfolio Notes

This backend is designed to show practical full-stack API work:

- Authenticated user workflows
- Database-backed cart/order models
- Payment and receipt handling
- Testable Express routes
- Real-world API documentation
- Separation between routes, controllers, models, services, and utilities
