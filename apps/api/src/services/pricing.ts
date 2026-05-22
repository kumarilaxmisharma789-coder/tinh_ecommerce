// Keep this type local so typecheck does not depend on Prisma model exports.
export type CouponLike = {
  type: "fixed" | "percent";
  value: number | { toString(): string };
  minOrderAmount?: number | { toString(): string } | null;
};

export function toMoney(value: number): number {
  return Math.round(value * 100) / 100;
}

export function calculateDiscount(subtotal: number, coupon: CouponLike | null): number {
  if (!coupon) return 0;
  const minAmount = coupon.minOrderAmount ? Number(coupon.minOrderAmount) : null;
  if (minAmount && subtotal < minAmount) return 0;

  if (coupon.type === "fixed") {
    return toMoney(Math.min(subtotal, Number(coupon.value)));
  }

  return toMoney(subtotal * (Number(coupon.value) / 100));
}

export function computeTotals(subtotal: number, coupon: CouponLike | null) {
  const discount = calculateDiscount(subtotal, coupon);
  return {
    subtotal: toMoney(subtotal),
    discount,
    total: toMoney(subtotal - discount)
  };
}
