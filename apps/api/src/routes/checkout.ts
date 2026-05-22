import { Router } from "express";
import { z } from "zod";
import { prisma } from "../config/prisma";
import { AppError } from "../utils/app-error";
import { getCartSummary, getOrCreateCart } from "../services/cart";

export const checkoutRouter = Router();

type DeliveryMethod = "grab_express" | "standard" | "provincial";

type TxClient = Omit<
  typeof prisma,
  "$connect" | "$disconnect" | "$on" | "$transaction" | "$extends" | "$use"
>;

type SummaryItem = {
  productId: string;
  quantity: number;
  product: {
    title: string;
    price: number | { toString(): string };
  };
};

const checkoutSchema = z.object({
  deliveryAddress: z.string().min(8).max(500),
  deliveryMethod: z.enum(["grab_express", "standard", "provincial"])
});

function getDeliveryFee(method: DeliveryMethod): number {
  if (method === "grab_express") return 2.5;
  if (method === "standard") return 1;
  return 3.5;
}

checkoutRouter.post("/", async (req, res, next) => {
  try {
    const { deliveryAddress, deliveryMethod } = checkoutSchema.parse(req.body);
    const cart = await getOrCreateCart(req.userId!);
    const summary = await getCartSummary(req.userId!);
    if (summary.items.length === 0) throw new AppError(400, "EMPTY_CART", "Cart is empty");

    const fee = getDeliveryFee(deliveryMethod);
    const order = await prisma.$transaction(async (tx: TxClient) => {
      for (const item of summary.items as SummaryItem[]) {
        const product = await tx.product.findUnique({ where: { id: item.productId } });
        if (!product || product.stockQty < item.quantity) {
          throw new AppError(400, "OUT_OF_STOCK", `${item.product.title} is out of stock`);
        }

        await tx.product.update({
          where: { id: item.productId },
          data: { stockQty: { decrement: item.quantity } }
        });
      }

      const created = await tx.order.create({
        data: {
          userId: req.userId!,
          couponId: summary.coupon?.id,
          deliveryAddress,
          deliveryMethod,
          deliveryFee: fee,
          subtotal: summary.subtotal,
          discountAmount: summary.discount,
          total: summary.total + fee,
          status: "pending_payment",
          items: {
            createMany: {
              data: (summary.items as SummaryItem[]).map((item: SummaryItem) => ({
                productId: item.productId,
                productTitle: item.product.title,
                unitPrice: Number(item.product.price),
                quantity: item.quantity,
                lineTotal: Number(item.product.price) * item.quantity
              }))
            }
          }
        },
        include: { items: true }
      });

      if (summary.coupon) {
        await tx.couponRedemption.create({
          data: { couponId: summary.coupon.id, userId: req.userId!, orderId: created.id }
        });
      }

      await tx.cartItem.deleteMany({ where: { cartId: cart.id } });
      await tx.cart.update({ where: { id: cart.id }, data: { couponId: null } });

      return created;
    });

    res.status(201).json({ data: order, message: "Order successful. Status: pending_payment." });
  } catch (e) {
    next(e);
  }
});
