import { ApiClient } from "@auth0/auth0-api-js";

// Verifies Auth0-issued access tokens for the MCP server, following the
// pattern from Michael's Anna's Dog Grooming workshop (Phase 3):
// @auth0/auth0-api-js ApiClient.verifyAccessToken against the tenant,
// with the API audience set to this app's /mcp URL.

const domain = process.env.AUTH0_DOMAIN ?? "";
const audience = process.env.AUTH0_AUDIENCE ?? "";

let client: ApiClient | null = null;
function getClient(): ApiClient {
  if (!client) {
    client = new ApiClient({ domain, audience });
  }
  return client;
}

export type VerifiedAuth = {
  token: string;
  clientId: string;
  scopes: string[];
  extra: { sub: string };
};

export async function verifyToken(
  _req: Request,
  bearerToken?: string,
): Promise<VerifiedAuth | undefined> {
  if (!bearerToken || !domain || !audience) return undefined;
  try {
    const result: unknown = await getClient().verifyAccessToken({
      accessToken: bearerToken,
    });
    const claims = ((result as { payload?: unknown })?.payload ?? result) as {
      sub?: string;
      scope?: string;
      azp?: string;
      client_id?: string;
    };
    if (!claims?.sub) return undefined;
    return {
      token: bearerToken,
      clientId: claims.azp ?? claims.client_id ?? "unknown",
      scopes: typeof claims.scope === "string" ? claims.scope.split(" ").filter(Boolean) : [],
      extra: { sub: claims.sub },
    };
  } catch {
    return undefined;
  }
}
