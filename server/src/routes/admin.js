import express from "express";
import { prisma } from "../lib/prisma.js";
import { protectAdmin } from "../middleware/auth.js";
import { sendEmail } from "../utils/email.js";
import { io } from "../index.js";

const router = express.Router();

// Dashboard stats
router.get("/dashboard", protectAdmin, async (req, res) => {
  try {
    const [totalOrders, totalUsers, totalProducts, outOfStock, totalPartners, recentOrders] =
      await Promise.all([
        prisma.order.count(),
        prisma.user.count(),
        prisma.product.count(),
        prisma.product.count({ where: { stock: 0 } }),
        prisma.deliveryPartner.count(),
        prisma.order.findMany({
          take: 10,
          orderBy: { createdAt: "desc" },
          include: { user: { select: { id: true, name: true, email: true } } },
        }),
      ]);

    res.json({
      success: true,
      totalOrders, totalUsers, totalProducts, outOfStock, totalPartners, recentOrders,
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// --- PRODUCTS ---
router.get("/products", protectAdmin, async (req, res) => {
  try {
    const products = await prisma.product.findMany({ orderBy: { createdAt: "desc" } });
    res.json({ success: true, products });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

router.post("/products", protectAdmin, async (req, res) => {
  try {
    const { name, description, price, originalPrice, image, category, unit, stock, isOrganic } = req.body;
    if (!name || !price || !image || !category)
      return res.status(400).json({ success: false, message: "Name, price, image, category required" });

    const product = await prisma.product.create({
      data: {
        name, description: description || "",
        price: parseFloat(price),
        originalPrice: parseFloat(originalPrice) || 0,
        image, category,
        unit: unit || "piece",
        stock: parseInt(stock) || 0,
        isOrganic: isOrganic || false,
        rating: 0, reviewCount: 0,
      },
    });
    res.status(201).json({ success: true, product });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

router.put("/products/:id", protectAdmin, async (req, res) => {
  try {
    const data = { ...req.body };
    if (data.price) data.price = parseFloat(data.price);
    if (data.originalPrice) data.originalPrice = parseFloat(data.originalPrice);
    if (data.stock !== undefined) data.stock = parseInt(data.stock);

    const product = await prisma.product.update({ where: { id: req.params.id }, data });
    res.json({ success: true, product });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

router.delete("/products/:id", protectAdmin, async (req, res) => {
  try {
    await prisma.product.delete({ where: { id: req.params.id } });
    res.json({ success: true, message: "Product deleted" });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// --- ORDERS ---
router.get("/orders", protectAdmin, async (req, res) => {
  try {
    const { status } = req.query;
    const where = status ? { status } : {};
    const orders = await prisma.order.findMany({
      where,
      orderBy: { createdAt: "desc" },
      include: {
        user: { select: { id: true, name: true, email: true } },
        deliveryPartner: { select: { id: true, name: true, phone: true } },
      },
    });
    res.json({ success: true, orders });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

router.put("/orders/:id/status", protectAdmin, async (req, res) => {
  try {
    const { status, note, deliveryPartnerId } = req.body;
    const order = await prisma.order.findUnique({ where: { id: req.params.id } });
    if (!order) return res.status(404).json({ success: false, message: "Order not found" });

    const history = Array.isArray(order.statusHistory) ? order.statusHistory : [];
    history.push({ status, note: note || `Status updated to ${status}`, timestamp: new Date().toISOString() });

    const updateData = { status, statusHistory: history };
    if (deliveryPartnerId) updateData.deliveryPartnerId = deliveryPartnerId;

    const updated = await prisma.order.update({ 
      where: { id: req.params.id }, 
      data: updateData,
      include: { user: { select: { name: true, email: true } } }
    });

    // Send status update email
    try {
      if (updated.user?.email) {
        await sendEmail({
          to: updated.user.email,
          subject: `Order Updated: ${status} 🛒`,
          html: `<h2>Hi ${updated.user.name},</h2>
                 <p>Your order #${updated.id.slice(-6).toUpperCase()} has been updated to: <strong>${status}</strong>.</p>
                 <p>${note || ""}</p>
                 <p>Thank you for shopping with us!</p>`,
        });
      }
    } catch (e) {
      console.error("Admin status email failed:", e.message);
    }

    // Emit socket event for real-time update
    if (io) io.to(`order-${req.params.id}`).emit("order-status-updated", { status, orderId: req.params.id });

    res.json({ success: true, order: updated });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// --- USERS ---
router.get("/users", protectAdmin, async (req, res) => {
  try {
    const users = await prisma.user.findMany({
      select: { id: true, name: true, email: true, phone: true, createdAt: true },
      orderBy: { createdAt: "desc" },
    });
    res.json({ success: true, users });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// --- DELIVERY PARTNERS ---
router.get("/delivery-partners", protectAdmin, async (req, res) => {
  try {
    const partners = await prisma.deliveryPartner.findMany({
      select: { id: true, name: true, email: true, phone: true, vehicleType: true, isActive: true, createdAt: true },
      orderBy: { createdAt: "desc" },
    });
    res.json({ success: true, partners });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

router.post("/delivery-partners", protectAdmin, async (req, res) => {
  try {
    const { name, email, password, phone, vehicleType } = req.body;
    const bcrypt = await import("bcryptjs");
    const hashed = await bcrypt.default.hash(password || "partner123", 10);
    const partner = await prisma.deliveryPartner.create({
      data: { name, email, password: hashed, phone, vehicleType: vehicleType || "bike", isActive: true },
    });
    const { password: _, ...safe } = partner;
    res.status(201).json({ success: true, partner: safe });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

router.put("/delivery-partners/:id", protectAdmin, async (req, res) => {
  try {
    const { name, phone, vehicleType, isActive } = req.body;
    const partner = await prisma.deliveryPartner.update({
      where: { id: req.params.id },
      data: { name, phone, vehicleType, isActive },
    });
    const { password: _, ...safe } = partner;
    res.json({ success: true, partner: safe });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

router.delete("/delivery-partners/:id", protectAdmin, async (req, res) => {
  try {
    await prisma.deliveryPartner.delete({ where: { id: req.params.id } });
    res.json({ success: true, message: "Partner deleted" });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

export default router;
