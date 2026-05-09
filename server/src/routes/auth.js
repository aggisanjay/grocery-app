import express from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { prisma } from "../lib/prisma.js";
import { protect } from "../middleware/auth.js";

const router = express.Router();

const signToken = (payload) =>
  jwt.sign(payload, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRES_IN || "7d" });

// Register
router.post("/register", async (req, res) => {
  try {
    const { name, email, password, phone } = req.body;
    if (!name || !email || !password)
      return res.status(400).json({ success: false, message: "Name, email and password required" });

    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) return res.status(409).json({ success: false, message: "Email already registered" });

    const hashed = await bcrypt.hash(password, 10);
    const user = await prisma.user.create({
      data: { name, email, password: hashed, phone: phone || "" },
    });

    const token = signToken({ id: user.id, email: user.email, name: user.name, role: "user" });
    res.status(201).json({
      success: true,
      token,
      user: { id: user.id, name: user.name, email: user.email, phone: user.phone, avatar: user.avatar },
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// Login
router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password)
      return res.status(400).json({ success: false, message: "Email and password required" });

    const user = await prisma.user.findUnique({ where: { email } });
    if (!user) return res.status(401).json({ success: false, message: "Invalid credentials" });

    const valid = await bcrypt.compare(password, user.password);
    if (!valid) return res.status(401).json({ success: false, message: "Invalid credentials" });

    const token = signToken({ id: user.id, email: user.email, name: user.name, role: "user" });
    res.json({
      success: true,
      token,
      user: { id: user.id, name: user.name, email: user.email, phone: user.phone, avatar: user.avatar },
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// Admin Login
router.post("/admin/login", async (req, res) => {
  try {
    const { email, password } = req.body;
    const adminEmail = process.env.ADMIN_EMAIL || "admin@example.com";
    const adminPassword = process.env.ADMIN_PASSWORD || "admin123";

    if (email !== adminEmail || password !== adminPassword)
      return res.status(401).json({ success: false, message: "Invalid admin credentials" });

    // Find the actual admin user in DB to get their real ID
    const user = await prisma.user.findUnique({ where: { email: adminEmail } });
    const userId = user ? user.id : "admin";

    const token = signToken({ id: userId, email: adminEmail, name: "Admin", role: "admin" });
    res.json({
      success: true,
      token,
      user: { id: userId, name: "Admin", email: adminEmail, role: "admin" },
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// Me
router.get("/me", protect, async (req, res) => {
  try {
    if (req.user.role === "admin") {
      return res.json({ success: true, user: req.user });
    }
    const user = await prisma.user.findUnique({
      where: { id: req.user.id },
      select: { id: true, name: true, email: true, phone: true, avatar: true, createdAt: true },
    });
    res.json({ success: true, user });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

export default router;
