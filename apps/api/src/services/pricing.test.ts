import { describe, expect, it } from "vitest";
import { CouponType } from "@prisma/client";
import { calculateDiscount, computeTotals } from "./pricing";

describe("pricing", () => {
  it("applies fixed discount capped by subtotal", () => {
    const discount = calculateDiscount(20, {
      id: "c1",
      code: "FIX",
      type: CouponType.fixed,
      value: 25 as any,
      minOrderAmount: null,
      usageLimit: null,
      startsAt: null,
      endsAt: null,
      active: true,
      createdAt: new Date(),
      updatedAt: new Date()
    });
    expect(discount).toBe(20);
  });

  it("applies percent discount", () => {
    const totals = computeTotals(200, {
      id: "c2",
      code: "P10",
      type: CouponType.percent,
      value: 10 as any,
      minOrderAmount: null,
      usageLimit: null,
      startsAt: null,
      endsAt: null,
      active: true,
      createdAt: new Date(),
      updatedAt: new Date()
    });
    expect(totals.discount).toBe(20);
    expect(totals.total).toBe(180);
  });
});
