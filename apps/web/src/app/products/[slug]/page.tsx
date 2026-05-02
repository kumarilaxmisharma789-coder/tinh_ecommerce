"use client";

import { useEffect, useState } from "react";
import { authHeaders } from "../../../lib/telegram";

const API = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000";

export default function ProductPage({ params }: { params: { slug: string } }) {
  const [product, setProduct] = useState<any>(null);
  const [quantity, setQuantity] = useState(1);

  useEffect(() => {
    fetch(`${API}/api/products/${params.slug}`).then((r) => r.json()).then((j) => setProduct(j.data));
  }, [params.slug]);

  async function addToCart() {
    if (!product) return;
    await fetch(`${API}/api/cart/items`, {
      method: "POST",
      headers: authHeaders(true),
      body: JSON.stringify({ productId: product.id, quantity })
    });
  }

  if (!product) return <div className="card">Loading product...</div>;

  return (
    <div className="card">
      <h1>{product.title}</h1>
      <p>{product.description || "No description"}</p>
      <p><strong>${Number(product.price).toFixed(2)}</strong></p>
      <p className="small">Stock: {product.stockQty}</p>
      <input type="number" value={quantity} min={1} max={Math.max(1, product.stockQty)} onChange={(e) => setQuantity(Number(e.target.value) || 1)} />
      <button className="btn primary" style={{ marginTop: 10 }} onClick={addToCart} disabled={product.stockQty <= 0}>Add to Cart</button>
    </div>
  );
}
