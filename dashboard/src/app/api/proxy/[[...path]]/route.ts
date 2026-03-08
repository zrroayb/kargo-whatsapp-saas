import { getToken } from "next-auth/jwt";
import { NextRequest, NextResponse } from "next/server";

const BACKEND_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3001";

export async function GET(request: NextRequest, { params }: { params: { path?: string[] } }) {
  return proxy(request, params.path || [], "GET");
}

export async function POST(request: NextRequest, { params }: { params: { path?: string[] } }) {
  return proxy(request, params.path || [], "POST");
}

export async function PUT(request: NextRequest, { params }: { params: { path?: string[] } }) {
  return proxy(request, params.path || [], "PUT");
}

export async function PATCH(request: NextRequest, { params }: { params: { path?: string[] } }) {
  return proxy(request, params.path || [], "PATCH");
}

export async function DELETE(request: NextRequest, { params }: { params: { path?: string[] } }) {
  return proxy(request, params.path || [], "DELETE");
}

async function proxy(
  request: NextRequest,
  pathSegments: string[],
  method: string
): Promise<NextResponse> {
  const token = await getToken({
    req: request,
    secret: process.env.NEXTAUTH_SECRET,
  });
  const tenantId = (token?.tenantId as string | undefined)?.trim();
  const role = (token?.role as string | undefined) ?? "tenant";
  const isAdmin = role === "admin";

  const internalKey = (process.env.INTERNAL_API_KEY ?? "").trim();
  const path = pathSegments.length ? pathSegments.join("/") : "";
  const isAdminPath = pathSegments[0] === "admin";

  if (isAdminPath) {
    if (!internalKey || !isAdmin) {
      return NextResponse.json({ error: isAdmin ? "Oturum gerekli" : "Admin yetkisi gerekli" }, { status: isAdmin ? 401 : 403 });
    }
  } else {
    if (!tenantId || !internalKey) {
      return NextResponse.json({ error: "Oturum gerekli" }, { status: 401 });
    }
  }

  const search = request.nextUrl.search;
  const url = `${BACKEND_URL}/api/${path}${search}`;

  const headers: Record<string, string> = {
    "x-internal-key": internalKey,
  };
  if (isAdminPath) {
    headers["x-is-admin"] = "true";
  } else if (tenantId) {
    headers["x-tenant-id"] = tenantId;
  }

  let body: string | undefined;
  const contentType = request.headers.get("content-type");
  if (method !== "GET" && contentType?.includes("application/json")) {
    try {
      const raw = await request.json();
      if (typeof raw === "object" && raw !== null && "tenantId" in raw) {
        const { tenantId: _, ...rest } = raw;
        body = JSON.stringify(rest);
      } else {
        body = JSON.stringify(raw);
      }
    } catch {
      body = undefined;
    }
  }
  if (body) headers["Content-Type"] = "application/json";

  const res = await fetch(url, {
    method,
    headers,
    body,
  });

  const data = await res.json().catch(() => ({}));
  return NextResponse.json(data, { status: res.status });
}
