import { Router, Request, Response } from "express";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();
export const tenantsRouter = Router();

tenantsRouter.get("/:id", async (req: Request, res: Response) => {
  const { id } = req.params;
  if (req.tenantId !== id) return res.status(403).json({ error: "Bu kiracıya erişim yok" });
  const tenant = await prisma.tenant.findUnique({
    where: { id },
    include: {
      connections: true,
      settings: true,
    },
  });
  if (!tenant) return res.status(404).json({ error: "Tenant not found" });
  res.json(tenant);
});
