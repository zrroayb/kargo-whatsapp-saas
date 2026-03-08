import { getConnectionByWhatsAppPhone, checkAndIncrementUsage, sendWhatsAppText } from "./whatsappService.js";
import { processUserMessage } from "./messageProcessor.js";

export interface WhatsAppWebhookPayload {
  phone: string;
  messageId: string;
  type: string;
  text: string;
  timestamp: string;
  businessPhoneId: string;
}

/** Şirketin kendi numarasına gelen mesaj: connection ile tenant + token bulunur; yanıt o şirketin token'ı ile gider. */
export async function handleWhatsAppWebhook(payload: WhatsAppWebhookPayload) {
  const { phone, text, businessPhoneId } = payload;

  const connection = await getConnectionByWhatsAppPhone(businessPhoneId);
  if (!connection) {
    console.warn(`No connection for WhatsApp phone_number_id: ${businessPhoneId}`);
    return;
  }

  const tenant = connection.tenant;
  const config = connection.config as { phoneNumberId?: string; accessToken?: string };
  const tenantToken = config?.accessToken;

  const canProceed = await checkAndIncrementUsage(tenant.id, "whatsapp_message_sent");
  if (!canProceed) {
    await sendWhatsAppText(
      businessPhoneId,
      phone,
      "Üzgünüz, bu ayki mesaj limitiniz dolmuştur. Lütfen planınızı yükseltin veya ek paket alın.",
      tenantToken
    );
    return;
  }

  if (payload.type !== "text" || !text?.trim()) {
    return;
  }

  const userMessage = text.trim().toLowerCase();
  const response = await processUserMessage(tenant.id, phone, userMessage);

  if (response) {
    await sendWhatsAppText(businessPhoneId, phone, response, tenantToken);
  }
}
