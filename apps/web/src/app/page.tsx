"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { authHeaders } from "../lib/telegram";

const API = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000";

export default function HomePage() {
  const [categories, setCategories] = useState<any[]>([]);
  const [products, setProducts] = useState<any[]>([]);
  const [selectedCategory, setSelectedCategory] = useState("");
  const [search, setSearch] = useState("");

  useEffect(() => {
    fetch(`${API}/api/categories`).then((r) => r.json()).then((j) => setCategories(j.data || []));
    fetch(`${API}/api/products`).then((r) => r.json()).then((j) => setProducts(j.data || []));
  }, []);

  const filtered = useMemo(() => products.filter((p) => {
    const byCategory = selectedCategory ? p.category?.slug === selectedCategory : true;
    const bySearch = search
      ? `${p.title} ${p.description || ""}`.toLowerCase().includes(search.toLowerCase())
      : true;
    return byCategory && bySearch;
  }), [products, selectedCategory, search]);

  async function addToCart(productId: string) {
    await fetch(`${API}/api/cart/items`, {
      method: "POST",
      headers: authHeaders(true),
      body: JSON.stringify({ productId, quantity: 1 })
    });
  }

  return (
    <div>
      <h1>Mini Shop</h1>
      <p className="small">Browse, search, add to cart, apply coupons, and place pending-payment orders.</p>
      <div className="row" style={{ marginBottom: 16 }}>
        <Link className="btn ghost" href="/cart">Go to Cart</Link>
        <Link className="btn ghost" href="/orders">My Orders</Link>
      </div>

      <div className="card">
        <input placeholder="Search products" value={search} onChange={(e) => setSearch(e.target.value)} />
      </div>

      <h2>Categories</h2>
      <div className="row" style={{ flexWrap: "wrap", justifyContent: "flex-start" }}>
        <button className="btn ghost" onClick={() => setSelectedCategory("")}>All</button>
        {categories.map((c) => (
          <button className="btn ghost" key={c.id} onClick={() => setSelectedCategory(c.slug)}>{c.name}</button>
        ))}
      </div>

      <h2>Products</h2>
      {filtered.map((p: any) => (
        <div className="card" key={p.id}>
          <div className="row">
            <div>
              <Link href={`/products/${p.slug}`}><strong>{p.title}</strong></Link>
              <div className="small">${Number(p.price).toFixed(2)} - {p.category?.name}</div>
            </div>
            <StockBadge stockQty={p.stockQty} />
          </div>
          <div className="row" style={{ marginTop: 10 }}>
            <Link className="btn ghost" href={`/products/${p.slug}`}>View</Link>
            <button className="btn primary" onClick={() => addToCart(p.id)} disabled={p.stockQty <= 0}>Add to Cart</button>
          </div>
        </div>
      ))}
    </div>
  );
}

function StockBadge({ stockQty }: { stockQty: number }) {
  if (stockQty <= 0) return <span className="badge out">Out of Stock</span>;
  if (stockQty <= 5) return <span className="badge low">Low Stock</span>;
  return <span className="badge ok">In Stock</span>;
}
