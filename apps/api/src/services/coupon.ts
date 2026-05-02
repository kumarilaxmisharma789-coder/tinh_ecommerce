import { Coupon } from "@prisma/client";
import { prisma } from "../config/prisma";
import { AppError } from "../utils/app-error";

export async function validateCoupon(code: string, userId: string, subtotal: number): Promise<Coupon> {
  const coupon = await prisma.coupon.findUnique({ where: { code: code.toUpperCase() } });
  if (!coupon || !coupon.active) {
    throw new AppError(400, "COUPON_INVALID", "Coupon not found or inactive");
  }

  const now = new Date();
  if (coupon.startsAt && coupon.startsAt > now) {
    throw new AppError(400, "COUPON_NOT_STARTED", "Coupon is not active yet");
  }
  if (coupon.endsAt && coupon.endsAt < now) {
    throw new AppError(400, "COUPON_EXPIRED", "Coupon expired");
  }

  if (coupon.minOrderAmount && subtotal < Number(coupon.minOrderAmount)) {
    throw new AppError(400, "MIN_ORDER_NOT_MET", "Minimum order amount not met");
  }

  if (coupon.usageLimit) {
    const usageCount = await prisma.couponRedemption.count({ where: { couponId: coupon.id } });
    if (usageCount >= coupon.usageLimit) {
      throw new AppError(400, "COUPON_LIMIT_REACHED", "Coupon usage limit reached");
    }
  }

  const userUsed = await prisma.couponRedemption.findFirst({
    where: { couponId: coupon.id, userId }
  });

  if (userUsed) {
    throw new AppError(400, "COUPON_ALREADY_USED", "Coupon already used by user");
  }

  return coupon;
}
