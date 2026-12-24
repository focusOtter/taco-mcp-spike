"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import type { Taco } from "@/lib/store";
import { TacoArt, ChiliIcon } from "./TacoArt";

type CartMap = Record<string, number>;
type StoredOrder = {
  id: string;
  items: { tacoId: string; name: string; qty: number; price: number }[];
  total: number;
  placedAt: string;
};

const CART_KEY = "taco-movil-cart";
const ORDERS_KEY = "taco-movil-orders";

function money(n: number) {
  return `$${n.toFixed(2)}`;
}

export default function Shop({ initialTacos }: { initialTacos: Taco[] }) {
  const [tacos, setTacos] = useState<Taco[]>(initialTacos);
  const [cart, setCart] = useState<CartMap>({});
  const [orders, setOrders] = useState<StoredOrder[]>([]);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [justPlaced, setJustPlaced] = useState<string | null>(null);
  const [addedId, setAddedId] = useState<string | null>(null);
  const [bump, setBump] = useState(false);

  // hydrate from localStorage + refresh menu (catches tacos added via MCP)
  useEffect(() => {
    try {
      const c = localStorage.getItem(CART_KEY);
      if (c) setCart(JSON.parse(c));
      const o = localStorage.getItem(ORDERS_KEY);
      if (o) setOrders(JSON.parse(o));
    } catch { /* private mode etc. — cart just won't persist */ }
    fetch("/api/menu")
      .then((r) => r.json())
      .then((d) => { if (Array.isArray(d.tacos) && d.tacos.length) setTacos(d.tacos); })
      .catch(() => { /* keep server-rendered menu */ });
  }, []);

  useEffect(() => {
    try { localStorage.setItem(CART_KEY, JSON.stringify(cart)); } catch { /* ignore */ }
  }, [cart]);

  const cartCount = useMemo(() => Object.values(cart).reduce((a, b) => a + b, 0), [cart]);

  // talk to the header's cart button (separate client component)
  useEffect(() => {
    window.dispatchEvent(new CustomEvent("tm:cart-count", { detail: cartCount }));
  }, [cartCount]);
  useEffect(() => {
    const open = () => { setDrawerOpen(true); setJustPlaced(null); };
    window.addEventListener("tm:open-cart", open);
    return () => window.removeEventListener("tm:open-cart", open);
  }, []);
  const cartItems = useMemo(
    () =>
      Object.entries(cart)
        .map(([id, qty]) => ({ taco: tacos.find((t) => t.id === id), qty }))
        .filter((x): x is { taco: Taco; qty: number } => Boolean(x.taco)),
    [cart, tacos],
  );
  const cartTotal = cartItems.reduce((s, x) => s + x.taco.price * x.qty, 0);

  const add = useCallback((id: string) => {
    setCart((c) => ({ ...c, [id]: (c[id] ?? 0) + 1 }));
    setAddedId(id);
    setBump(true);
    window.setTimeout(() => setAddedId(null), 900);
    window.setTimeout(() => setBump(false), 380);
  }, []);

  const setQty = useCallback((id: string, qty: number) => {
    setCart((c) => {
      const next = { ...c };
      if (qty <= 0) delete next[id];
      else next[id] = qty;
      return next;
    });
  }, []);

  const placeOrder = useCallback(() => {
    if (cartItems.length === 0) return;
    const order: StoredOrder = {
      id: `TM-${Math.floor(1000 + Math.random() * 9000)}`,
      items: cartItems.map((x) => ({ tacoId: x.taco.id, name: x.taco.name, qty: x.qty, price: x.taco.price })),
      total: Math.round(cartTotal * 100) / 100,
      placedAt: new Date().toISOString(),
    };
    const next = [order, ...orders];
    setOrders(next);
    try { localStorage.setItem(ORDERS_KEY, JSON.stringify(next)); } catch { /* ignore */ }
    setCart({});
    setJustPlaced(order.id);
  }, [cartItems, cartTotal, orders]);

  return (
    <>
      <span hidden aria-hidden="true" className={bump ? "bump" : ""} />
      <div className="menu-grid">
        {tacos.map((taco) => (
          <article className="taco-card" key={taco.id}>
            <div className="taco-art" style={{ background: `linear-gradient(180deg, hsl(${taco.hue} 85% 88%), hsl(${taco.hue} 80% 94%))` }}>
              {taco.veggie && <span className="veggie-badge">VEGGIE</span>}
              <TacoArt hue={taco.hue} seed={taco.id} />
            </div>
            <div className="taco-body">
              <h3>{taco.name}</h3>
              <p>{taco.description}</p>
              <div className="heat" aria-label={`Heat level ${taco.heat} of 3`}>
                {[0, 1, 2].map((i) => (
                  <ChiliIcon key={i} filled={i < taco.heat} />
                ))}
                <span style={{ fontSize: "0.8rem", color: "var(--ink-soft)", marginLeft: 6 }}>
                  {taco.heat === 0 ? "mild" : taco.heat === 1 ? "gentle kick" : taco.heat === 2 ? "proper heat" : "diabla hot"}
                </span>
              </div>
              <div className="taco-foot">
                <span className="price">{money(taco.price)}</span>
                <button className={`add-btn${addedId === taco.id ? " added" : ""}`} onClick={() => add(taco.id)}>
                  {addedId === taco.id ? "Added ✓" : "Add to order"}
                </button>
              </div>
            </div>
          </article>
        ))}
      </div>

      <section style={{ marginTop: "clamp(48px, 7vw, 90px)" }} aria-label="Your orders">
        <div className="section-head" style={{ marginBottom: 22 }}>
          <div>
            <div className="kicker">From this browser</div>
            <h2 style={{ fontSize: "clamp(1.7rem, 3.4vw, 2.5rem)" }}>Your orders</h2>
          </div>
          <p style={{ margin: 0 }}>Saved in your browser&apos;s local storage — no account, no fuss. Orders your AI agent places over MCP live on the server side, keyed to your signed-in identity.</p>
        </div>
        {orders.length === 0 ? (
          <div className="orders-empty">Nothing yet. The plancha is hot and waiting — add a taco above.</div>
        ) : (
          orders.map((o) => (
            <div className="order-card" key={o.id}>
              <div>
                <span className="oid">{o.id}</span>{" "}
                <span style={{ color: "var(--ink-soft)", fontSize: "0.88rem" }}>
                  {new Date(o.placedAt).toLocaleString(undefined, { dateStyle: "medium", timeStyle: "short" })}
                </span>
                <ul>
                  {o.items.map((i) => (
                    <li key={i.tacoId}>{i.qty}× {i.name} — {money(i.price * i.qty)}</li>
                  ))}
                </ul>
              </div>
              <div className="order-total">{money(o.total)}</div>
            </div>
          ))
        )}
      </section>

      <div className={`drawer-scrim${drawerOpen ? " open" : ""}`} onClick={() => setDrawerOpen(false)} />
      <aside className={`drawer${drawerOpen ? " open" : ""}`} aria-hidden={!drawerOpen} aria-label="Your order">
        {justPlaced ? (
          <div className="success-wrap">
            <div className="big">🌮</div>
            <h3>Order {justPlaced} is on the plancha</h3>
            <p>We saved it right here in your browser. An agent ordering over MCP would get the same confirmation from the server — with an OAuth token, not a cookie.</p>
            <button className="btn btn-chili" onClick={() => setDrawerOpen(false)}>Back to the menu</button>
          </div>
        ) : (
          <>
            <h2>Your order</h2>
            <p className="sub">From the truck window. Prices in USD, salsa included, always.</p>
            <div className="drawer-items">
              {cartItems.length === 0 && <p style={{ color: "var(--ink-soft)" }}>Your tray is empty — for now.</p>}
              {cartItems.map(({ taco, qty }) => (
                <div className="drawer-item" key={taco.id}>
                  <span className="name">{taco.name}<br /><span style={{ color: "var(--ink-soft)", fontWeight: 400, fontSize: "0.88rem" }}>{money(taco.price)} each</span></span>
                  <span className="stepper">
                    <button onClick={() => setQty(taco.id, qty - 1)} aria-label={`Remove one ${taco.name}`}>−</button>
                    <strong>{qty}</strong>
                    <button onClick={() => setQty(taco.id, qty + 1)} aria-label={`Add one ${taco.name}`}>+</button>
                  </span>
                  <strong>{money(taco.price * qty)}</strong>
                </div>
              ))}
            </div>
            <div className="drawer-foot">
              <div className="drawer-total"><span>Total</span><span>{money(cartTotal)}</span></div>
              <button className="btn btn-chili" onClick={placeOrder} disabled={cartItems.length === 0}>
                Place order
              </button>
              <button className="btn" style={{ marginTop: 10, boxShadow: "none" }} onClick={() => setDrawerOpen(false)}>
                Keep browsing
              </button>
            </div>
          </>
        )}
      </aside>
    </>
  );
}
