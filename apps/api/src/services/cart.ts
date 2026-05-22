import { prisma } from "../config/prisma";
import { computeTotals } from "./pricing";

type CartSummaryItem = {
  quantity: number;
  product: {
    price: number | { toString(): string };
  };
};

export async function getOrCreateCart(userId: string) {
  return prisma.cart.upsert({
    where: { userId },
    update: {},
    create: { userId }
  });
}

export async function getCartSummary(userId: string) {
  const cart = await prisma.cart.findUnique({
    where: { userId },
    include: {
      coupon: true,
      items: {
        include: { product: true }
      }
    }
  });

  if (!cart) return { items: [], subtotal: 0, discount: 0, total: 0, coupon: null };

  const subtotal = cart.items.reduce(
    (sum: number, item: CartSummaryItem) => sum + Number(item.product.price) * item.quantity,
    0
  );
  const totals = computeTotals(subtotal, cart.coupon);

  return {
    items: cart.items,
    ...totals,
    coupon: cart.coupon
  };
}
