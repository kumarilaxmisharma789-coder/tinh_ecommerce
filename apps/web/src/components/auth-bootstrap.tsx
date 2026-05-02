"use client";

import { useEffect, useState } from "react";
import { getSessionToken, getTelegramInitData, setSessionToken } from "../lib/telegram";

const API = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000";

export function AuthBootstrap({ children }: { children: React.ReactNode }) {
  const [ready, setReady] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    async function ensureSession() {
      try {
        if (getSessionToken()) {
          setReady(true);
          return;
        }

        const res = await fetch(`${API}/api/auth/telegram`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ initData: getTelegramInitData() || undefined })
        });

        const json = await res.json();
        if (!res.ok) {
          setError(json?.error?.message || "Unable to create session.");
          setReady(true);
          return;
        }

        if (json?.data?.token) setSessionToken(json.data.token);
        setReady(true);
      } catch {
        setError("Cannot reach API. Check NEXT_PUBLIC_API_URL and API tunnel.");
        setReady(true);
      }
    }

    void ensureSession();
  }, []);

  if (!ready) return <main>Starting secure session...</main>;

  return (
    <>
      {error ? (
        <main>
          <div style={{ maxWidth: 760, margin: "20px auto", padding: 14, border: "1px solid #fecaca", background: "#fff1f2", borderRadius: 10 }}>
            <strong>Session bootstrap warning:</strong>
            <div>{error}</div>
          </div>
        </main>
      ) : null}
      {children}
    </>
  );
}
