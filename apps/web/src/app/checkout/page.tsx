"use client";

import { useState } from "react";
import { authHeaders } from "../../lib/telegram";

const API = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000";

export default function CheckoutPage() {
  const [deliveryAddress, setDeliveryAddress] = useState("");
  const [deliveryMethod, setDeliveryMethod] = useState("standard");
  const [message, setMessage] = useState("");

  const placeOrder = async () => {
    const res = await fetch(`${API}/api/checkout`, {
      method: "POST",
      headers: authHeaders(true),
      body: JSON.stringify({ deliveryAddress, deliveryMethod })
    });
    const json = await res.json();
    setMessage(json.message || json.error?.message || "Order created");
  };

  return (
    <div className="card">
      <h1>Checkout</h1>
      <p className="small">Payment is not integrated yet. Orders are stored as pending_payment.</p>

      <label>Delivery Method</label>
      <select value={deliveryMethod} onChange={(e) => setDeliveryMethod(e.target.value)}>
        <option value="grab_express">Grab Express</option>
        <option value="standard">Standard</option>
        <option value="provincial">Provincial</option>
      </select>

      <label style={{ display: "block", marginTop: 10 }}>Delivery Address</label>
      <input value={deliveryAddress} onChange={(e) => setDeliveryAddress(e.target.value)} placeholder="Street, district, city, notes" />

      <button className="btn success" style={{ marginTop: 12 }} onClick={placeOrder}>Place Order</button>
      {message && <p>{message}</p>}
    </div>
  );
}
