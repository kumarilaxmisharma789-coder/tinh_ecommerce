"use client";

import { useEffect, useState } from "react";
import { authHeaders } from "../../lib/telegram";

const API = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000";

export default function CartPage() {
  const [cart, setCart] = useState<any>(null);
  const [coupon, setCoupon] = useState("");

  async function load() {
    const res = await fetch(`${API}/api/cart`, { headers: authHeaders() });
    const json = await res.json();
    setCart(json.data);
  }

  useEffect(() => { void load(); }, []);

  async function applyCoupon() {
    await fetch(`${API}/api/coupon/apply`, {
      method: "POST",
      headers: authHeaders(true),
      body: JSON.stringify({ code: coupon })
    });
    await load();
  }

  async function removeCoupon() {
    await fetch(`${API}/api/coupon/remove`, { method: "DELETE", headers: authHeaders() });
    await load();
  }

  async function updateQty(productId: string, quantity: number) {
    await fetch(`${API}/api/cart/items/${productId}`, {
      method: "PATCH",
      headers: authHeaders(true),
      body: JSON.stringify({ quantity })
    });
    await load();
  }

  return (
    <div>
      <h1>Your Cart</h1>
      {(cart?.items || []).map((item: any) => (
        <div className="card" key={item.id}>
          <div className="row">
            <div>
              <strong>{item.product.title}</strong>
              <div className="small">${Number(item.product.price).toFixed(2)} each</div>
            </div>
            <div className="row">
              <button className="btn ghost" onClick={() => updateQty(item.productId, Math.max(0, item.quantity - 1))}>-</button>
              <span>{item.quantity}</span>
              <button className="btn ghost" onClick={() => updateQty(item.productId, item.quantity + 1)}>+</button>
            </div>
          </div>
        </div>
      ))}

      <div className="card">
        <input value={coupon} onChange={(e) => setCoupon(e.target.value)} placeholder="Coupon code" />
        <div className="row" style={{ marginTop: 10 }}>
          <button className="btn primary" onClick={applyCoupon}>Apply Coupon</button>
          <button className="btn ghost" onClick={removeCoupon}>Remove Coupon</button>
        </div>
      </div>

      <div className="card">
        <div>Subtotal: ${cart?.subtotal?.toFixed?.(2) ?? "0.00"}</div>
        <div>Discount: ${cart?.discount?.toFixed?.(2) ?? "0.00"}</div>
        <div><strong>Total: ${cart?.total?.toFixed?.(2) ?? "0.00"}</strong></div>
      </div>
      <a className="btn success" href="/checkout">Checkout</a>
    </div>
  );
}
