"use client";

import { useEffect, useState } from "react";

export default function HeaderCart() {
  const [count, setCount] = useState(0);
  const [bump, setBump] = useState(false);

  useEffect(() => {
    const onCount = (e: Event) => {
      const n = (e as CustomEvent<number>).detail ?? 0;
      setCount((prev) => {
        if (n > prev) {
          setBump(true);
          window.setTimeout(() => setBump(false), 380);
        }
        return n;
      });
    };
    window.addEventListener("tm:cart-count", onCount);
    return () => window.removeEventListener("tm:cart-count", onCount);
  }, []);

  return (
    <button
      className="cart-button"
      onClick={() => window.dispatchEvent(new CustomEvent("tm:open-cart"))}
      aria-label="Open your order"
    >
      Your order <span className={`cart-count${bump ? " bump" : ""}`}>{count}</span>
    </button>
  );
}
