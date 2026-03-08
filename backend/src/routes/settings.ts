import { Router, Request, Response } from "express";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();
export const settingsRouter = Router();

settingsRouter.get("/", async (req: Request, res: Response) => {
  const tenantId = req.tenantId;
  if (!tenantId) return res.status(401).json({ error: "Yetkisiz" });

  const settings = await prisma.tenantSettings.findUnique({
    where: { tenantId },
  });
  res.json(settings || { companyName: null, logoUrl: null, tagline: null, returnPolicy: null, welcomeMessage: null, faq: [] });
});

settingsRouter.put("/", async (req: Request, res: Response) => {
  const tenantId = req.tenantId;
  const { companyName, logoUrl, tagline, returnPolicy, welcomeMessage, faq } = req.body;
  if (!tenantId) return res.status(401).json({ error: "Yetkisiz" });

  const settings = await prisma.tenantSettings.upsert({
    where: { tenantId },
    create: { tenantId, companyName, logoUrl, tagline, returnPolicy, welcomeMessage, faq: faq || [] },
    update: { companyName, logoUrl, tagline, returnPolicy, welcomeMessage, faq },
  });
  res.json(settings);
});
