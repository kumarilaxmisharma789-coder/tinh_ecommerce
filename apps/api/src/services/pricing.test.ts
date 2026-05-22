import { describe, expect, it } from "vitest";
import { calculateDiscount, computeTotals } from "./pricing";

describe("pricing", () => {
  it("applies fixed discount capped by subtotal", () => {
    const discount = calculateDiscount(20, {
      type: "fixed",
      value: 25,
      minOrderAmount: null
    });
    expect(discount).toBe(20);
  });

  it("applies percent discount", () => {
    const totals = computeTotals(200, {
      type: "percent",
      value: 10,
      minOrderAmount: null
    });
    expect(totals.discount).toBe(20);
    expect(totals.total).toBe(180);
  });
});
