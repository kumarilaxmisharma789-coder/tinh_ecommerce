import { Router } from "express";
import { prisma } from "../config/prisma";

export const ordersRouter = Router();

ordersRouter.get("/", async (req, res, next) => {
  try {
    const orders = await prisma.order.findMany({
      where: { userId: req.userId! },
      include: { items: true },
      orderBy: { createdAt: "desc" }
    });
    res.json({ data: orders });
  } catch (e) {
    next(e);
  }
});

ordersRouter.get("/:id", async (req, res, next) => {
  try {
    const order = await prisma.order.findFirst({
      where: { id: req.params.id, userId: req.userId! },
      include: { items: true }
    });
    if (!order) return res.status(404).json({ error: { code: "NOT_FOUND", message: "Order not found" } });
    res.json({ data: order });
  } catch (e) {
    next(e);
  }
});
