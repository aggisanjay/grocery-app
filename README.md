# 🛒 Grocery Go - Premium Grocery Delivery App

Grocery Go is a production-ready, full-stack grocery delivery application built with **React**, **Node.js**, **PostgreSQL**, and real-time features. It features a premium UI, automated delivery assignment, and live GPS tracking.

---

## ✨ Features

### 🛍️ User Experience
- **Premium UI**: Modern, responsive design with smooth animations and curated color palettes.
- **Smart Search**: Browse products by category, search, and sort with instant feedback.
- **Live Order Tracking**: Interactive map (Leaflet) showing the rider's live position vs. your house.
- **Toast Notifications**: Beautiful real-time feedback (via `react-hot-toast`) for cart actions, login, and orders.
- **Auto-Geocoding**: Just type your address; the app automatically finds your GPS coordinates.
- **Secure Delivery**: 6-digit OTP system to confirm your groceries reached the right hands.

### 🚴 Delivery Partner Dashboard
- **Active Dispatch**: View and manage assigned deliveries in real-time.
- **Status Updates**: Simple flow (Packed → Out for Delivery → Delivered).
- **GPS Sharing**: Seamlessly share live location with customers while on the move.

### 🛠️ Admin Control Panel
- **Real-time Analytics**: Dashboard with total sales, active orders, and low-stock alerts.
- **Inventory Management**: Full CRUD operations for products with image preview.
- **Fleet Management**: Add and manage delivery partners.
- **Order Oversight**: Manually assign riders or update any order status.

### 📧 Automated Notifications
- **Direct Confirmation**: Instant emails sent to both customer and admin upon order placement.
- **Status Alerts**: Automatic emails for every milestone (Assigned, Out for Delivery, Delivered).

---

## 🛠️ Tech Stack

| Layer | Technology |
|-------|-----------|
| **Frontend** | React 18, TypeScript, Vite, Vanilla CSS |
| **Backend** | Node.js, Express.js |
| **Database** | PostgreSQL via Neon (Prisma ORM) |
| **Real-time** | Socket.io |
| **Background Jobs** | Inngest |
| **Notifications** | React Hot Toast, Nodemailer (SMTP) |
| **Maps** | Leaflet / React-Leaflet / Nominatim API |

---

## 🚀 Getting Started

### 1. Prerequisites
- Node.js 18+
- PostgreSQL database ([Neon.tech](https://neon.tech) recommended)
- SMTP Credentials (Gmail App Password recommended)

### 2. Installation

```bash
# Clone the repository
git clone <your-repo-url>
cd grocery-app

# Install server dependencies
cd server && npm install

# Install client dependencies
cd ../client && npm install
```

### 3. Environment Setup
Create a `.env` file in the `server` directory:

```env
DATABASE_URL="your_postgresql_url"
JWT_SECRET="your_secret"
PORT=4000
CLIENT_URL="http://localhost:5173"

# Admin Credentials
ADMIN_EMAIL="admin@example.com"
ADMIN_PASSWORD="admin_password"

# Email Configuration (SMTP)
SMTP_HOST="smtp.gmail.com"
SMTP_PORT=587
SMTP_USER="your-email@gmail.com"
SMTP_PASS="your-16-char-app-password"
EMAIL_FROM='"Grocery Go" <your-email@gmail.com>'

# Inngest (Optional for local)
INNGEST_EVENT_KEY="local"
```

### 4. Database Initialization
```bash
cd server
npx prisma db push
node src/seed.js
```

---

## 📱 Demo Credentials

| Role | Email | Password |
|------|-------|----------|
| **Admin** | `admin@example.com` | `admin123` |
| **Delivery Partner** | `rahul@example.com` | `partner123` |

---

## 🔄 The Real-Time Flow
1. **Checkout**: User places order; coordinates are captured automatically.
2. **Alert**: Admin & Customer get immediate confirmation emails.
3. **Dispatch**: Inngest auto-assigns a rider (or Admin assigns manually).
4. **Tracking**: Rider starts delivery; live Socket.io location sharing begins.
5. **Completion**: Rider enters customer's 6-digit OTP to finalize delivery.
6. **Done**: Order marked "Delivered" and final receipt email is sent.
