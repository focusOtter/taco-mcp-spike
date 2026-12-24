// RFC 9728 allows the metadata to live at the resource-path-suffixed
// location: /.well-known/oauth-protected-resource/mcp for resource /mcp.
// Serve the same document here so clients find it at either path.
export { GET } from "../route";
