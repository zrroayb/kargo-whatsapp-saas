import { Request, Response, NextFunction } from "express";

declare global {
  namespace Express {
    interface Request {
      tenantId?: string;
    }
  }
}

const INTERNAL_KEY_HEADER = "x-internal-key";
const TENANT_ID_HEADER = "x-tenant-id";

/**
 * Dashboard'dan gelen isteklerde X-Internal-Key ve X-Tenant-Id header'larını doğrular.
 * tenantId sadece bu güvenli kanaldan alınır; body/query'den asla kullanılmaz.
 */
export function tenantAuthMiddleware(req: Request, res: Response, next: NextFunction): void {
  const rawKey = req.headers[INTERNAL_KEY_HEADER] as string | undefined;
  const rawTenantId = req.headers[TENANT_ID_HEADER] as string | undefined;
  const key = rawKey?.trim();
  const tenantId = rawTenantId?.trim();
  const expectedKey = process.env.INTERNAL_API_KEY?.trim();

  const hasExpected = !!expectedKey;
  const hasKey = !!key;
  const hasTenant = !!tenantId;
  const keysMatch = hasExpected && hasKey && key === expectedKey;

  if (!expectedKey || !key || !keysMatch || !tenantId) {
    if (process.env.NODE_ENV !== "production") {
      console.warn("[tenantAuth] Reddedildi:", {
        expectedKeyVar: hasExpected ? "var" : "YOK",
        keyGeldi: hasKey ? "var" : "YOK",
        tenantGeldi: hasTenant ? "var" : "YOK",
        eslesme: keysMatch,
        ...(hasKey && hasExpected && !keysMatch && { backendKeyUzunluk: expectedKey.length, gelenKeyUzunluk: key.length }),
      });
    }
    res.status(401).json({ error: "Yetkisiz istek" });
    return;
  }
  req.tenantId = tenantId;
  next();
}
