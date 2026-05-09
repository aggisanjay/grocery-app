import express from "express";
import { prisma } from "../lib/prisma.js";

const router = express.Router();

// GET all products with optional filters
router.get("/", async (req, res) => {
  try {
    const { category, search, sort, minPrice, maxPrice, page = 1, limit = 50 } = req.query;
    const where = {};

    if (category && category !== "all") where.category = category;
    if (search) where.name = { contains: search, mode: "insensitive" };
    if (minPrice || maxPrice) {
      where.price = {};
      if (minPrice) where.price.gte = parseFloat(minPrice);
      if (maxPrice) where.price.lte = parseFloat(maxPrice);
    }

    let orderBy = { createdAt: "desc" };
    if (sort === "price-asc") orderBy = { price: "asc" };
    else if (sort === "price-desc") orderBy = { price: "desc" };
    else if (sort === "name") orderBy = { name: "asc" };
    else if (sort === "rating") orderBy = { rating: "desc" };

    const skip = (parseInt(page) - 1) * parseInt(limit);
    const [products, total] = await Promise.all([
      prisma.product.findMany({ where, orderBy, skip, take: parseInt(limit) }),
      prisma.product.count({ where }),
    ]);

    // Compute discount for each product
    const enriched = products.map((p) => ({
      ...p,
      discount: p.originalPrice && p.originalPrice > p.price
        ? Math.round(((p.originalPrice - p.price) / p.originalPrice) * 100)
        : 0,
    }));

    res.json({ success: true, products: enriched, total, page: parseInt(page) });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// GET deals (products with discount)
router.get("/deals", async (req, res) => {
  try {
    const products = await prisma.product.findMany({
      where: { originalPrice: { gt: prisma.product.fields.price } },
      orderBy: { createdAt: "desc" },
    });
    const enriched = products.map((p) => ({
      ...p,
      discount: p.originalPrice > p.price
        ? Math.round(((p.originalPrice - p.price) / p.originalPrice) * 100)
        : 0,
    }));
    res.json({ success: true, products: enriched });
  } catch (err) {
    // Fallback: return all products with original price
    const products = await prisma.product.findMany({ orderBy: { createdAt: "desc" } });
    const enriched = products.map((p) => ({
      ...p,
      discount: p.originalPrice && p.originalPrice > p.price
        ? Math.round(((p.originalPrice - p.price) / p.originalPrice) * 100)
        : 0,
    })).filter(p => p.discount > 0);
    res.json({ success: true, products: enriched });
  }
});

// GET single product
router.get("/:id", async (req, res) => {
  try {
    const product = await prisma.product.findUnique({ where: { id: req.params.id } });
    if (!product) return res.status(404).json({ success: false, message: "Product not found" });

    const related = await prisma.product.findMany({
      where: { category: product.category, id: { not: product.id } },
      take: 6,
    });

    res.json({
      success: true,
      product: {
        ...product,
        discount: product.originalPrice > product.price
          ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)
          : 0,
      },
      related: related.map((p) => ({
        ...p,
        discount: p.originalPrice > p.price
          ? Math.round(((p.originalPrice - p.price) / p.originalPrice) * 100)
          : 0,
      })),
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

export default router;
