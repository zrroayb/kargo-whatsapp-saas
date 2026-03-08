# Kargo WhatsApp SaaS — Canlıya Alma Planı

Tamamen canlıya almak için yapılacaklar, öncelik sırasına göre aşağıda. Her blok bittikten sonra değerlendirip bir sonrakine geçebilirsin.

**Test ve hızlı görüntüleme:** Aynı mimariyle test ortamına almak ve sonradan sıkıntı yaratmayacak adımlar için → **`ROADMAP_TEST_VE_CANLI.md`** (fazlar, yapılacaklar / yapılmayacaklar, PM sırası).

---

## 1. Kimlik & Erişim (Auth)

**Durum:** Şu an tüm dashboard `demo-tenant-1` ile çalışıyor; gerçek kullanıcı/tenant yok.

**Yapılacaklar:**
- [ ] **Kayıt / giriş:** Kullanıcı e-posta + şifre veya “Magic link” ile giriş.
- [ ] **Tenant eşlemesi:** Giriş yapan kullanıcıya ait tek bir Tenant (veya “organization”) olacak. Yeni kayıtta otomatik Tenant + TenantSettings oluştur.
- [ ] **Session:** Giriş sonrası oturum (cookie / JWT). Dashboard’daki her istekte `tenantId` session’dan alınsın; sabit `DEMO_TENANT` kaldırılsın.
- [ ] **Backend koruma:** API route’larında `tenantId` header veya cookie ile gelsin; yetkisiz tenant’a veri dönülmesin.

**Seçenekler:** NextAuth.js (dashboard’da), Clerk, Supabase Auth veya kendi JWT akışın. NextAuth + Credentials/Email en az bağımlılıkla uyumlu.

**Çıktı:** Gerçek kullanıcı kayıt olup giriş yapabiliyor; sadece kendi verisi görünüyor.

**Canlıya alırken hatırlat:** Dashboard’daki `NEXTAUTH_SECRET` değerini **mutlaka** güçlü ve rastgele bir değerle değiştir (geliştirme ortamındaki değer canlıda kullanılmamalı). Örnek: `openssl rand -base64 32` ile üret, canlı ortam env’ine yaz. Ayrıca `NEXTAUTH_URL` canlı domain’e ayarlanmalı (örn. `https://app.senin-domain.com`).

---

## 2. Veritabanı & Ortam

**Durum:** Prisma şeması hazır; canlıda tek bir PostgreSQL gerekir.

**Yapılacaklar:**
- [ ] **Yönetilen PostgreSQL:** Neon, Supabase, Railway veya Render’da DB oluştur. `DATABASE_URL` connection string’i al.
- [ ] **Migration:** `prisma migrate deploy` (veya ilk canlıda `db push`) ile şemayı canlı DB’ye uygula.
- [ ] **Seed (opsiyonel):** Sadece test verisi gerekiyorsa seed’i sadece staging’de çalıştır; canlıda çalıştırma.
- [ ] **Yedekleme:** Sağlayıcının otomatik yedeklemesini aç (çoğu varsayılan veriyor).

**Çıktı:** Canlı ortamda tek bir PostgreSQL; backend bu URL ile bağlanıyor.

---

## 3. Ödeme (Stripe)

**Durum:** Fatura sayfası statik; plan ve ek paket butonları gerçek ödeme yapmıyor.

**Yapılacaklar:**
- [ ] **Stripe hesabı:** Stripe.com’da hesap; Türkiye için Stripe’ın sunduğu ödeme yöntemleri (kart, vb.).
- [ ] **Ürünler / fiyatlar:** Starter (499 ₺/ay), Pro (1499 ₺/ay), Business (özel/iletişim). Ek paketler: 250/500/1000 mesaj tek seferlik.
- [ ] **Checkout:** “Plan yükselt” / “Ek paket al” → Stripe Checkout Session oluştur; müşteri ödemeyi tamamlayınca success URL’e yönlendir.
- [ ] **Webhook:** `stripe.com/webhooks` → backend’e POST. Event: `checkout.session.completed`, `customer.subscription.updated`, `invoice.paid` vb. Webhook’ta:
  - Abonelik başladı/güncellendi → Tenant planını güncelle (starter/pro/business).
  - Tek seferlik ödeme (ek paket) → `UsageAddon` kaydı ekle (tenantId, periodMonth, addonMessages, stripePaymentId).
- [ ] **Dashboard:** Fatura geçmişi için Stripe’dan faturaları listeleyebilirsin (opsiyonel; ilk aşamada “Fatura geçmişi” boş da kalabilir).

**Backend:** `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET`, `STRIPE_PRICE_ID_*` (veya product/price ID’ler) env’e ekle.

**Çıktı:** Kullanıcı plan satın alabiliyor, ek paket alabiliyor; limitler gerçek ödemeye göre güncelleniyor.

---

## 4. WhatsApp (Meta Business API) — Her şirket kendi numarası + kendi token’ı

**Durum:** Webhook ve handler yazılı. Backend artık **tenant başına token** kullanıyor (Connection.config.accessToken). Detay: `docs/WHATSAPP_COKLU_MUSTERI.md`.

**Model:** Sen tek Meta uygulaması + tek webhook URL. Her **şirket (tenant)** kendi WhatsApp Business numarasına sahip ve kendi **access token**’ını alıp dashboard’da sana bağlıyor. Gelen mesajda `phone_number_id` ile şirketi buluyorsun; yanıtı o şirketin token’ı ile atıyorsun.

**Yapılacaklar:**
- [ ] **Meta for Developers:** developers.facebook.com’da **tek** uygulama oluştur; “WhatsApp” (Cloud API) ekle.
- [ ] **Webhook:** URL `https://api.senin-domain.com/webhook/whatsapp`. GET ile `hub.verify_token` doğrulama; POST ile tüm bağlı numaraların mesajları gelir; `metadata.phone_number_id` ile tenant eşlemesi (Connection.config.phoneNumberId).
- [ ] **Connection per tenant:** Her şirket için `type: whatsapp` Connection kaydında `config`: `phoneNumberId`, `accessToken` (şifreli sakla). `metadata`: isteğe bağlı `displayName`, `phoneNumber`.
- [ ] **Dashboard “WhatsApp Bağla”:**  
  - **MVP:** Manuel: Şirket Phone Number ID + Access Token girer; backend Connection oluşturur/günceller.  
  - **İleride:** Meta Embedded Signup ile “Meta ile Bağla” → token + phone_number_id otomatik alınır.
- [ ] **Güvenlik:** Token’ı DB’de şifreli sakla; API yanıtında ve log’da gösterme. Mesaj gönderirken sadece ilgili tenant’ın token’ını kullan (zaten `whatsappService.sendWhatsAppText(..., tenantToken)`).

**Çıktı:** Her şirket kendi numarasıyla çalışır; kendi token’ını kendisi alıp bağlar; webhook tek URL’de N şirketi doğru token ile yanıtlar.

**“Sadece bize ödeme, token dahil”:** Şirket token’ı ayrı satın almaz. Sitenizde “WhatsApp Bağla” (tercihen Meta Embedded Signup) ile bağlar; token Meta’dan gelir, sizde saklanır. Ödeme sadece size (abonelik). Detay: `docs/ODEME_VE_WHATSAPP_TOKEN.md`.

---

## 5. Altyapı & Deploy

**Durum:** Sadece local; canlıda çalışacak sunucu yok.

**Yapılacaklar:**
- [ ] **Backend deploy:** Railway, Render, Fly.io veya bir VPS (DigitalOcean, Hetzner). Node.js; `npm run build` + `npm start` veya `tsx src/index.ts`. Port’u env’den al (örn. `PORT=3001`).
- [ ] **Dashboard deploy:** Vercel (Next.js için ideal) veya aynı sağlayıcıda static/Node. Build: `next build`. Ortam değişkeni: `NEXT_PUBLIC_API_URL=https://api.senin-domain.com` (veya proxy kullanıyorsan gerek olmayabilir).
- [ ] **Domain & SSL:** Örn. `app.senin-domain.com` → dashboard, `api.senin-domain.com` → backend. HTTPS zorunlu (Vercel/Railway vb. otomatik verir).
- [ ] **CORS:** Backend’de `DASHBOARD_URL` veya `ALLOWED_ORIGINS` ile sadece kendi frontend origin’ine izin ver.
- [ ] **Secrets:** Tüm API key’ler ve DB URL’i platformun “Environment Variables” kısmında; repo’da olmasın.

**Çıktı:** Backend ve dashboard canlıda, HTTPS ile erişilebilir.

---

## 6. Dashboard’ı Canlı API’ye Bağlama

**Durum:** Dashboard’da mock API route’lar var; canlıda gerçek backend kullanılacak.

**Yapılacaklar:**
- [ ] **Rewrite / proxy:** `next.config.js`’te canlıda `/api/*` istekleri `https://api.senin-domain.com/api/*`’e yönlendirilsin (veya `NEXT_PUBLIC_API_URL` ile fetch doğrudan backend’e).
- [ ] **Auth ile istek:** Giriş yapmış kullanıcı için her API isteğinde session/cookie veya Authorization header ile backend’e `tenantId` iletilsin; backend session’dan veya token’dan tenant’ı doğrulasın.
- [ ] **Mock route’lar:** Canlı build’de mock API route’lar kullanılmasın (sadece gerçek backend’e istek gitsin). Gerekirse env ile “use mock” kapatılır veya canlıda mock route’lar hiç deploy edilmez.

**Çıktı:** Canlı dashboard, canlı backend’e bağlı; veriler gerçek DB’den.

---

## 7. Güvenlik & Sınırlar

- [ ] **Rate limiting:** Backend’de (örn. express-rate-limit) API’yi kötüye kullanıma karşı sınırla.
- [ ] **Input doğrulama:** Tüm body/query’leri validate et (zaten Zod kullanıyorsan genişlet).
- [ ] **Tenant izolasyonu:** Hiçbir route başka tenant’ın verisini döndürmesin; `tenantId` her zaman oturumdan/alınan token’dan gelsin.

---

## 8. Yasal & İş (Kısa)

- [ ] **Gizlilik metni (KVKK):** Kişisel verileri nasıl topladığını, sakladığını ve kullandığını anlatan sayfa + checkbox (kayıt sırasında).
- [ ] **Kullanım koşulları:** Hizmeti nasıl kullandığını, sorumluluk sınırlarını anlatan sayfa.
- [ ] **İletişim:** “Bize ulaşın” e-posta veya form; yasal sayfalarda geçsin.

---

## 9. İzleme & Destek (İsteğe Bağlı ama Önerilen)

- [ ] **Hata takibi:** Sentry (veya benzeri) backend + frontend’e ekle; canlı hatalar loglansın.
- [ ] **Health check:** `/health` zaten var; uptime robot veya sağlayıcı ile izle.
- [ ] **Loglar:** Önemli aksiyonlar (ödeme, webhook, limit aşımı) loglansın; production’da log seviyesi “error” + “warn” ağırlıklı olsun.

---

## Önerilen Sıra (Değerlendirme İçin)

| Sıra | Blok              | Neden bu sıra                          |
|------|-------------------|----------------------------------------|
| 1    | Auth              | Canlıda “kullanıcı” ve “tenant” olmadan diğerleri anlamsız. |
| 2    | Veritabanı & env  | Auth ve backend’in canlıda çalışması için. |
| 3    | Deploy (backend + dashboard) | Canlı URL’ler; Stripe webhook ve Meta webhook için gerekli. |
| 4    | Dashboard canlı API | Mock’u kapatıp gerçek veri. |
| 5    | Stripe            | Ödeme almak için.                      |
| 6    | WhatsApp (Meta)   | Gerçek mesajların gelmesi için.       |
| 7    | Güvenlik / yasal / izleme | İhtiyaca göre paralel veya sonra.   |

İstersen “önce sadece kayıt/giriş + deploy, ödeme ve WhatsApp sonra” gibi daha dar bir MVP da çıkarabiliriz; bu plan tam canlıya alma için.

---

*Bu dosyayı proje kökünde tutup, her blok bittiğinde checkbox’ları işaretleyebilirsin. Değerlendirirken “Auth’u Clerk ile mi yapalım?” gibi kararları da bu plana not alabilirsin.*
