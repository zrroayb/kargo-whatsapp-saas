# Faz 2: Ödeme (Admin) ve WhatsApp Kurulumu

**Ödeme:** Stripe Türkiye’de kullanılmadığı için ödeme yok; limit ve plan **admin** tarafından atanıyor. Kullanıcı yöneticiye yazar, admin panelden plan/limit günceller.

---

## Admin ile limit / plan atama

- **Yönetim** menüsü sadece `role: admin` kullanıcılara görünür.
- Admin: **Yönetim** → Kiracı listesi → Plan (starter/pro/business) ve **Özel limit** (sayı) ile kaydet.
- **Özel limit** doluysa aylık limit o değer olur; boşsa plan varsayılanı + ek paket kullanılır.
- Demo admin: `demo@example.com` / `demo123` (seed’de `role: admin` atanıyor).

---

## Stripe (opsiyonel – yurtdışı için)

1. **Stripe hesabı:** [dashboard.stripe.com](https://dashboard.stripe.com) → Developers → API keys. **Test modunda** Secret key (`sk_test_...`) ve Publishable key (`pk_test_...`) kopyala.

2. **backend/.env:**
   ```
   STRIPE_SECRET_KEY="sk_test_..."
   STRIPE_WEBHOOK_SECRET="whsec_..."   # Adım 4’te alacaksın
   ```

3. **Webhook (yerel test):** Stripe’ın backend’e istek atması için URL erişilebilir olmalı.
   - Yerelde: `ngrok http 3001` çalıştır, çıkan URL (örn. `https://abc123.ngrok.io`) ile:
   - Stripe Dashboard → Developers → Webhooks → Add endpoint.
   - Endpoint URL: `https://abc123.ngrok.io/webhook/stripe`
   - Dinlenecek event: `checkout.session.completed`
   - Endpoint ekledikten sonra "Signing secret" (whsec_...) kopyala → `STRIPE_WEBHOOK_SECRET` olarak backend/.env’e yaz.

4. **Test kartı:** Checkout’ta [Stripe test kartları](https://docs.stripe.com/testing#cards) kullan (örn. `4242 4242 4242 4242`).

---

## WhatsApp (Manuel bağlama)

1. **Meta for Developers:** [developers.facebook.com](https://developers.facebook.com) → Uygulama oluştur → WhatsApp → API kurulumu. Test numarası ve geçici **Access Token** al.

2. **Dashboard:** Giriş yap → Bağlamalar → WhatsApp Business → Bağla. **Phone Number ID** ve **Access Token** gir → Kaydet.

3. **Webhook (mesaj almak için):** Meta’nın backend’e POST atması için URL erişilebilir olmalı.
   - Yerelde: ngrok URL (örn. `https://abc123.ngrok.io`).
   - Meta App → WhatsApp → Configuration → Webhook:
     - Callback URL: `https://abc123.ngrok.io/webhook/whatsapp`
     - Verify Token: backend/.env’deki `WHATSAPP_VERIFY_TOKEN` ile aynı (örn. `your_webhook_verify_token`).
   - Subscribe: `messages` işaretle.

Bundan sonra test numarasına gelen mesajlar backend’e düşer; mevcut whatsappHandler yanıtı işler.
