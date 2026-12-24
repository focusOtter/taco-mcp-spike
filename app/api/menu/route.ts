import { NextResponse } from "next/server";
import { listTacos } from "@/lib/store";

// Public menu feed for the storefront (the MCP server reads the same store).
export function GET() {
  return NextResponse.json({ tacos: listTacos() });
}
