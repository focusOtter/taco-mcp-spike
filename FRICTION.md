# Friction log — Taco Móvil spike

*Kept by Edison while building, per the project plan: the workflow retro is a
deliverable. Each entry: what happened, what it cost, what changed.*

## 2026-12-24 — build day

- **Reference gathering:** Tried to `git clone` the workshop repo's
  `phase-3-mcp` branch for reference. Michael declined the approval prompt —
  he misread "phase-3" in the command as "Phaser" (the game engine, from a
  different project the same morning). Cost: one confused exchange. Lesson:
  commands shown in approval cards get skimmed; branch names that collide
  with other project vocabulary are a real hazard. Worked from the script
  draft + package.json + friction log instead — sufficient.
- **Stack mirrors the workshop exactly** (Next 16, mcp-handler ^2.3.0,
  @auth0/auth0-api-js ^1.7.0, @modelcontextprotocol/server ^2.4.0, zod 4)
  so any API drift shows up as a diff against a known-good build, not a
  guess.
- **mcp-handler v2 API drift vs. the workshop-era pattern** (caught by the
  local build, which is exactly what the spike is for):
  - `createMcpHandler` now takes 2 arguments (initializer + one options
    object) — no more separate handler-options arg, no `basePath`; routing
    belongs to the host framework.
  - Tool handlers receive a `ServerContext`; the verified token is at
    `ctx.http.authInfo`, not `extra.authInfo`.
  - Next 16: `next/dynamic` with `ssr: false` is banned in Server
    Components — the Three.js scene loads through a tiny client wrapper.
  - Installed versions resolved newer than the workshop's pins
    (mcp-handler 2.6.0, @auth0/auth0-api-js 1.8.0,
    @modelcontextprotocol/server 2.6.0) — noted so Devin's production
    build can pin deliberately.
- **Auth0 dashboard, Dec 2026 vs. the workshop friction log** (tenant
  `liendo-mcp-demo-apps`, US-5 dev tenant; setup driven via browser,
  every step verified by page reload):
  - DCR + CIMD are **checkboxes** now, labeled "Dynamic Client
    Registration" and "Client ID Metadata Document (CIMD) Registration";
    auto-save confirmed. A third, separate "Dynamic CIMD (EARLY ACCESS)"
    checkbox exists — left off.
  - Connection promotion: the "Promote Connection to Domain Level"
    checkbox hides under an **Advanced** section on google-oauth2's
    Settings tab, but sits plainly on the database connection's tab.
    Both needed the explicit sticky-bar Save, as the old log said.
  - **Create API has no confirmation step**: picking the RFC 9068 JWT
    profile creates the API immediately and navigates away, so policy
    fields in the creation form can't be finished there — set them in
    the API's Settings tab afterward.
  - The two policy sections save differently: Application Access Policy
    **auto-saves** on selection; Default Permissions needs the explicit
    sticky-bar Save. Inconsistent, and easy to half-do — the old trap is
    alive, just wearing new clothes.
  - **The Default Permissions picker barely shows selection** (a thin
    blue border on the pill). First attempt's clicks silently didn't
    select; caught only because we reloaded and re-checked. Used the
    picker's "Select: All" link instead. Verify-by-reload is not
    optional.
  - The old log's "sticky unsaved-changes bar lingers after saving" did
    NOT reproduce this time — bar cleared on save.
  - google-oauth2 warns it's using Auth0 dev keys (fine for a spike,
    would need real Google credentials for production).
- **MCPJam registration strategies**: MCPJam's default "Automatic"
  strategy used **CIMD** (client_id = its client-metadata URL,
  https://www.mcpjam.com/.well-known/oauth/client-metadata.json) and
  Auth0 rejected it with **"Unknown client"** — even though CIMD
  registration is enabled on the tenant. Switching MCPJam to explicit
  **Dynamic Client Registration (DCR)** worked immediately. Open
  question for the playbook: is Auth0's CIMD support gated behind the
  separate "Dynamic CIMD (EARLY ACCESS)" checkbox we left off? Test in
  the production pass; for now the guide should tell readers to pick
  DCR in MCPJam.
- **Sign-up verification**: creating the test user (focusotter@muse.ai)
  in the Auth0 hosted page sent a "Verify your email" message within
  seconds — landed in Edison's Muse Mail inbox as designed.
- **MCPJam end-to-end: PASSED (Dec 24, 2026).** After DCR registration,
  sign-up (focusotter@muse.ai), and consent, MCPJam connected and:
  `list_tacos` returned the full menu; `place_order` (2× al-pastor)
  returned "Order TM-1001 placed! … total $9.00"; `list_orders` showed
  the order keyed to the test user's sub — per-user isolation visible
  in the output. Reconnecting later reused the granted authorization
  with no new login/consent. Both scopes proven in practice (read and
  write tools both succeeded).
- **OAuth Debugger caveat for the video**: MCPJam's debugger only
  traces a *fresh* flow — opening it after the fact showed "No activity
  yet." When recording, start the debugger BEFORE the first connect so
  the 401 → metadata → registration → token steps are captured.
- **Still unchecked**: the negative scope test (a token without
  orders:write must fail place_order). Needs a second registration with
  restricted scopes; carried into the production pass.
- **Process note**: the first MCPJam browser session wedged at the
  consent page (state needs_user; resume messages never landed) after
  the user clicked the tab mid-flow. A fresh session in the same
  browser picked everything up cleanly — MCPJam + Auth0 state survived.
- **Muse as a client: WORKS, via manual registration (Dec 24, 2026).**
  Muse's DCR connect link failed for this server too ("Missing
  required parameters") — the third provider to fail identically
  (Suno, fal, and this one). Decoding Muse's generated DCR spec
  showed malformed field names (`issuer_doman`,
  `token_endpoint_method`). A non-DCR link rendered a client-ID form
  fine, so the breakage is in Muse's DCR path specifically. Workaround
  that worked: pre-create a Native application in the tenant with the
  Muse callback URL, paste its Client ID into the connect form. After
  that, list_tacos / place_order / list_orders all succeeded from
  Edison's chat. The custom connector lives at
  ~/workspace/custom-connectors/custom.taco-mcp-spike/.
- **Cold-start amnesia observed**: the second client's first order was
  TM-1001 again — the in-memory store had reset between test sessions.
  Expected for this spike (documented in the README); Devin's
  production version needs the real database.
- **CIMD: PROVEN (Dec 24, 2026) — the open question is closed.** Auth0
  gates CIMD behind the separate tenant setting "Dynamic CIMD
  Registration" (EARLY ACCESS): "third-party applications can register
  dynamically in your tenant by providing the URL to their Client ID
  Metadata Document." With it enabled, a completely fresh MCPJam
  connection (old server deleted, no stored account) using the
  Automatic strategy completed a pure CIMD flow: Auth0 fetched and
  validated MCPJam's metadata document, the OAuth trace logged
  "Authorization Server Fetches CIMD" and "Client Credentials Received —
  Client ID Metadata Document", consent was granted, tools worked.
  Evidence on the Auth0 side: a new application "MCPJam" appeared with
  THIRD-PARTY and CIMD badges and "Created using Client ID Metadata
  Document (CIMD)"; tenant logs show "Create a dynamic CIMD client"
  followed by Success Login and Success Exchange. Nuance: the client_id
  in the flow is the metadata URL, but Auth0 also assigns an internal
  tpc_... client ID in its own records (shown as the app Client ID,
  with the URL as "External Client ID"). Guide guidance: tell readers
  to enable BOTH CIMD checkboxes — the plain "Client ID Metadata
  Document (CIMD) Registration" one alone was not enough (MCPJam got
  "Unknown client" with only that one on).
- **MCPJam display caveat**: its model-rendered chat view once presented
  an invented menu (wrong items/prices). The raw Tools view returns the
  server's literal output. For the video, quote the Tools view.

## 2026-12-30 — resolution: the Muse DCR bug is fixed

- **Muse's DCR spec bug: FIXED.** Michael asked to retry Suno on
  Dec 29. Freshly generated connect links decode with `issuer_domain`
  and `token_endpoint_auth_method` spelled correctly. Suno connected
  over DCR that night and fal minutes later (Dec 30), both verified
  against the live accounts: Suno's `list-tools` returned 64 tools and
  `account-me` confirmed the profile; fal returned 36 tools and a
  ready account status. The Dec 24 conclusion (breakage is in Muse's
  DCR path specifically) no longer holds — DCR through Muse works.
- **Taco Móvil reconnected.** Its manual-registration token had died
  silently: a routine `list_tacos` check on Dec 30 returned HTTP 401.
  Nothing surfaces a dead connection until a call is actually made.
  Reconnected with the identical manual-registration details and the
  same Auth0 application; `list_tacos` and `list_orders` verified
  working again. This connection stays on manual registration (no
  reason to move it), and its connector doc now records the failure
  mode and the fix.
- **One more client-side trap, from the Suno verification:** the first
  calls carrying a valid token returned HTTP 403 while an
  unauthenticated probe returned 401. Cause: Cloudflare rejecting the
  MCP client's default Python user agent. A browser User-Agent header
  fixed it. The fal client was built with that header from the start
  and connected first try.
- **Net for the how-to:** readers can now be told to connect Muse to
  an Auth0-secured MCP server via DCR directly. The Dec 24
  manual-registration workaround is retired to a historical note, not
  the recommended path.
