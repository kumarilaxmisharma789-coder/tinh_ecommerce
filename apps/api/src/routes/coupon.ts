import { Router } from "express";
import { z } from "zod";
import { prisma } from "../config/prisma";
import { getCartSummary, getOrCreateCart } from "../services/cart";
import { validateCoupon } from "../services/coupon";

export const couponRouter = Router();

const couponSchema = z.object({ code: z.string().min(3) });

couponRouter.post("/apply", async (req, res, next) => {
  try {
    const { code } = couponSchema.parse(req.body);
    const cart = await getOrCreateCart(req.userId!);
    const summary = await getCartSummary(req.userId!);
    const coupon = await validateCoupon(code, req.userId!, summary.subtotal);

    await prisma.cart.update({
      where: { id: cart.id },
      data: { couponId: coupon.id }
    });

    res.json({ data: await getCartSummary(req.userId!) });
  } catch (e) {
    next(e);
  }
});

couponRouter.delete("/remove", async (req, res, next) => {
  try {
    const cart = await getOrCreateCart(req.userId!);
    await prisma.cart.update({ where: { id: cart.id }, data: { couponId: null } });
    res.json({ data: await getCartSummary(req.userId!) });
  } catch (e) {
    next(e);
  }
});
