import express from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { prisma } from "../lib/prisma.js";
import { protectDelivery } from "../middleware/auth.js";
import { io } from "../index.js";
import { sendEmail } from "../utils/email.js";

const router = express.Router();

const signToken = (payload) =>
  jwt.sign(payload, process.env.JWT_SECRET, { expiresIn: "7d" });

// Delivery partner login
router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;
    const partner = await prisma.deliveryPartner.findUnique({ where: { email } });
    if (!partner) return res.status(401).json({ success: false, message: "Invalid credentials" });

    const valid = await bcrypt.compare(password, partner.password);
    if (!valid) return res.status(401).json({ success: false, message: "Invalid credentials" });

    const token = signToken({ id: partner.id, email: partner.email, name: partner.name, role: "delivery" });
    const { password: _, ...safe } = partner;
    res.json({ success: true, token, partner: safe });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// Get my assigned orders
router.get("/orders", protectDelivery, async (req, res) => {
  try {
    const { tab } = req.query;
    const where = { deliveryPartnerId: req.partner.id };
    if (tab === "active") where.status = { in: ["Assigned", "Packed", "Out for Delivery"] };
    if (tab === "completed") where.status = { in: ["Delivered", "Cancelled"] };

    const orders = await prisma.order.findMany({
      where,
      orderBy: { createdAt: "desc" },
      include: { user: { select: { id: true, name: true, email: true, phone: true } } },
    });
    res.json({ success: true, orders });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// Update order status (delivery partner)
router.put("/orders/:id/status", protectDelivery, async (req, res) => {
  try {
    const { status, otp } = req.body;
    const order = await prisma.order.findFirst({
      where: { id: req.params.id, deliveryPartnerId: req.partner.id },
    });
    if (!order) return res.status(404).json({ success: false, message: "Order not found" });

    // If delivering, verify OTP
    if (status === "Delivered") {
      if (order.deliveryOtp && otp !== order.deliveryOtp)
        return res.status(400).json({ success: false, message: "Invalid OTP" });
    }

    const history = Array.isArray(order.statusHistory) ? order.statusHistory : [];
    history.push({
      status,
      note: status === "Delivered" ? "Delivered by partner" : `Status updated to ${status}`,
      timestamp: new Date().toISOString(),
    });

    const updated = await prisma.order.update({
      where: { id: req.params.id },
      data: { status, statusHistory: history },
      include: { user: { select: { name: true, email: true } } },
    });

    // Send Status Update Email
    try {
      if (updated.user?.email) {
        let subject = `Order Update: ${status} 📦`;
        let message = `Your order #${updated.id.slice(-6).toUpperCase()} status has been updated to: <strong>${status}</strong>.`;
        
        if (status === "Delivered") {
          subject = "Order Delivered! 🎁 Enjoy your groceries!";
          message = `Great news! Your order #${updated.id.slice(-6).toUpperCase()} has been successfully delivered.`;
        }

        await sendEmail({
          to: updated.user.email,
          subject,
          html: `<h2>Hi ${updated.user.name},</h2>
                 <p>${message}</p>
                 <p>Thank you for choosing Grocery Go!</p>`,
        });
      }
    } catch (e) {
      console.error("Status email failed:", e.message);
    }

    // Emit socket event
    io.to(`order-${req.params.id}`).emit("order-status-updated", { status, orderId: req.params.id });

    res.json({ success: true, order: updated });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// Update live location
router.put("/orders/:id/location", protectDelivery, async (req, res) => {
  try {
    const { lat, lng } = req.body;
    const liveLocation = { lat, lng, updatedAt: new Date().toISOString() };

    await prisma.order.update({
      where: { id: req.params.id },
      data: { liveLocation },
    });

    // Broadcast via socket
    io.to(`order-${req.params.id}`).emit("location-updated", liveLocation);

    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// Get delivery partner profile
router.get("/me", protectDelivery, async (req, res) => {
  try {
    const partner = await prisma.deliveryPartner.findUnique({
      where: { id: req.partner.id },
      select: { id: true, name: true, email: true, phone: true, vehicleType: true, isActive: true, avatar: true },
    });
    res.json({ success: true, partner });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

export default router;
