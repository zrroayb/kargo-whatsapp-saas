import { Router, Request, Response } from "express";
import Stripe from "stripe";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();
const stripeSecret = process.env.STRIPE_SECRET_KEY;
const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;
const stripe = stripeSecret ? new Stripe(stripeSecret, { apiVersion: "2024-11-20.acacia" }) : null;

export const stripeWebhookRouter = Router();

stripeWebhookRouter.post("/", async (req: Request, res: Response) => {
  if (!stripe || !webhookSecret) {
    return res.status(503).send("Webhook yapılandırılmamış");
  }
  const sig = req.headers["stripe-signature"] as string | undefined;
  if (!sig) return res.status(400).send("Signature yok");

  let event: Stripe.Event;
  try {
    event = stripe.webhooks.constructEvent(req.body, sig, webhookSecret);
  } catch (err) {
    console.warn("Stripe webhook signature hatası:", (err as Error).message);
    return res.status(400).send("Geçersiz imza");
  }

  if (event.type !== "checkout.session.completed") {
    return res.status(200).send("OK");
  }

  const session = event.data.object as Stripe.Checkout.Session;
  const { tenantId, type, plan, addonMessages } = session.metadata || {};

  if (!tenantId) {
    console.warn("Webhook: tenantId yok");
    return res.status(200).send("OK");
  }

  try {
    if (type === "plan" && plan) {
      await prisma.tenant.update({
        where: { id: tenantId },
        data: { plan: String(plan) },
      });
      console.log("Plan güncellendi:", tenantId, plan);
    } else if (type === "addon" && addonMessages) {
      const now = new Date();
      const periodMonth = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
      await prisma.usageAddon.create({
        data: {
          tenantId,
          periodMonth,
          addonMessages: parseInt(addonMessages, 10),
          amountPaid: 0,
          stripePaymentId: session.id,
        },
      });
      console.log("Ek paket eklendi:", tenantId, addonMessages);
    }
  } catch (e) {
    console.error("Webhook işleme hatası:", e);
  }
  res.status(200).send("OK");
});
