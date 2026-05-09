import express from "express";
import { prisma } from "../lib/prisma.js";
import { protect } from "../middleware/auth.js";

const router = express.Router();

// Get cart (stored in user profile as JSON for simplicity)
router.get("/", protect, async (req, res) => {
  try {
    const user = await prisma.user.findUnique({ where: { id: req.user.id } });
    res.json({ success: true, cart: [] }); // Cart managed client-side via localStorage
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

export default router;
