# 🛒 Instacart - Full-Stack Grocery Delivery App

A production-ready grocery delivery application built with **React**, **Node.js**, **PostgreSQL**, and real-time features using **Socket.io** and **Inngest**.

---

## ✨ Features

### 🛍️ User Side
- Browse products by category, search, filter, and sort
- Flash deals page with discounted products
- Product detail page with reviews
- Shopping cart with persistent state (localStorage)
- Checkout with address management and payment selection
- **My Orders** with tab filtering (All / Placed / Out for Delivery / Delivered)
- **Real-time order tracking** with live map (Leaflet + Socket.io)
- Delivery OTP system for secure delivery confirmation

### 🔐 Authentication
- User registration and login
- Admin login (credentials via `.env`)
- Delivery partner login
- JWT-based role-based access control

### 🛠️ Admin Panel (`/admin`)
- Dashboard with stats (orders, users, products, stock)
- Add / Edit / Delete products with image preview
- View and update order statuses + assign delivery partners
- Manage delivery partners (add, edit, toggle active)

### 🚴 Delivery Partner Dashboard (`/delivery`)
- Login with dedicated credentials
- View active/completed orders
- Update order status (Packed → Out for Delivery → Delivered)
- **Live GPS location sharing** via Socket.io
- OTP-based delivery confirmation

### ⚡ Background Jobs (Inngest)
- Auto-assign available delivery partner 30s after order placed
- Confirmation email sent to user after assignment
- Low stock alert email to admin

---

## 🛠️ Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18, TypeScript, Vite, Tailwind CSS v4 |
| Backend | Node.js, Express.js |
| Database | PostgreSQL via Neon (Prisma ORM) |
| Real-time | Socket.io |
| Background Jobs | Inngest |
| Maps | Leaflet / React-Leaflet |
| Email | Nodemailer |
| Auth | JWT (jsonwebtoken) |

---

## 🚀 Getting Started

### Prerequisites
- Node.js 18+
- PostgreSQL database (recommend [Neon](https://neon.tech) for free tier)
- [Inngest](https://inngest.com) account (optional, for background jobs)

---

### 1. Clone and Install

```bash
# Install server dependencies
cd server
npm install

# Install client dependencies
cd ../client
npm install
```

---

### 2. Configure Environment

Copy `.env.example` to `.env` in the server directory:

```bash
cd server
cp .env.example .env
```

Fill in your values:

```env
DATABASE_URL="postgresql://user:password@host/dbname?sslmode=require"
JWT_SECRET="your-super-secret-key"
PORT=4000
CLIENT_URL="http://localhost:5173"

# Email (optional)
SMTP_HOST="smtp.gmail.com"
SMTP_PORT=587
SMTP_USER="your@gmail.com"
SMTP_PASS="your-app-password"

# Admin login
ADMIN_EMAIL="admin@example.com"
ADMIN_PASSWORD="admin123"

# Inngest (optional)
INNGEST_EVENT_KEY="..."
INNGEST_SIGNING_KEY="..."
```

---

### 3. Set Up Database

```bash
cd server

# Push schema to database
npm run db:push

# Seed with 27 sample products + admin + delivery partners
node src/seed.js
```

---

### 4. Run the App

**Terminal 1 — Backend:**
```bash
cd server
npm run dev
```

**Terminal 2 — Frontend:**
```bash
cd client
npm run dev
```

App runs at: **http://localhost:5173**

---

### 5. (Optional) Run Inngest Dev Server

```bash
npx inngest-cli@latest dev -u http://localhost:4000/api/inngest
```

---

## 📱 Demo Credentials

| Role | Email | Password |
|------|-------|----------|
| Admin | admin@example.com | admin123 |
| Delivery Partner | rahul@example.com | partner123 |
| User | Register a new account | — |

---

## 🗺️ App Routes

| Route | Description |
|-------|-------------|
| `/` | Homepage |
| `/products` | All products with filters |
| `/products/:id` | Product detail page |
| `/deals` | Flash deals |
| `/login` | User login |
| `/register` | User registration |
| `/checkout` | Checkout |
| `/orders` | My orders |
| `/orders/:id` | Order detail + live tracking |
| `/admin` | Admin dashboard |
| `/admin/products` | Manage products |
| `/admin/orders` | Manage orders |
| `/admin/delivery-partners` | Manage partners |
| `/delivery` | Delivery partner login |
| `/delivery/dashboard` | Delivery dashboard |

---

## 📦 Project Structure

```
grocery-app/
├── client/                # React frontend
│   ├── src/
│   │   ├── components/    # Navbar, Footer, CartSidebar, ProductCard...
│   │   ├── context/       # AuthContext, CartContext
│   │   ├── pages/         # All page components
│   │   │   ├── admin/     # Admin panel pages
│   │   │   └── delivery/  # Delivery partner pages
│   │   ├── types/         # TypeScript types
│   │   └── utils/         # Axios API client
│   └── ...
├── server/                # Express backend
│   ├── src/
│   │   ├── inngest/       # Background job functions
│   │   ├── lib/           # Prisma client singleton
│   │   ├── middleware/     # Auth middleware
│   │   ├── routes/        # API route handlers
│   │   ├── utils/         # Email utility
│   │   └── index.js       # Entry point + Socket.io
│   ├── prisma/
│   │   └── schema.prisma  # Database schema
│   └── ...
└── README.md
```

---

## 🔄 Real-Time Order Flow

```
User places order
       ↓
Inngest waits 30s
       ↓
Auto-assigns available delivery partner
       ↓
Sends confirmation email to user
       ↓
Delivery partner sees order on dashboard
       ↓
Marks "Packed" → "Out for Delivery"
       ↓
Shares live GPS location via Socket.io
       ↓
User sees moving pin on map in real-time
       ↓
Customer gives 6-digit OTP to partner
       ↓
Partner enters OTP → confirms delivery
       ↓
Order marked "Delivered" ✅
```
