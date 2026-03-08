import { Router, Request, Response } from "express";
import { handleWhatsAppWebhook } from "../services/whatsappHandler.js";

export const whatsappRouter = Router();

// Meta webhook doğrulama (GET)
whatsappRouter.get("/", (req: Request, res: Response) => {
  const mode = req.query["hub.mode"];
  const token = req.query["hub.verify_token"];
  const challenge = req.query["hub.challenge"];

  const verifyToken = process.env.WHATSAPP_VERIFY_TOKEN;

  if (mode === "subscribe" && token === verifyToken) {
    console.log("WhatsApp webhook verified");
    res.status(200).send(challenge);
  } else {
    res.status(403).send("Forbidden");
  }
});

// Mesaj webhook (POST)
whatsappRouter.post("/", async (req: Request, res: Response) => {
  res.status(200).send("OK"); // Meta'ya hemen 200 dön

  try {
    const body = req.body;
    if (body.object !== "whatsapp_business_account") return;

    for (const entry of body.entry || []) {
      for (const change of entry.changes || []) {
        if (change.field === "messages") {
          const value = change.value;
          if (!value?.messages) continue;

          for (const message of value.messages) {
            await handleWhatsAppWebhook({
              phone: message.from,
              messageId: message.id,
              type: message.type,
              text: message.text?.body || "",
              timestamp: message.timestamp,
              businessPhoneId: value.metadata?.phone_number_id,
            });
          }
        }
      }
    }
  } catch (err) {
    console.error("WhatsApp webhook error:", err);
  }
});
