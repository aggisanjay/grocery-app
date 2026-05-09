import express from "express";
import { prisma } from "../lib/prisma.js";
import { protect } from "../middleware/auth.js";

const router = express.Router();

// Get addresses
router.get("/", protect, async (req, res) => {
  try {
    const addresses = await prisma.address.findMany({
      where: { userId: req.user.id },
      orderBy: { isDefault: "desc" },
    });
    res.json({ success: true, addresses });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// Add address
router.post("/", protect, async (req, res) => {
  try {
    const { label, address, city, state, zip, isDefault, lat, lng } = req.body;

    if (isDefault) {
      await prisma.address.updateMany({
        where: { userId: req.user.id },
        data: { isDefault: false },
      });
    }

    const newAddress = await prisma.address.create({
      data: {
        userId: req.user.id,
        label: label || "Home",
        address,
        city,
        state,
        zip,
        isDefault: isDefault || false,
        lat: parseFloat(lat) || 0,
        lng: parseFloat(lng) || 0,
      },
    });
    res.status(201).json({ success: true, address: newAddress });
  } catch (err) {
    console.error("Address creation error:", err);
    res.status(500).json({ success: false, message: `Database error: ${err.message}. Check if all required fields are present.` });
  }
});

// Update address
router.put("/:id", protect, async (req, res) => {
  try {
    const { label, address, city, state, zip, isDefault, lat, lng } = req.body;

    if (isDefault) {
      await prisma.address.updateMany({
        where: { userId: req.user.id },
        data: { isDefault: false },
      });
    }

    const updated = await prisma.address.update({
      where: { id: req.params.id, userId: req.user.id },
      data: { label, address, city, state, zip, isDefault, lat, lng },
    });
    res.json({ success: true, address: updated });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// Delete address
router.delete("/:id", protect, async (req, res) => {
  try {
    await prisma.address.delete({ where: { id: req.params.id, userId: req.user.id } });
    res.json({ success: true, message: "Address deleted" });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

export default router;
