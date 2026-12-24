import { NextResponse } from "next/server";

// RFC 9728 OAuth Protected Resource Metadata for the /mcp server.
// MCP clients (MCPJam, Claude, etc.) fetch this after a 401 to learn
// which authorization server issues tokens and which scopes exist.

export function GET() {
  const appUrl = process.env.APP_URL ?? "";
  const domain = process.env.AUTH0_DOMAIN ?? "";
  return NextResponse.json({
    resource: `${appUrl}/mcp`,
    authorization_servers: [`https://${domain}/`],
    scopes_supported: ["orders:read", "orders:write"],
    bearer_methods_supported: ["header"],
    resource_documentation: appUrl,
  });
}
