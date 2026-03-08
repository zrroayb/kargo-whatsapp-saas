import { Router, Request, Response } from "express";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();
export const usageRouter = Router();

function getPlanLimit(plan: string): number {
  switch (plan) {
    case "starter": return 500;
    case "pro": return 2000;
    case "business": return 999999;
    default: return 500;
  }
}

usageRouter.get("/", async (req: Request, res: Response) => {
  const tenantId = req.tenantId;
  if (!tenantId) return res.status(401).json({ error: "Yetkisiz" });

  const tenant = await prisma.tenant.findUnique({ where: { id: tenantId } });
  if (!tenant) return res.status(404).json({ error: "Tenant not found" });

  const now = new Date();
  const periodStart = new Date(now.getFullYear(), now.getMonth(), 1);
  const periodMonth = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;

  const [messageCount, addons] = await Promise.all([
    prisma.usageLog.count({
      where: {
        tenantId,
        eventType: "whatsapp_message_sent",
        createdAt: { gte: periodStart },
      },
    }),
    prisma.usageAddon.findMany({
      where: { tenantId, periodMonth },
    }),
  ]);

  const addonTotal = addons.reduce((s, a) => s + a.addonMessages, 0);
  const limit =
    tenant.customLimitOverride != null
      ? tenant.customLimitOverride
      : (() => {
          const base = getPlanLimit(tenant.plan);
          return base === 999999 ? 999999 : base + addonTotal;
        })();

  res.json({
    messageCount,
    limit: limit === 999999 ? null : limit,
    addonTotal,
    plan: tenant.plan,
    periodStart,
  });
});

usageRouter.get("/logs", async (req: Request, res: Response) => {
  const tenantId = req.tenantId;
  const limit = Math.min(parseInt(req.query.limit as string) || 20, 100);
  if (!tenantId) return res.status(401).json({ error: "Yetkisiz" });

  const logs = await prisma.usageLog.findMany({
    where: { tenantId },
    orderBy: { createdAt: "desc" },
    take: limit,
  });
  res.json(logs);
});
