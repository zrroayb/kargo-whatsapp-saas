import { Router, Request, Response } from "express";
import Stripe from "stripe";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();
export const billingRouter = Router();

const stripeSecret = process.env.STRIPE_SECRET_KEY;
const stripe = stripeSecret ? new Stripe(stripeSecret, { apiVersion: "2024-11-20.acacia" }) : null;

const PLAN_PRICES: Record<string, number> = {
  starter: 49900, // kuruş
  pro: 149900,
  business: 0,
};

billingRouter.post("/checkout-session", async (req: Request, res: Response) => {
  const tenantId = req.tenantId;
  if (!tenantId || !stripe) {
    if (!stripe) return res.status(503).json({ error: "Ödeme şu an kullanılamıyor" });
    return res.status(401).json({ error: "Yetkisiz" });
  }

  const { type, plan, addonMessages } = req.body as {
    type?: "plan" | "addon";
    plan?: string;
    addonMessages?: number;
  };
  const baseUrl = process.env.DASHBOARD_URL || "http://localhost:3000";

  try {
    if (type === "plan" && plan === "pro") {
      const session = await stripe.checkout.sessions.create({
        mode: "subscription",
        payment_method_types: ["card"],
        line_items: [
          {
            price_data: {
              currency: "try",
              product_data: { name: "Plan: Pro" },
              unit_amount: PLAN_PRICES.pro,
              recurring: { interval: "month" },
            },
            quantity: 1,
          },
        ],
        success_url: `${baseUrl}/dashboard/billing?success=plan`,
        cancel_url: `${baseUrl}/dashboard/billing?cancel=1`,
        metadata: { tenantId, type: "plan", plan: "pro" },
      });
      return res.json({ url: session.url });
    }

    if (type === "addon" && addonMessages && [250, 500, 1000].includes(addonMessages)) {
      const addonPrices: Record<number, number> = { 250: 9900, 500: 17900, 1000: 29900 };
      const session = await stripe.checkout.sessions.create({
        mode: "payment",
        payment_method_types: ["card"],
        line_items: [
          {
            price_data: {
              currency: "try",
              product_data: { name: `Ek paket: +${addonMessages} mesaj` },
              unit_amount: addonPrices[addonMessages] ?? 9900,
            },
            quantity: 1,
          },
        ],
        success_url: `${baseUrl}/dashboard/billing?success=addon`,
        cancel_url: `${baseUrl}/dashboard/billing?cancel=1`,
        metadata: { tenantId, type: "addon", addonMessages: String(addonMessages) },
      });
      return res.json({ url: session.url });
    }

    return res.status(400).json({ error: "Geçersiz istek" });
  } catch (e) {
    console.error("Stripe checkout error:", e);
    return res.status(500).json({ error: "Checkout oluşturulamadı" });
  }
});
