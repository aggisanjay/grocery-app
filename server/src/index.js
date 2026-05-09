import "dotenv/config";
import express from "express";
import cors from "cors";
import { createServer } from "http";
import { Server } from "socket.io";
import { serve } from "inngest/express";

import authRoutes from "./routes/auth.js";
import productRoutes from "./routes/products.js";
import orderRoutes from "./routes/orders.js";
import cartRoutes from "./routes/cart.js";
import addressRoutes from "./routes/addresses.js";
import adminRoutes from "./routes/admin.js";
import deliveryRoutes from "./routes/delivery.js";
import userRoutes from "./routes/user.js";
import { inngest, functions } from "./inngest/client.js";

const app = express();
const httpServer = createServer(app);
const PORT = process.env.PORT || 4000;

// Socket.io setup
export const io = new Server(httpServer, {
  cors: {
    origin: process.env.CLIENT_URL || "http://localhost:5173",
    credentials: true,
  },
});

io.on("connection", (socket) => {
  console.log("Client connected:", socket.id);

  // Delivery partner joins a room for their orders
  socket.on("join-order", (orderId) => {
    socket.join(`order-${orderId}`);
    console.log(`Joined room: order-${orderId}`);
  });

  // Delivery partner sends location update
  socket.on("location-update", ({ orderId, lat, lng }) => {
    io.to(`order-${orderId}`).emit("location-updated", { lat, lng, updatedAt: new Date() });
  });

  socket.on("disconnect", () => {
    console.log("Client disconnected:", socket.id);
  });
});

// Middleware
app.use(cors({
  origin: process.env.CLIENT_URL || "http://localhost:5173",
  credentials: true,
}));
app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true }));

// Health check
app.get("/health", (req, res) => res.json({ status: "OK", timestamp: new Date() }));

// API Routes
app.use("/api/auth", authRoutes);
app.use("/api/products", productRoutes);
app.use("/api/orders", orderRoutes);
app.use("/api/cart", cartRoutes);
app.use("/api/addresses", addressRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/delivery", deliveryRoutes);
app.use("/api/user", userRoutes);

// Inngest handler
app.use("/api/inngest", serve({ client: inngest, functions }));

// Error handler
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(err.status || 500).json({
    success: false,
    message: err.message || "Internal Server Error",
  });
});

httpServer.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
  console.log(`📦 Socket.io ready`);
});
