# Taco Móvil — the taco truck with an MCP server

A proof-of-concept taco truck whose menu and ordering run through an **Auth0-secured MCP server**. Humans order in the browser; agents order over MCP — with a scoped OAuth token, never as anyone but you.

![Taco Móvil](og-image.png)

## What this is

This spike exists to verify, end to end, the playbook from Michael's *Anna's Dog Grooming* workshop (Phase 3: the secure MCP server) before it becomes a full how-to video, blog post, and production build. Same architecture, new domain: instead of grooming appointments, an agent reads a taco menu and places orders. Everything learned is written down in [FRICTION.md](FRICTION.md) as it happens.

The app has two halves:

- **Storefront** — a Next.js site with the menu, a cart, and browser-local orders (localStorage).
- **MCP server** — at `/mcp`, protected by Auth0. Four tools: `list_tacos`, `add_taco`, `list_orders`, `place_order`. Scopes: `orders:read`, `orders:write`. Every order is keyed by the caller's `sub`, so an agent acting for one customer can never see another's orders.

## Status

building — last updated 2026-12-24

## Links

- Live site / demo: https://taco-mcp-spike.vercel.app (MCP endpoint: https://taco-mcp-spike.vercel.app/mcp)
- Source material: the read-aloud script draft + friction logs in Michael's Drive; code reference: `mtliendo/anna-dog-grooming-workshop` (branch `phase-3-mcp`)
- Series: this spike feeds the "How to Create an MCP Server on Auth0" how-to (see `focusOtter/content`, issue #1)

## How this project runs

- This repo is the source of truth. Code is written by Devin; specs, docs, research, and content start with Edison; Michael routes and approves. (This spike is the exception that proves the rule: Edison built it as a prototype, the way he prototypes games — production goes to Devin.)
- Tasks live on the project board; a task is "Ready" only when it names its owner and its done-when. See HANDOFF.md for the full model.

## Goals

- Prove the Auth0 3-stop setup from the workshop friction log still works on a fresh tenant
- Prove the full OAuth handshake (401 → metadata → DCR/CIMD → consent → token → tool call) in MCPJam
- Produce a verified playbook + fresh screenshots for the how-to content

---

## Getting started

### Prerequisites

- Node.js 24 LTS (the MCP tooling is picky about this)
- An Auth0 tenant (a free one is fine) — this spike used a fresh tenant, `liendo-mcp-demo-apps`
- A Vercel account for deployment
- [MCPJam](https://app.mcpjam.com) for testing (hosted is fine)

### 1. Run the app

```bash
npm install
cp .env.example .env.local   # fill in after steps 2–3
npm run dev                   # http://localhost:3000
```

### 2. Deploy first (you need the real URL)

The Auth0 API's identifier **is** your deployed `/mcp` URL, so deploy before configuring Auth0:

1. Import this repo into Vercel and deploy. Note the production URL, e.g. `https://taco-mcp-spike.vercel.app`.
2. Your MCP endpoint is `<that URL>/mcp`. That full URL is the **audience** everywhere below.

### 3. Configure Auth0 (the famous 3 stops)

From the workshop friction log — dashboard only, no CLI:

**Stop 1 — Turn on dynamic registration.** Settings → Advanced: enable **Dynamic Client Registration (DCR)** and **Client-Initiated… (CIMD)**. This section auto-saves.

**Stop 2 — Promote the connections.** Applications → (your app) / Authentication → Database & Social: promote **Username-Password-Authentication** and **google-oauth2** to **Domain Level**. This one needs an explicit **Save** — don't trust the auto-save feeling from Stop 1.

**Stop 3 — Create the API, set BOTH policy sections.** APIs → Create API:
- Name: anything (e.g. "Taco Móvil MCP")
- **Identifier: your `/mcp` URL** from step 2
- Token profile: **RFC 9068**, signing algorithm **RS256**
- Add permissions (scopes): `orders:read`, `orders:write`
- Then the trap: in the API's settings, set **both** —
  - *Application Access Policy*: User-delegated access = **All apps allowed**
  - *Default Permissions for third-party apps*: **Authorized**, and pick **both** scopes
- Half-configuring this stop is the #1 way the handshake fails later. Also known: a sticky "unsaved changes" bar may linger after saving MCP API settings — verify by reloading the page.

### 4. Wire up environment variables

In Vercel (and `.env.local`):

| Variable | Value |
| --- | --- |
| `AUTH0_DOMAIN` | your tenant domain, e.g. `liendo-mcp-demo-apps.us.auth0.com` |
| `AUTH0_AUDIENCE` | your `/mcp` URL (the API identifier from Stop 3) |
| `APP_URL` | your app's base URL, no trailing slash |

Redeploy after setting them.

### 5. Test it in MCPJam

1. Open [app.mcpjam.com](https://app.mcpjam.com) → add a server with your `/mcp` URL.
2. Connect. You should be bounced through Auth0: sign in (create the test user when prompted), consent to the scopes.
3. Run the **OAuth Debugger** to watch the 401 → metadata → registration → token flow step by step.
4. Call `list_tacos` (read scope), then `place_order`, then `list_orders` — your order should be there, keyed to your user.
5. The negative test matters too: a token without `orders:write` must fail `place_order`. No scope, no tacos.

### Data & limitations (spike-grade, on purpose)

- Taco/order data for the MCP server is **in-memory** and resets on cold start. The storefront keeps its own cart/orders in **localStorage**. The production version gets a real database.
- Built as a prototype by Edison; the production build (from the verified playbook) is Devin's.

## License

MIT — it's a teaching artifact. Steal the playbook, credit the truck.
