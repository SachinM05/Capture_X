# CaptureX — Project Overview

## One-line Summary
CaptureX is a small e‑commerce demo: a Vite + React + TypeScript frontend with Tailwind, backed by a Node + Express API using MongoDB Atlas for persistence and Razorpay for demo payments.

## Tech Stack
- Frontend: Vite, React, TypeScript, Tailwind CSS
- State & Routing: React Context (Auth, Cart, Toast), react-router
- Backend: Node.js, Express, official MongoDB driver
- Payments: Razorpay (test keys for demo)
- Persistence: MongoDB Atlas (configured via `backend/.env`)

## Purpose & Scope
- Demonstrates product browsing, cart management, checkout and a Razorpay-powered demo payment flow.
- Focused on user flows; admin UI/components were removed to keep the app simple and user-focused.

## Key Features
- Product catalog and filtering (products are seeded from `src/data/products.json`).
- Product detail views with add-to-cart.
- Cart UI and order summary with shipping/tax logic.
- Checkout flow that collects customer details and selected payment method.
- Payment page that opens Razorpay checkout for card/UPI, and supports Cash-on-Delivery (COD) as a simulated path.
- Authentication with JWT tokens (signup/login) — user records stored in MongoDB.

## Important Files & Where to Look
- Frontend entry & routing: `src/main.tsx`, `src/App.tsx`
- Pages: `src/pages/*` (Home, Products, ProductDetails, Cart, Checkout, Payment, OrderConfirmation, Login)
- Components: `src/components/*` (ProductGrid, ProductCard, cart components)
- Contexts: `src/context/AuthContext.tsx`, `src/context/CartContext.tsx`, `src/context/ToastContext.tsx`
- Data: `src/data/products.json` (seed products)
- Backend server: `backend/server.js`
- Backend env: `backend/.env` (server-only secrets)

## How It Works (High-level flows)

- Product browsing
  - Frontend reads `products.json` and/or calls backend `GET /api/products` to render product listings.

- Authentication
  - Clients call `POST /api/users` to register and `POST /api/auth/login` to obtain a JWT. The `AuthContext` stores the token.

- Checkout & Payment
  1. User builds a cart and proceeds to checkout; checkout page saves pending order to `localStorage` as `capturex_order`.
  2. `Payment.tsx` reads `capturex_order`, shows order summary, calculates shipping and tax, and either simulates COD or opens Razorpay checkout for online payments.
  3. On successful Razorpay payment the client handler stores a completed order locally and shows confirmation; for production you should POST the Razorpay response to the server and verify the signature server-side using `RAZORPAY_KEY_SECRET`.

## Environment Variables (`backend/.env`)
Required server-side keys (do not commit to source control):

- `MONGODB_URI` — MongoDB Atlas connection string
- `DATABASE_NAME` — e.g. `CaptureX`
- `PORT` — e.g. `3001`
- `JWT_SECRET` — server JWT secret
- `RAZORPAY_KEY_ID` — Razorpay public key (test)
- `RAZORPAY_KEY_SECRET` — Razorpay secret (test)

Note: The frontend must never contain `RAZORPAY_KEY_SECRET` or other secrets. The public Razorpay key id may be embedded in client config (e.g., `VITE_RAZORPAY_KEY_ID`) but secrets remain on the server.

## Running Locally (PowerShell)
1. Install frontend deps (project root):
```powershell
Set-Location e:\CaptureXmern\project
npm install
```

2. Install backend deps:
```powershell
Set-Location e:\CaptureXmern\project\backend
npm install
```

3. Create or verify `backend/.env` with the keys shown above.

4. Start backend (from `backend` folder):
```powershell
Set-Location e:\CaptureXmern\project\backend
# If your backend has a dev script:
npm run dev
# or directly:
node server.js
```

5. Start frontend (project root):
```powershell
Set-Location e:\CaptureXmern\project
npm run dev
```

6. Verify services:
- Frontend: `http://localhost:5173`
- Backend health (if implemented): `http://localhost:3001/api/health`

## Common Issues & Troubleshooting
- MongoDB connection timeouts:
  - Ensure your current IP is whitelisted in Atlas Network Access or allow `0.0.0.0/0` for testing.
  - Confirm `MONGODB_URI` format (use `mongodb+srv://` for SRV URIs where applicable).
- Port conflicts (`EADDRINUSE`):
  - Kill existing Node processes or change `PORT` in `backend/.env`.
- Missing modules or build errors after file deletions:
  - Restart Vite/TypeScript server; dev servers cache modules.
- Payments:
  - Client-side handler stores completed order in `localStorage` for demo only. Add a secure server verification endpoint (`POST /api/payments/verify`) that recomputes HMAC using `RAZORPAY_KEY_SECRET` before persisting orders.

## Security & Production Notes
- Never commit `.env` with real secrets to source control. Use host environment variables in production.
- Verify payment signatures server-side and persist orders in a server-side DB collection.
- Use HTTPS for all production traffic, add CORS restrictions, and rotate keys when needed.

## Suggested Next Steps / Enhancements
- Persist orders server-side (add `orders` collection and API endpoints).
- Add order history page for authenticated users.
- Add admin panel with role-based access if you need management features (keep admin checks server-side).
- Add E2E tests (Cypress) for critical flows.

## Where I Started / What I Changed
- Admin-only components (`APITest`, `AdminRoute`) were removed per the user's request to keep the app user-focused.
- Razorpay secret key was centralized in `backend/.env`; frontend uses the public key id.

---
