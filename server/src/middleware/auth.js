import jwt from "jsonwebtoken";
import { prisma } from "../lib/prisma.js";

export const protect = async (req, res, next) => {
  try {
    const token = req.headers.authorization?.split(" ")[1];
    if (!token) return res.status(401).json({ success: false, message: "No token provided" });

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    
    if (decoded.role === "admin") {
      req.user = { id: decoded.id, email: decoded.email, name: decoded.name, role: "admin" };
      return next();
    }

    const user = await prisma.user.findUnique({ where: { id: decoded.id } });
    if (!user) return res.status(401).json({ success: false, message: "User not found" });

    req.user = { id: user.id, email: user.email, name: user.name, role: "user" };
    next();
  } catch (err) {
    res.status(401).json({ success: false, message: "Invalid token" });
  }
};

export const protectDelivery = async (req, res, next) => {
  try {
    const token = req.headers.authorization?.split(" ")[1];
    if (!token) return res.status(401).json({ success: false, message: "No token" });

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    if (decoded.role !== "delivery") return res.status(403).json({ success: false, message: "Not a delivery partner" });

    const partner = await prisma.deliveryPartner.findUnique({ where: { id: decoded.id } });
    if (!partner) return res.status(401).json({ success: false, message: "Partner not found" });

    req.partner = { id: partner.id, email: partner.email, name: partner.name, role: "delivery" };
    next();
  } catch (err) {
    res.status(401).json({ success: false, message: "Invalid token" });
  }
};

export const protectAdmin = async (req, res, next) => {
  try {
    const token = req.headers.authorization?.split(" ")[1];
    if (!token) return res.status(401).json({ success: false, message: "No token" });

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    if (decoded.role !== "admin") return res.status(403).json({ success: false, message: "Admin access required" });

    req.user = { id: decoded.id, email: decoded.email, name: decoded.name, role: "admin" };
    next();
  } catch (err) {
    res.status(401).json({ success: false, message: "Invalid token" });
  }
};
