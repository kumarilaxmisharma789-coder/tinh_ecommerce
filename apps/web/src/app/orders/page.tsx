"use client";

import { useEffect, useState } from "react";
import { authHeaders } from "../../lib/telegram";

const API = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000";

export default function OrdersPage() {
  const [orders, setOrders] = useState<any[]>([]);

  useEffect(() => {
    fetch(`${API}/api/orders`, { headers: authHeaders() })
      .then((r) => r.json())
      .then((j) => setOrders(j.data || []));
  }, []);

  return (
    <div>
      <h1>My Orders</h1>
      {orders.map((o) => (
        <div className="card" key={o.id}>
          <div className="row">
            <strong>{o.id}</strong>
            <span className="badge low">{o.status}</span>
          </div>
          <div className="small">Delivery: {o.deliveryMethod} | ${Number(o.deliveryFee).toFixed(2)}</div>
          <div>Total Paid: ${Number(o.total).toFixed(2)}</div>
          <div className="small">Items: {(o.items || []).length}</div>
        </div>
      ))}
    </div>
  );
}
