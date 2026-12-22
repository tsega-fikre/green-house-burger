# 🍔 Green House Burger — Restaurant Management Web App

A full-stack restaurant web app built with React + Node.js + PostgreSQL.
Supports QR-code table ordering, waiter-assisted service, delivery management with proof-of-delivery, manual payment verification, and customer ratings.

---

## Tech Stack

| Layer      | Technology                              |
|------------|-----------------------------------------|
| Frontend   | React 18, Vite, TailwindCSS, Zustand    |
| Backend    | Node.js, Express, Socket.io             |
| Database   | PostgreSQL + Prisma ORM                 |
| Auth       | JWT (role-based)                        |
| Realtime   | Socket.io (notifications per role)      |
| Uploads    | Multer (receipts, delivery photos, menu)|
| QR Codes   | `qrcode` npm package                    |

---

## Roles

| Role     | Access                                                   |
|----------|----------------------------------------------------------|
| Customer | Browse menu, place dine-in/delivery orders, track, rate  |
| Waiter   | Receive dine-in orders, confirm, send to kitchen, serve  |
| Kitchen  | View incoming orders, mark Preparing → Ready             |
| Driver   | View deliveries, take live camera proof, mark delivered  |
| Admin    | Full management: menu, tables, staff, orders, reports    |

---

## Getting Started

### Prerequisites
- Node.js 18+
- PostgreSQL (running locally or via Docker)
- npm

### 1. Clone & install

```bash
# Install root dependencies
npm install

# Install backend dependencies
cd backend && npm install

# Install frontend dependencies
cd ../frontend && npm install
```

### 2. Configure environment

```bash
# Copy example env
cp backend/.env.example backend/.env
```

Edit `backend/.env` and set:
```
DATABASE_URL="postgresql://YOUR_USER:YOUR_PASSWORD@localhost:5432/greenhouse_burger"
JWT_SECRET="your-secret-key"
CLIENT_URL="http://localhost:5173"
```

### 3. Set up the database

```bash
cd backend

# Run migrations
npx prisma migrate dev --name init

# Generate Prisma client
npx prisma generate

# Seed with sample data
npm run db:seed
```

### 4. Run the app

Open two terminals:

**Backend** (port 5000):
```bash
cd backend
npm run dev
```

**Frontend** (port 5173):
```bash
cd frontend
npm run dev
```

Open http://localhost:5173

---

## Default Login Credentials (after seeding)

| Role    | Email                     | Password   |
|---------|---------------------------|------------|
| Admin   | admin@greenhouse.com      | admin123   |
| Waiter  | waiter@greenhouse.com     | waiter123  |
| Kitchen | kitchen@greenhouse.com    | kitchen123 |
| Driver  | driver@greenhouse.com     | driver123  |

---

## Key Flows

### Dine-in Order Flow
```
Customer scans QR on table
  → Opens /table/:qrToken (table auto-identified)
  → Browses menu, adds to cart
  → Submits order → Waiter notified in real-time
  → Waiter accepts → Goes to table to confirm
  → Sends to kitchen → Kitchen prepares
  → Kitchen marks Ready → Waiter notified
  → Waiter serves → Collects payment at table
  → Customer rates experience
```

### Delivery Order Flow
```
Customer places order + enters address
  → Sees restaurant payment details (Mobile Money / Bank)
  → Customer pays booking fee offline
  → Submits: payment method + transaction ID + optional receipt
  → Status: "Waiting for Payment Verification"
  → Admin checks payment → clicks Verify
  → Kitchen prepares
  → Admin assigns driver
  → Driver starts delivery → takes LIVE camera photo (no gallery)
  → Customer pays remaining amount to driver
  → Customer confirms delivery received
  → Customer rates service
```

---

## API Overview

| Method | Path                                | Role     | Description                    |
|--------|-------------------------------------|----------|-------------------------------|
| POST   | /api/auth/login                     | Public   | Login                         |
| POST   | /api/auth/register                  | Public   | Register customer              |
| GET    | /api/menu                           | Public   | List menu items                |
| GET    | /api/categories                     | Public   | List categories                |
| GET    | /api/tables/qr/:token               | Public   | Get table info by QR token     |
| POST   | /api/orders/dine-in                 | Public   | Place dine-in order            |
| POST   | /api/orders/delivery                | Public   | Place delivery order           |
| POST   | /api/orders/:id/payment-proof       | Public   | Submit payment proof           |
| GET    | /api/orders/track/:id               | Public   | Track order status             |
| GET    | /api/waiter/orders                  | Waiter   | My assigned orders             |
| POST   | /api/waiter/orders/:id/accept       | Waiter   | Accept order                   |
| POST   | /api/waiter/orders/:id/confirm      | Waiter   | Confirm & send to kitchen      |
| POST   | /api/waiter/orders/:id/served       | Waiter   | Mark served                    |
| GET    | /api/kitchen/orders                 | Kitchen  | Active kitchen orders          |
| POST   | /api/kitchen/orders/:id/prepare     | Kitchen  | Start preparing                |
| POST   | /api/kitchen/orders/:id/ready       | Kitchen  | Mark ready                     |
| GET    | /api/driver/deliveries              | Driver   | My active deliveries           |
| POST   | /api/driver/deliveries/:id/start    | Driver   | Start delivery                 |
| POST   | /api/driver/deliveries/:id/delivered| Driver   | Mark delivered (with photo)    |
| GET    | /api/admin/dashboard                | Admin    | Dashboard stats                |
| POST   | /api/admin/orders/:id/verify-payment| Admin    | Verify booking fee payment     |
| POST   | /api/admin/orders/:id/assign-driver | Admin    | Assign delivery driver         |
| GET    | /api/admin/reports                  | Admin    | Sales reports                  |

---

## Socket.io Events

| Event                    | Direction        | Description                     |
|--------------------------|------------------|---------------------------------|
| order:new_dine_in        | Server→Waiter    | New table order                 |
| order:food_ready         | Server→Waiter    | Kitchen marked food ready       |
| order:new_kitchen_order  | Server→Kitchen   | Confirmed order sent to kitchen |
| order:payment_submitted  | Server→Admin     | Customer submitted payment      |
| order:assigned           | Server→Driver    | New delivery assigned           |
| order:status_changed     | Server→Customer  | Any status update               |

---

## Project Structure

```
greenhouse-burger/
├── backend/
│   ├── prisma/schema.prisma       # DB schema
│   ├── src/
│   │   ├── controllers/           # Route handlers
│   │   ├── routes/                # Express routers
│   │   ├── middleware/            # Auth, upload, error
│   │   ├── socket/                # Socket.io setup
│   │   ├── lib/                   # Prisma client
│   │   └── prisma/seed.js         # DB seed
│   └── uploads/                   # Uploaded files
└── frontend/
    └── src/
        ├── pages/
        │   ├── public/            # Customer-facing pages
        │   ├── auth/              # Login / Register
        │   ├── waiter/            # Waiter dashboard
        │   ├── kitchen/           # Kitchen display
        │   ├── driver/            # Driver app
        │   └── admin/             # Admin panel
        ├── components/            # Shared UI components
        ├── store/                 # Zustand state (auth, cart)
        └── lib/                   # API client, socket, utils
```
