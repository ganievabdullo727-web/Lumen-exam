import { NextRequest, NextResponse } from "next/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 60;

const resources = new Set([
  "movies", "movie-details", "halls", "sessions", "tickets",
  "reservations", "reservation-management", "auth", "admin",
]);
const noCache = { "Cache-Control": "no-store" };
type Context = { params: Promise<{ path: string[] }> };

function failure(status: number, message: string) {
  return NextResponse.json({ message }, { status, headers: noCache });
}

async function forward(request: NextRequest, { params }: Context) {
  const { path } = await params;
  // Only existing API namespaces and simple IDs are permitted.
  if (
    !path.length ||
    path.length > 3 ||
    !resources.has(path[0]) ||
    path.some((segment) => !/^[a-zA-Z0-9_-]+$/.test(segment)) ||
    (path.length === 3 && (path[0] !== "sessions" || path[2] !== "seats"))
  ) {
    return failure(404, "Route not found");
  }

  const configured = process.env.NEXT_PUBLIC_API_URL ||
    (process.env.NODE_ENV === "development" ? "http://localhost:4000" : "");
  if (!configured) return failure(503, "API URL is not configured");

  try {
    const target = new URL(configured);
    if (
      target.username || target.password ||
      (target.protocol !== "https:" &&
        !(process.env.NODE_ENV === "development" &&
          target.protocol === "http:" &&
          ["localhost", "127.0.0.1"].includes(target.hostname)))
    ) {
      return failure(503, "Invalid API configuration");
    }
    target.pathname = target.pathname.replace(/\/+$/, "") + "/" +
      path.map(encodeURIComponent).join("/");
    target.search = request.nextUrl.search;
    target.hash = "";

    const headers = new Headers({ Accept: "application/json" });
    for (const name of ["authorization", "content-type"]) {
      const value = request.headers.get(name);
      if (value) headers.set(name, value);
    }

    let body: ArrayBuffer | undefined;
    if (request.method !== "GET" && request.method !== "HEAD") {
      const bytes = await request.arrayBuffer();
      if (bytes.byteLength) body = bytes;
    }

    // Preserve the original API authentication; never cache tokens or user data.
    const upstream = await fetch(target, {
      method: request.method,
      headers,
      body,
      cache: "no-store",
      redirect: "error",
      signal: AbortSignal.timeout(55000),
    });

    if (upstream.status === 204 || request.method === "HEAD") {
      return new Response(null, { status: upstream.status, headers: noCache });
    }
    const type = upstream.headers.get("content-type") || "";
    if (!type.toLowerCase().includes("application/json")) {
      return failure(502, "API temporarily unavailable");
    }
    return new Response(upstream.body, {
      status: upstream.status,
      headers: {
        ...noCache,
        "Content-Type": "application/json; charset=utf-8",
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch {
    return failure(502, "API temporarily unavailable");
  }
}

export { forward as GET, forward as POST, forward as PATCH,
  forward as PUT, forward as DELETE };
