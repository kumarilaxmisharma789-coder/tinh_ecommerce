export type ProductStatus = "active" | "inactive";
export type CategoryStatus = "active" | "inactive";
export type CouponType = "fixed" | "percent";
export type OrderStatus = "pending_payment" | "confirmed" | "cancelled";

export interface CartPricing {
  subtotal: number;
  discount: number;
  total: number;
}

export interface ApiErrorBody {
  error: {
    code: string;
    message: string;
    details?: unknown;
  };
}
