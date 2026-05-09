import { Inngest } from "inngest";
import { prisma } from "../lib/prisma.js";
import { sendEmail } from "../utils/email.js";

export const inngest = new Inngest({
  id: "grocery-app",
  eventKey: process.env.INNGEST_EVENT_KEY || "local",
});

// Auto-assign delivery partner when order is placed
const autoAssignDelivery = inngest.createFunction(
  { id: "auto-assign-delivery", name: "Auto Assign Delivery Partner" },
  { event: "order/placed" },
  async ({ event, step }) => {
    const { orderId } = event.data;

    await step.sleep("wait-for-confirmation", "30s");

    const order = await step.run("fetch-order", async () => {
      return prisma.order.findUnique({
        where: { id: orderId },
        include: { user: { select: { name: true, email: true } } },
      });
    });

    if (!order || order.status !== "Placed") return { skipped: true };

    // Find an available delivery partner
    const partner = await step.run("find-partner", async () => {
      return prisma.deliveryPartner.findFirst({
        where: {
          isActive: true,
          orders: { none: { status: { in: ["Assigned", "Packed", "Out for Delivery"] } } },
        },
      });
    });

    if (!partner) {
      console.log("No available delivery partner");
      return { message: "No partners available" };
    }

    // Assign partner
    await step.run("assign-partner", async () => {
      const history = Array.isArray(order.statusHistory) ? order.statusHistory : [];
      history.push({
        status: "Assigned",
        note: `Assigned to ${partner.name}`,
        timestamp: new Date().toISOString(),
      });

      return prisma.order.update({
        where: { id: orderId },
        data: {
          status: "Confirmed",
          deliveryPartnerId: partner.id,
          statusHistory: history,
        },
      });
    });

    // Send email to user
    await step.run("send-email", async () => {
      if (order.user?.email) {
        await sendEmail({
          to: order.user.email,
          subject: "Your order has been confirmed! 🎉",
          html: `<h2>Hi ${order.user.name},</h2>
                 <p>Your order #${orderId.slice(-6).toUpperCase()} has been confirmed and assigned to our delivery partner <strong>${partner.name}</strong>.</p>
                 <p>Total: $${order.total.toFixed(2)}</p>
                 <p>Thank you for shopping with Instacart!</p>`,
        });
      }
    });

    return { assigned: true, partnerId: partner.id, partnerName: partner.name };
  }
);

// Low stock alert
const lowStockAlert = inngest.createFunction(
  { id: "low-stock-alert", name: "Low Stock Alert" },
  { event: "product/check-stock" },
  async ({ event, step }) => {
    const lowStock = await step.run("check-stock", async () => {
      return prisma.product.findMany({
        where: { stock: { lte: 10, gt: 0 } },
      });
    });

    if (lowStock.length === 0) return { message: "No low stock products" };

    await step.run("send-admin-alert", async () => {
      const adminEmail = process.env.ADMIN_EMAIL;
      if (adminEmail) {
        const productList = lowStock.map((p) => `• ${p.name}: ${p.stock} remaining`).join("\n");
        await sendEmail({
          to: adminEmail,
          subject: `⚠️ Low Stock Alert - ${lowStock.length} products`,
          html: `<h2>Low Stock Alert</h2><p>The following products are running low:</p><pre>${productList}</pre>`,
        });
      }
    });

    return { alertsSent: lowStock.length };
  }
);

export const functions = [autoAssignDelivery, lowStockAlert];
