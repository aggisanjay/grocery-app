import express from "express";
import { prisma } from "../lib/prisma.js";
import { protect } from "../middleware/auth.js";
import { inngest } from "../inngest/client.js";
import { sendEmail } from "../utils/email.js";

const router = express.Router();

// Place order
router.post("/", protect, async (req, res) => {
  try {
    const { items, shippingAddress, paymentMethod, subtotal, deliveryFee, tax, total } = req.body;
    if (!items?.length || !shippingAddress)
      return res.status(400).json({ success: false, message: "Items and address required" });

    // Generate OTP
    const otp = Math.floor(100000 + Math.random() * 900000).toString();

    const order = await prisma.order.create({
      data: {
        userId: req.user.id,
        items,
        shippingAddress,
        paymentMethod: paymentMethod || "card",
        subtotal,
        deliveryFee: deliveryFee || 0,
        tax: tax || 0,
        total,
        status: "Placed",
        statusHistory: [
          { status: "Placed", note: "Order placed successfully", timestamp: new Date().toISOString() },
        ],
        deliveryOtp: otp,
      },
      include: { user: { select: { name: true, email: true, phone: true } } },
    });

    // Trigger Inngest for auto-assign (background)
    await inngest.send({ name: "order/placed", data: { orderId: order.id } }).catch(() => {});

    // Send Direct Confirmation Email (Immediate)
    try {
      if (order.user?.email) {
        await sendEmail({
          to: order.user.email,
          subject: "Order Received! 🛒",
          html: `<h2>Thanks for your order, ${order.user.name}!</h2>
                 <p>We've received your order <strong>#${order.id.slice(-6).toUpperCase()}</strong>.</p>
                 <p>Total: $${order.total.toFixed(2)}</p>`,
        });
      }
      
      // Notify Admin
      const adminEmail = process.env.ADMIN_EMAIL || "admin@example.com";
      await sendEmail({
        to: adminEmail,
        subject: `New Order Alert - #${order.id.slice(-6).toUpperCase()}`,
        html: `<p>New order from ${order.user.name}</p><p>Total: $${order.total.toFixed(2)}</p>`,
      });
    } catch (emailErr) {
      console.error("Direct email failed:", emailErr.message);
    }

    res.status(201).json({ success: true, order });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// Get my orders
router.get("/my", protect, async (req, res) => {
  try {
    const { status } = req.query;
    const where = { userId: req.user.id };
    if (status && status !== "All Orders") where.status = status;

    const orders = await prisma.order.findMany({
      where,
      orderBy: { createdAt: "desc" },
      include: {
        deliveryPartner: { select: { id: true, name: true, phone: true } },
      },
    });
    res.json({ success: true, orders });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// Get single order
router.get("/:id", protect, async (req, res) => {
  try {
    const order = await prisma.order.findFirst({
      where: {
        id: req.params.id,
        ...(req.user.role !== "admin" ? { userId: req.user.id } : {}),
      },
      include: {
        user: { select: { id: true, name: true, email: true, phone: true } },
        deliveryPartner: { select: { id: true, name: true, phone: true, email: true } },
      },
    });
    if (!order) return res.status(404).json({ success: false, message: "Order not found" });
    res.json({ success: true, order });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

export default router;
