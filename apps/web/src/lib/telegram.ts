"use client";

declare global {
  interface Window {
    Telegram?: {
      WebApp?: {
        initData?: string;
      };
    };
  }
}

const TOKEN_KEY = "mini_shop_token";

export function getTelegramInitData(): string {
  return typeof window !== "undefined" ? window.Telegram?.WebApp?.initData || "" : "";
}

export function getSessionToken(): string {
  return typeof window !== "undefined" ? localStorage.getItem(TOKEN_KEY) || "" : "";
}

export function setSessionToken(token: string): void {
  if (typeof window !== "undefined") localStorage.setItem(TOKEN_KEY, token);
}

export function authHeaders(json = false): HeadersInit {
  const token = getSessionToken();
  const headers: HeadersInit = {};

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  } else {
    headers["x-telegram-init-data"] = getTelegramInitData();
  }

  if (json) headers["Content-Type"] = "application/json";
  return headers;
}
