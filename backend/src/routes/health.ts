import { Router } from "express";

export const healthRouter = Router();

healthRouter.get("/", (_, res) => {
  res.json({ status: "ok", timestamp: new Date().toISOString() });
});

healthRouter.get("/env", (_, res) => {
  if (process.env.NODE_ENV === "production") return res.status(404).end();
  res.json({
    internalKeySet: !!process.env.INTERNAL_API_KEY?.trim(),
    hint: "backend/.env içinde INTERNAL_API_KEY olmalı. dashboard/.env ile aynı değer.",
  });
});
