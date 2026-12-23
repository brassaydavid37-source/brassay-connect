"use client";

import { useEffect } from "react";

export default function RegisterServiceWorker() {
  useEffect(() => {
    if ("serviceWorker" in navigator) {
      navigator.serviceWorker.register("/sw.js").catch((error) => {
        console.error("BRASSAY CONNECT service worker registration failed:", error);
      });
    }
  }, []);

  return null;
}