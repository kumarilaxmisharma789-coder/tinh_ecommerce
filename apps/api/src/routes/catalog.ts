import { Router } from "express";
import { prisma } from "../config/prisma";

export const catalogRouter = Router();

catalogRouter.get("/categories", async (_req, res, next) => {
  try {
    const categories = await prisma.category.findMany({ where: { status: "active" } });
    res.json({ data: categories });
  } catch (e) {
    next(e);
  }
});

catalogRouter.get("/products", async (req, res, next) => {
  try {
    const { category, q } = req.query;
    const products = await prisma.product.findMany({
      where: {
        status: "active",
        category: category ? { slug: String(category) } : undefined,
        OR: q
          ? [
              { title: { contains: String(q), mode: "insensitive" } },
              { description: { contains: String(q), mode: "insensitive" } }
            ]
          : undefined
      },
      include: { category: true }
    });

    res.json({ data: products });
  } catch (e) {
    next(e);
  }
});

catalogRouter.get("/products/:slug", async (req, res, next) => {
  try {
    const product = await prisma.product.findUnique({
      where: { slug: req.params.slug },
      include: { category: true }
    });
    if (!product) return res.status(404).json({ error: { code: "NOT_FOUND", message: "Product not found" } });
    res.json({ data: product });
  } catch (e) {
    next(e);
  }
});
