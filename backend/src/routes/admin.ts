import { Router, Request, Response } from "express";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();
export const adminRouter = Router();

const INTERNAL_KEY_HEADER = "x-internal-key";
const ADMIN_HEADER = "x-is-admin";

function requireAdmin(req: Request, res: Response, next: () => void) {
  const key = (req.headers[INTERNAL_KEY_HEADER] as string)?.trim();
  const expectedKey = process.env.INTERNAL_API_KEY?.trim();
  if (!expectedKey || key !== expectedKey) {
    res.status(401).json({ error: "Yetkisiz" });
    return;
  }
  if (req.headers[ADMIN_HEADER] !== "true") {
    res.status(403).json({ error: "Admin yetkisi gerekli" });
    return;
  }
  next();
}

adminRouter.use(requireAdmin);

adminRouter.get("/tenants", async (_req: Request, res: Response) => {
  const tenants = await prisma.tenant.findMany({
    orderBy: { createdAt: "desc" },
    select: {
      id: true,
      name: true,
      email: true,
      plan: true,
      customLimitOverride: true,
      createdAt: true,
      _count: { select: { users: true, connections: true } },
    },
  });
  res.json(tenants);
});

adminRouter.patch("/tenants/:id", async (req: Request, res: Response) => {
  const { id } = req.params;
  const { plan, customLimitOverride } = req.body as { plan?: string; customLimitOverride?: number | null | string };
  const data: { plan?: string; customLimitOverride?: number | null } = {};
  if (plan !== undefined && ["starter", "pro", "business"].includes(plan)) data.plan = plan;
  if (customLimitOverride !== undefined) {
    const v = customLimitOverride;
    data.customLimitOverride = (v === null || v === "") ? null : Number(v);
  }
  if (Object.keys(data).length === 0) return res.status(400).json({ error: "Güncellenecek alan yok" });
  const tenant = await prisma.tenant.update({
    where: { id },
    data,
  }).catch(() => null);
  if (!tenant) return res.status(404).json({ error: "Kiracı bulunamadı" });
  res.json({ id: tenant.id, plan: tenant.plan, customLimitOverride: tenant.customLimitOverride });
});
