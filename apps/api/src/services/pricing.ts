import { Coupon, CouponType } from "@prisma/client";

export function toMoney(value: number): number {
  return Math.round(value * 100) / 100;
}

export function calculateDiscount(subtotal: number, coupon: Coupon | null): number {
  if (!coupon) return 0;
  const minAmount = coupon.minOrderAmount ? Number(coupon.minOrderAmount) : null;
  if (minAmount && subtotal < minAmount) return 0;

  if (coupon.type === CouponType.fixed) {
    return toMoney(Math.min(subtotal, Number(coupon.value)));
  }

  return toMoney(subtotal * (Number(coupon.value) / 100));
}

export function computeTotals(subtotal: number, coupon: Coupon | null) {
  const discount = calculateDiscount(subtotal, coupon);
  return {
    subtotal: toMoney(subtotal),
    discount,
    total: toMoney(subtotal - discount)
  };
}
