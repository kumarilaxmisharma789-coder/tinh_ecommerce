import { Router } from "express";
import { z } from "zod";
import { prisma } from "../config/prisma";
import { AppError } from "../utils/app-error";
import { getCartSummary, getOrCreateCart } from "../services/cart";

export const cartRouter = Router();

const addItemSchema = z.object({
  productId: z.string().cuid(),
  quantity: z.number().int().min(1).max(99)
});

const updateQtySchema = z.object({
  quantity: z.number().int().min(0).max(99)
});

cartRouter.get("/", async (req, res, next) => {
  try {
    const summary = await getCartSummary(req.userId!);
    res.json({ data: summary });
  } catch (e) {
    next(e);
  }
});

cartRouter.post("/items", async (req, res, next) => {
  try {
    const payload = addItemSchema.parse(req.body);
    const cart = await getOrCreateCart(req.userId!);
    const product = await prisma.product.findUnique({ where: { id: payload.productId } });

    if (!product || product.status !== "active") throw new AppError(404, "PRODUCT_NOT_FOUND", "Product not found");

    const existing = await prisma.cartItem.findUnique({
      where: { cartId_productId: { cartId: cart.id, productId: payload.productId } }
    });
    const nextQty = (existing?.quantity || 0) + payload.quantity;
    if (product.stockQty < nextQty) throw new AppError(400, "OUT_OF_STOCK", "Insufficient stock");

    await prisma.cartItem.upsert({
      where: { cartId_productId: { cartId: cart.id, productId: payload.productId } },
      update: { quantity: nextQty },
      create: { cartId: cart.id, productId: payload.productId, quantity: payload.quantity }
    });

    res.json({ data: await getCartSummary(req.userId!) });
  } catch (e) {
    next(e);
  }
});

cartRouter.patch("/items/:productId", async (req, res, next) => {
  try {
    const { quantity } = updateQtySchema.parse(req.body);
    const cart = await getOrCreateCart(req.userId!);

    if (quantity === 0) {
      await prisma.cartItem.deleteMany({ where: { cartId: cart.id, productId: req.params.productId } });
      return res.json({ data: await getCartSummary(req.userId!) });
    }

    const product = await prisma.product.findUnique({ where: { id: req.params.productId } });
    if (!product || product.stockQty < quantity) throw new AppError(400, "OUT_OF_STOCK", "Insufficient stock");

    await prisma.cartItem.update({
      where: { cartId_productId: { cartId: cart.id, productId: req.params.productId } },
      data: { quantity }
    });

    res.json({ data: await getCartSummary(req.userId!) });
  } catch (e) {
    next(e);
  }
});

cartRouter.delete("/items/:productId", async (req, res, next) => {
  try {
    const cart = await getOrCreateCart(req.userId!);
    await prisma.cartItem.deleteMany({ where: { cartId: cart.id, productId: req.params.productId } });
    res.json({ data: await getCartSummary(req.userId!) });
  } catch (e) {
    next(e);
  }
});
