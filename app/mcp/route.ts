import { createMcpHandler, withMcpAuth } from "mcp-handler";
import { z } from "zod";
import { verifyToken } from "@/lib/auth";
import { listTacos, addTaco, listOrders, placeOrder } from "@/lib/store";

// The Auth0-secured MCP server. Pattern follows Anna's Dog Grooming
// Phase 3: mcp-handler + withMcpAuth, tokens verified by
// @auth0/auth0-api-js, every order keyed by the caller's `sub`.

type AuthInfoLike = {
  scopes?: string[];
  extra?: { sub?: string };
};

// mcp-handler v2 / @modelcontextprotocol/server v2: the tool handler's
// context is a ServerContext; the verified token rides at http.authInfo.
function authOf(extra: unknown): AuthInfoLike | undefined {
  return (extra as { http?: { authInfo?: AuthInfoLike } } | undefined)?.http?.authInfo;
}

function textResult(text: string, isError = false) {
  return { content: [{ type: "text" as const, text }], ...(isError ? { isError: true } : {}) };
}

function requireScope(authInfo: AuthInfoLike | undefined, scope: string) {
  if (!authInfo?.extra?.sub) return "Missing authenticated user (sub).";
  if (!(authInfo.scopes ?? []).includes(scope)) {
    return `This tool requires the "${scope}" scope, which the presented token does not have.`;
  }
  return null;
}

const handler = createMcpHandler(
  (server) => {
    server.registerTool(
      "list_tacos",
      {
        description: "List every taco currently on the Taco Móvil menu, with prices and heat levels.",
        inputSchema: {},
      },
      async (_args, extra) => {
        const err = requireScope(authOf(extra), "orders:read");
        if (err) return textResult(err, true);
        const tacos = listTacos().map(
          (t) => `• ${t.name} (${t.id}) — $${t.price.toFixed(2)} — heat ${t.heat}/3${t.veggie ? " — veggie" : ""}\n  ${t.description}`,
        );
        return textResult(`On the menu today:\n${tacos.join("\n")}`);
      },
    );

    server.registerTool(
      "add_taco",
      {
        description: "Add a brand-new taco to the menu. Requires the orders:write scope.",
        inputSchema: {
          name: z.string().min(2),
          description: z.string().min(5),
          price: z.number().positive(),
          heat: z.number().int().min(0).max(3),
          veggie: z.boolean(),
        },
      },
      async (args, extra) => {
        const err = requireScope(authOf(extra), "orders:write");
        if (err) return textResult(err, true);
        const taco = addTaco({
          name: args.name,
          description: args.description,
          price: args.price,
          heat: args.heat as 0 | 1 | 2 | 3,
          veggie: args.veggie,
        });
        return textResult(`Added "${taco.name}" to the menu with id "${taco.id}" at $${taco.price.toFixed(2)}.`);
      },
    );

    server.registerTool(
      "list_orders",
      {
        description: "List the authenticated customer's own taco orders (only theirs — orders are keyed by their user id).",
        inputSchema: {},
      },
      async (_args, extra) => {
        const err = requireScope(authOf(extra), "orders:read");
        if (err) return textResult(err, true);
        const sub = authOf(extra)!.extra!.sub!;
        const orders = listOrders(sub);
        if (orders.length === 0) return textResult("No orders yet for this customer.");
        const lines = orders.map(
          (o) =>
            `${o.id} — $${o.total.toFixed(2)} — ${o.items.map((i) => `${i.qty}× ${i.name}`).join(", ")} (${o.placedAt})`,
        );
        return textResult(`Orders for ${sub}:\n${lines.join("\n")}`);
      },
    );

    server.registerTool(
      "place_order",
      {
        description: "Place a taco order for the authenticated customer. Items reference taco ids from list_tacos. Requires the orders:write scope.",
        inputSchema: {
          items: z
            .array(z.object({ tacoId: z.string(), qty: z.number().int().min(1).max(20) }))
            .min(1),
        },
      },
      async (args, extra) => {
        const err = requireScope(authOf(extra), "orders:write");
        if (err) return textResult(err, true);
        const sub = authOf(extra)!.extra!.sub!;
        try {
          const order = placeOrder(sub, args.items);
          return textResult(
            `Order ${order.id} placed! ${order.items.map((i) => `${i.qty}× ${i.name}`).join(", ")} — total $${order.total.toFixed(2)}. The truck fires up the plancha.`,
          );
        } catch (e) {
          return textResult(e instanceof Error ? e.message : "Order failed.", true);
        }
      },
    );
  },
  {
    capabilities: { tools: {} },
    serverInfo: { name: "taco-movil", version: "0.1.0" },
    verboseLogs: true,
  },
);

const authHandler = withMcpAuth(handler, verifyToken, {
  required: true,
  resourceMetadataPath: "/.well-known/oauth-protected-resource",
  requiredScopes: [],
});

export { authHandler as GET, authHandler as POST, authHandler as DELETE };
