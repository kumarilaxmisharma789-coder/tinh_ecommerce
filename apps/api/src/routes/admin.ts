import { Router } from "express";
import { z } from "zod";
import { prisma } from "../config/prisma";

export const adminRouter = Router();

const categorySchema = z.object({ name: z.string().min(2), slug: z.string().min(2), status: z.enum(["active", "inactive"]).default("active") });
const productSchema = z.object({
  categoryId: z.string().cuid(),
  title: z.string().min(2),
  slug: z.string().min(2),
  description: z.string().optional(),
  price: z.number().nonnegative(),
  stockQty: z.number().int().nonnegative(),
  imageUrl: z.string().url().optional(),
  status: z.enum(["active", "inactive"]).default("active")
});
const couponSchema = z.object({
  code: z.string().min(3),
  type: z.enum(["fixed", "percent"]),
  value: z.number().positive(),
  minOrderAmount: z.number().nonnegative().optional(),
  usageLimit: z.number().int().positive().optional(),
  startsAt: z.string().datetime().optional(),
  endsAt: z.string().datetime().optional(),
  active: z.boolean().default(true)
});

adminRouter.get("/categories", async (_req, res, next) => { try { res.json({ data: await prisma.category.findMany({ orderBy: { createdAt: "desc" } }) }); } catch (e) { next(e); } });
adminRouter.post("/categories", async (req, res, next) => { try { res.status(201).json({ data: await prisma.category.create({ data: categorySchema.parse(req.body) }) }); } catch (e) { next(e); } });
adminRouter.patch("/categories/:id", async (req, res, next) => { try { res.json({ data: await prisma.category.update({ where: { id: req.params.id }, data: categorySchema.partial().parse(req.body) }) }); } catch (e) { next(e); } });
adminRouter.delete("/categories/:id", async (req, res, next) => { try { await prisma.category.delete({ where: { id: req.params.id } }); res.status(204).send(); } catch (e) { next(e); } });

adminRouter.get("/products", async (_req, res, next) => { try { res.json({ data: await prisma.product.findMany({ include: { category: true }, orderBy: { createdAt: "desc" } }) }); } catch (e) { next(e); } });
adminRouter.post("/products", async (req, res, next) => { try { res.status(201).json({ data: await prisma.product.create({ data: productSchema.parse(req.body) }) }); } catch (e) { next(e); } });
adminRouter.patch("/products/:id", async (req, res, next) => { try { res.json({ data: await prisma.product.update({ where: { id: req.params.id }, data: productSchema.partial().parse(req.body) }) }); } catch (e) { next(e); } });
adminRouter.patch("/products/:id/stock", async (req, res, next) => {
  try {
    const body = z.object({ stockQty: z.number().int().nonnegative() }).parse(req.body);
    res.json({ data: await prisma.product.update({ where: { id: req.params.id }, data: { stockQty: body.stockQty } }) });
  } catch (e) { next(e); }
});
adminRouter.delete("/products/:id", async (req, res, next) => { try { await prisma.product.delete({ where: { id: req.params.id } }); res.status(204).send(); } catch (e) { next(e); } });

adminRouter.get("/coupons", async (_req, res, next) => { try { res.json({ data: await prisma.coupon.findMany({ orderBy: { createdAt: "desc" } }) }); } catch (e) { next(e); } });
adminRouter.post("/coupons", async (req, res, next) => {
  try {
    const payload = couponSchema.parse(req.body);
    res.status(201).json({
      data: await prisma.coupon.create({
        data: {
          ...payload,
          code: payload.code.toUpperCase(),
          startsAt: payload.startsAt ? new Date(payload.startsAt) : undefined,
          endsAt: payload.endsAt ? new Date(payload.endsAt) : undefined
        }
      })
    });
  } catch (e) { next(e); }
});
adminRouter.patch("/coupons/:id", async (req, res, next) => {
  try {
    const payload = couponSchema.partial().parse(req.body);
    res.json({
      data: await prisma.coupon.update({
        where: { id: req.params.id },
        data: {
          ...payload,
          code: payload.code?.toUpperCase(),
          startsAt: payload.startsAt ? new Date(payload.startsAt) : undefined,
          endsAt: payload.endsAt ? new Date(payload.endsAt) : undefined
        }
      })
    });
  } catch (e) { next(e); }
});
adminRouter.delete("/coupons/:id", async (req, res, next) => { try { await prisma.coupon.delete({ where: { id: req.params.id } }); res.status(204).send(); } catch (e) { next(e); } });

adminRouter.get("/orders", async (_req, res, next) => { try { res.json({ data: await prisma.order.findMany({ include: { items: true, user: true }, orderBy: { createdAt: "desc" } }) }); } catch (e) { next(e); } });
adminRouter.patch("/orders/:id/status", async (req, res, next) => {
  try {
    const { status } = z.object({ status: z.enum(["pending_payment", "confirmed", "cancelled"]) }).parse(req.body);
    res.json({ data: await prisma.order.update({ where: { id: req.params.id }, data: { status } }) });
  } catch (e) { next(e); }
});
