"use client";

import { useEffect } from "react";

export function TelegramBridge() {
  useEffect(() => {
    window.Telegram?.WebApp?.ready?.();
    window.Telegram?.WebApp?.expand?.();
  }, []);

  return null;
}
