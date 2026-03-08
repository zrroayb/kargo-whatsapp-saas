import { Router, Request, Response } from "express";
import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";
import { z } from "zod";

const prisma = new PrismaClient();
export const authRouter = Router();

const signupSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6),
  name: z.string().min(1),
});

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string(),
});

authRouter.post("/signup", async (req: Request, res: Response) => {
  try {
    const body = signupSchema.parse(req.body);
    const existing = await prisma.user.findUnique({ where: { email: body.email } });
    if (existing) {
      return res.status(400).json({ error: "Bu e-posta zaten kayıtlı" });
    }
    const passwordHash = await bcrypt.hash(body.password, 10);
    const tenant = await prisma.tenant.create({
      data: { name: body.name, email: body.email, plan: "starter" },
    });
    await prisma.user.create({
      data: {
        email: body.email,
        passwordHash,
        tenantId: tenant.id,
      },
    });
    await prisma.tenantSettings.create({
      data: { tenantId: tenant.id },
    });
    const user = await prisma.user.findUnique({
      where: { email: body.email },
      select: { id: true, email: true, tenantId: true },
    });
    res.status(201).json({ user });
  } catch (e) {
    if (e instanceof z.ZodError) {
      return res.status(400).json({ error: "Geçersiz veri", details: e.flatten() });
    }
    throw e;
  }
});

authRouter.post("/login", async (req: Request, res: Response) => {
  try {
    const raw = req.body as { email?: string; password?: string };
    const body = loginSchema.parse({
      email: typeof raw.email === "string" ? raw.email.trim().toLowerCase() : raw.email,
      password: raw.password,
    });
    const user = await prisma.user.findUnique({
      where: { email: body.email },
      select: { id: true, email: true, tenantId: true, passwordHash: true, role: true },
    });
    if (!user) {
      return res.status(401).json({ error: "E-posta veya şifre hatalı" });
    }
    const ok = await bcrypt.compare(body.password, user.passwordHash);
    if (!ok) {
      return res.status(401).json({ error: "E-posta veya şifre hatalı" });
    }
    res.json({
      user: { id: user.id, email: user.email, tenantId: user.tenantId, role: user.role },
    });
  } catch (e) {
    if (e instanceof z.ZodError) {
      return res.status(400).json({ error: "Geçersiz veri" });
    }
    throw e;
  }
});
