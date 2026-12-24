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
