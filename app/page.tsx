import Shop from "@/components/Shop";
import HeaderCart from "@/components/HeaderCart";
import TruckSceneLoader from "@/components/TruckSceneLoader";
import { TacoMark } from "@/components/TacoArt";
import { listTacos } from "@/lib/store";

const APP_URL = process.env.APP_URL ?? "https://taco-mcp-spike.vercel.app";

const TOOLS = [
  { name: "list_tacos", desc: "See everything on the menu — names, prices, heat levels.", scope: "orders:read" },
  { name: "list_orders", desc: "The signed-in customer's own orders. Only theirs — orders are keyed by their user id.", scope: "orders:read" },
  { name: "add_taco", desc: "Put a brand-new taco on the menu. Yes, agents can do that. It's that kind of truck.", scope: "orders:write" },
  { name: "place_order", desc: "Order tacos for the signed-in customer and get a confirmation from the plancha.", scope: "orders:write" },
];

const MARQUEE = [
  "Now serving agents & humans",
  "OAuth-secured salsa",
  "list_tacos → place_order",
  "No token, no tacos",
  "Hecho con Auth0",
  "Scopes: orders:read · orders:write",
];

export default function Home() {
  const tacos = listTacos();
  return (
    <>
      <header className="site-header">
        <a className="brand" href="#top">
          <span className="mark"><TacoMark /></span> Taco Móvil
        </a>
        <div className="header-actions">
          <a className="header-link" href="#menu">Menu</a>
          <a className="header-link" href="#agents">For agents</a>
          <HeaderCart />
        </div>
      </header>

      <main id="top">
        <section className="hero">
          <div className="hero-grid">
            <div>
              <span className="eyebrow"><span className="dot" /> Open · corner of MCP &amp; Auth0</span>
              <h1>A taco truck your <em>agent</em> can order from.</h1>
              <p className="lede">
                Taco Móvil is a working proof of concept: a real menu, a real order flow,
                and an MCP server locked down with Auth0 — so an AI agent can read the menu
                and place an order, but only ever as you, and only with the scopes you granted.
              </p>
              <div className="hero-ctas">
                <a className="btn btn-chili" href="#menu">See the menu</a>
                <a className="btn" href="#agents">Connect an agent</a>
              </div>
              <p className="hero-note">
                Humans order with the buttons. Agents order at <code>{APP_URL}/mcp</code> — with a token.
              </p>
            </div>
            <div className="truck-stage">
              <TruckSceneLoader />
            </div>
          </div>
          <div className="marquee" aria-hidden="true">
            <div className="marquee-track">
              {[...MARQUEE, ...MARQUEE].map((s, i) => (
                <span key={i}>🌮 {s} ✦</span>
              ))}
            </div>
          </div>
        </section>

        <section className="section" id="menu">
          <div className="section-head">
            <div>
              <div className="kicker">The menu</div>
              <h2>Eight tacos. Zero shortcuts.</h2>
            </div>
            <p>This is the same menu the MCP server serves — ask an agent to <code>list_tacos</code> and it reads exactly what you see here.</p>
          </div>
          <Shop initialTacos={tacos} />
        </section>

        <section className="agents" id="agents">
          <div className="section">
            <div className="section-head">
              <div>
                <div className="kicker">For agents</div>
                <h2>Order like you mean it — with a token.</h2>
              </div>
              <p>The truck runs an MCP server protected by Auth0. No token gets a 401 and directions to the authorization server, the way RFC 9728 intended.</p>
            </div>

            <div className="endpoint-bar">
              <span style={{ fontWeight: 800, letterSpacing: "0.08em", fontSize: "0.8rem" }}>MCP ENDPOINT</span>
              <code>{APP_URL}/mcp</code>
            </div>

            <div className="tools-grid">
              {TOOLS.map((t) => (
                <div className="tool-card" key={t.name}>
                  <h3>{t.name}</h3>
                  <p>{t.desc}</p>
                  <span className="scope-chip">{t.scope}</span>
                </div>
              ))}
            </div>

            <div className="steps">
              <div className="step">
                <div className="num">1</div>
                <p>Point your MCP client at the endpoint. It answers 401 with protected-resource metadata pointing at Auth0.</p>
              </div>
              <div className="step">
                <div className="num">2</div>
                <p>Your client registers itself (dynamic client registration), sends you to consent, and comes back with a scoped access token.</p>
              </div>
              <div className="step">
                <div className="num">3</div>
                <p>Every call is verified against the tenant. Read the menu with <em>orders:read</em>; order with <em>orders:write</em>. Wrong scope, no tacos.</p>
              </div>
              <div className="step">
                <div className="num">4</div>
                <p>Orders are keyed by your user id (<em>sub</em>). An agent acting for you can never see — or eat — anyone else&apos;s order.</p>
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer>
        <div className="footer-inner">
          <span>© 2026 Taco Móvil — a proof of concept by <a href="https://github.com/focusOtter">Focus Otter</a>.</span>
          <span>Built to verify an Auth0 + MCP playbook. Production version ships via Devin; this spike was Edison&apos;s homework.</span>
          <a href="https://github.com/focusOtter/taco-mcp-spike">Source on GitHub</a>
        </div>
      </footer>
    </>
  );
}
