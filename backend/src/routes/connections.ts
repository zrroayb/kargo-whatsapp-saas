import { Router, Request, Response } from "express";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();
export const connectionsRouter = Router();

connectionsRouter.get("/", async (req: Request, res: Response) => {
  const tenantId = req.tenantId;
  if (!tenantId) return res.status(401).json({ error: "Yetkisiz" });

  const connections = await prisma.connection.findMany({
    where: { tenantId },
  });

  const safe = connections.map((c) => toSafeConnection(c));
  res.json(safe);
});

function toSafeConnection(c: { id: string; type: string; status: string; metadata: unknown; expiresAt: Date | null }) {
  return { id: c.id, type: c.type, status: c.status, metadata: c.metadata, expiresAt: c.expiresAt };
}

connectionsRouter.post("/", async (req: Request, res: Response) => {
  const tenantId = req.tenantId;
  const { type, config, metadata } = req.body;
  if (!tenantId || !type) return res.status(400).json({ error: "type required" });

  const conn = await prisma.connection.upsert({
    where: { tenantId_type: { tenantId, type } },
    create: { tenantId, type, config: config || {}, metadata: metadata || {}, status: "connected" },
    update: { config: config || {}, metadata: metadata || {}, status: "connected" },
  });
  res.json(toSafeConnection(conn));
});

connectionsRouter.delete("/:id", async (req: Request, res: Response) => {
  const tenantId = req.tenantId;
  if (!tenantId) return res.status(401).json({ error: "Yetkisiz" });
  const conn = await prisma.connection.findFirst({ where: { id: req.params.id, tenantId } });
  if (!conn) return res.status(404).json({ error: "Bağlantı bulunamadı" });
  await prisma.connection.delete({ where: { id: req.params.id } });
  res.json({ ok: true });
});
