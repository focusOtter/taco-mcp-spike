// Toy data store for the spike. In-memory on the server (resets on cold
// start — acceptable for a proof of concept; the production version gets a
// real database). The browser half keeps its own cart/orders in
// localStorage. See FRICTION.md.

export type Taco = {
  id: string;
  name: string;
  description: string;
  price: number; // USD
  heat: 0 | 1 | 2 | 3; // chili count
  veggie: boolean;
  hue: number; // accent hue for the card illustration
};

export type OrderItem = { tacoId: string; name: string; qty: number; price: number };
export type Order = {
  id: string;
  sub: string;
  items: OrderItem[];
  total: number;
  placedAt: string;
};

const SEED_TACOS: Taco[] = [
  { id: "al-pastor", name: "Al Pastor Clásico", description: "Marinated pork, grilled pineapple, white onion, cilantro, salsa de árbol.", price: 4.5, heat: 2, veggie: false, hue: 18 },
  { id: "baja-fish", name: "Baja Fish", description: "Crispy battered cod, chipotle crema, shaved cabbage, lime.", price: 5.25, heat: 1, veggie: false, hue: 199 },
  { id: "birria", name: "Birria con Consomé", description: "Slow-braised beef, Oaxaca cheese, rich dipping consommé on the side.", price: 6.0, heat: 2, veggie: false, hue: 8 },
  { id: "pollo-tinga", name: "Pollo Tinga", description: "Chipotle-braised chicken, avocado crema, pickled red onion, queso fresco.", price: 4.75, heat: 2, veggie: false, hue: 36 },
  { id: "hongos", name: "Hongos al Pastor", description: "Pastor-spiced mushrooms, charred pineapple, salsa verde, cilantro.", price: 4.5, heat: 1, veggie: true, hue: 96 },
  { id: "camaron", name: "Camarón Diabla", description: "Shrimp in a fiery diabla sauce, avocado, radish, lime crema.", price: 5.75, heat: 3, veggie: false, hue: 350 },
  { id: "papas", name: "Papas con Rajas", description: "Crispy potato, roasted poblano rajas, crema, cotija.", price: 4.25, heat: 1, veggie: true, hue: 48 },
  { id: "lengua", name: "Lengua Tradicional", description: "Tender beef tongue, salsa verde cruda, onion, cilantro. The regulars' pick.", price: 5.5, heat: 1, veggie: false, hue: 160 },
];

type Store = { tacos: Taco[]; orders: Order[]; seq: number };

const g = globalThis as unknown as { __tacoStore?: Store };
if (!g.__tacoStore) {
  g.__tacoStore = { tacos: [...SEED_TACOS], orders: [], seq: 1000 };
}
const store = g.__tacoStore;

export function listTacos(): Taco[] {
  return store.tacos;
}

export function addTaco(input: Omit<Taco, "id" | "hue">): Taco {
  const id = input.name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
  const taco: Taco = { ...input, id: id || `taco-${store.seq}`, hue: Math.floor(Math.random() * 360) };
  store.tacos.push(taco);
  return taco;
}

export function listOrders(sub: string): Order[] {
  return store.orders.filter((o) => o.sub === sub);
}

export function placeOrder(sub: string, items: { tacoId: string; qty: number }[]): Order {
  const resolved: OrderItem[] = [];
  for (const item of items) {
    const taco = store.tacos.find((t) => t.id === item.tacoId);
    if (!taco) throw new Error(`Unknown taco id: ${item.tacoId}`);
    resolved.push({ tacoId: taco.id, name: taco.name, qty: item.qty, price: taco.price });
  }
  const total = resolved.reduce((sum, i) => sum + i.price * i.qty, 0);
  const order: Order = {
    id: `TM-${++store.seq}`,
    sub,
    items: resolved,
    total: Math.round(total * 100) / 100,
    placedAt: new Date().toISOString(),
  };
  store.orders.push(order);
  return order;
}
