import express from "express";
import { prisma } from "../lib/prisma.js";
import { protect } from "../middleware/auth.js";

const router = express.Router();

// Update profile
router.put("/profile", protect, async (req, res) => {
  try {
    const { name, phone, avatar } = req.body;
    const user = await prisma.user.update({
      where: { id: req.user.id },
      data: { name, phone, avatar },
      select: { id: true, name: true, email: true, phone: true, avatar: true },
    });
    res.json({ success: true, user });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

export default router;
