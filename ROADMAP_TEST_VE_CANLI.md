# Roadmap: Test & Hızlı Görüntüleme → Tam Canlıya Alma

**Product Manager perspektifi.** Bu roadmap’in amacı: Uygulamayı **hızlıca test edip görüntüleyebilir** hale getirmek; yapılan **hiçbir adım** tam canlıya geçişten kopuk olmasın veya ileride sıkıntı yaratmasın. Her aşama, bir sonraki (ve nihai canlı) ile aynı mimari ve kod yollarını kullanır.

**Referans:** Tam canlıya alma maddeleri `CANLIYA_ALMA_PLANI.md` içinde.

**İşaretleme:** Bir madde veya faz tamam olduğunda “X tamam” veya “Faz Y bitti” diye yaz; bu dosyada ilgili maddeler senin yerine işaretlenecek (`[ ]` → `[x]`).

---

## İlkeler (Değişmeyecek)

1. **Tek kod yolu.** Test için “ayrı bir yol” (demo modu, auth bypass, sahte API) açma; canlıda kullanacağın akış testte de çalışsın.
2. **Auth ilk giren blok.** Tenant ve kullanıcı kavramı test ortamında da gerçek olsun; `DEMO_TENANT` sabiti kalkacak, yerine session’dan gelen `tenantId` gelecek.
3. **Mock sadece geliştirme.** Dashboard’daki mock API’ler sadece “backend yokken UI bakmak” içindir; “test ortamı” = gerçek backend + gerçek DB. Canlıda mock zaten kapalı.
4. **Aynı veri modeli.** Testte kullandığın Prisma şeması, migration’lar ve env yapısı canlıda da aynı olsun; testte “geçici” tablo veya alan açma.

---

## Faz 1: “Görüntüleyebilir ve Tek Akış Test Edebilir” Ortamı

**Hedef:** Uygulamayı tek ortamda (yerel veya tek staging URL) çalıştırıp: kayıt/giriş → dashboard → kendi verini görme akışını test etmek. WhatsApp ve ödeme henüz gerçek olmayabilir; ama **auth + tenant + gerçek API** o anda canlıya alacağın yapıyla aynı olsun.

Tamamladıkça `[ ]` → `[x]` yap.

- [x] **1.1 Auth (kayıt + giriş + session)** — Canlıda da aynı auth. NextAuth (veya seçtiğin provider) şimdi entegre.
- [x] **1.2 Tenant ↔ Kullanıcı eşlemesi** — Kayıtta tek kullanıcı = tek tenant. Session’da `userId` + `tenantId`. Backend `tenantId`’yi sadece session/token’dan alsın.
- [x] **1.3 DEMO_TENANT kaldırma** — Sabit `demo-tenant-1` kalkacak; `tenantId` her yerde oturumdan. Test: test@example.com ile kayıt.
- [x] **1.4 Tek PostgreSQL (yerel veya yönetilen)** — Yerel Docker/Postgres veya Neon/Supabase. Migration: `prisma migrate deploy` veya `db push`.
- [x] **1.5 Dashboard → Gerçek backend** — Mock kapatılsın: env ile gerçek API’ye yönlendirme; istekler auth header/cookie ile.
- [x] **1.6 Backend API’de tenant doğrulama** — `tenantId` sadece session/token’dan; body/query’den alma. Tenant izolasyonu.

**Çıktı:** Bir kullanıcı kayıt olup giriş yapabiliyor; dashboard’da sadece kendi tenant’ının usage, connections, settings verisini görüyor. Veriler gerçek DB’den.

### Faz 1 — Önce şunu yapalım (adım adım)

Sırayla ilerle; her adım bittikçe “X. adım tamam” de, ilgili madde işaretlensin.

1. **PostgreSQL + migration** — Yerel veya Neon/Supabase’te DB aç. `backend/.env` içinde `DATABASE_URL` doldur. Proje kökünde `npm run db:push` (veya `cd backend && npx prisma db push`). → **1.4** tamamlanır. **Detaylı anlatım:** `docs/ADIM_1_DETAYLI.md`
2. **Auth kurulumu** — Dashboard’a NextAuth (veya seçtiğin provider) ekle. Kayıt ve giriş sayfaları; session (cookie). Giriş sonrası dashboard’a yönlendir. → **1.1** tamamlanır.
3. **Kayıtta Tenant oluştur** — Kayıt olan kullanıcı için otomatik bir Tenant oluştur (şirket adı / e-posta ile). Session’a `tenantId` (ve gerekirse `userId`) yaz. → **1.2** tamamlanır.
4. **DEMO_TENANT kaldır** — Tüm dashboard sayfalarında ve API çağrılarında sabit `demo-tenant-1` yerine session’daki `tenantId` kullan. Backend’e istekte `tenantId` header veya cookie ile gönder. → **1.3** tamamlanır.
5. **Dashboard → gerçek backend** — `next.config.js` ile `/api/*` isteklerini backend’e yönlendir (veya `NEXT_PUBLIC_API_URL` + fetch). Her istekte session cookie veya Authorization header ekle. Geliştirme dışında mock kapalı olsun. → **1.5** tamamlanır.
6. **Backend’de tenant doğrulama** — Her API route’ta `tenantId`’yi sadece session/token’dan (cookie veya Bearer) al; body/query’den alma. Yetkisiz tenant’a veri dönme. → **1.6** tamamlanır.

Bu sıra bittiğinde Faz 1 biter; “giriş yap → kendi verini gör” akışı çalışır.

**Yapılmayacak (sıkıntı yaratır):**
- Auth’u atlayan “test modu” veya backdoor.
- Test için ikinci bir auth sistemi (ör. “test için basit JWT, canlıda NextAuth”).
- `tenantId`’yi hâlâ query/body’den alıp “sadece testte kullanıyoruz” demek.

---

## Faz 2: “Akışları Test Etme” (Ödeme ve WhatsApp Test Modunda)

**Hedef:** Ödeme ve WhatsApp’ı **gerçek kod yollarıyla** ama **test/sandbox** ortamında denemek. Canlıda sadece key/hesap değişecek; akış aynı kalacak.

Tamamladıkça `[ ]` → `[x]` yap.

- [x] **2.1 Stripe Test modu** — Test key’ler; Checkout Session + webhook. Test kartı → webhook → Tenant planı / UsageAddon güncellenir.
- [ ] **2.2 Webhook URL (test için erişilebilir)** — Backend URL (ngrok veya Railway/Render). Stripe webhook bu URL’e. Aynı endpoint canlıda da.
- [x] **2.3 WhatsApp: Manuel bağlama (MVP)** — Dashboard “WhatsApp Bağla”: Phone Number ID + Access Token formu. Meta test numarası + token ile test.
- [ ] **2.4 WhatsApp webhook (aynı URL)** — Backend URL Meta webhook’a; GET doğrulama + POST mesaj. Aynı route canlıda da.

**Çıktı:** Test ortamında: plan satın alma (test kartı) → limit güncellenir; WhatsApp bağlama (test numara/token) → mesaj gelir/gider. Tüm akışlar canlıdakiyle aynı.

**Yapılmayacak:**
- “Test için sahte ödeme” veya webhook’u simüle eden ayrı bir test-only endpoint (gerçek Stripe webhook’u kullan).
- WhatsApp için “testte tek global token, canlıda per-tenant” gibi iki farklı kod yolu; zaten per-tenant token kullanıyorsunuz, testte de öyle kalsın.

---

## Faz 3: “Hızlı Görüntüleme” İçin Tek URL (Opsiyonel)

**Hedef:** Birisi linke girip uygulamayı (login ekranı + giriş sonrası dashboard) hızlıca görsün. Mimari canlıyla aynı kalır.

Tamamladıkça `[ ]` → `[x]` yap.

- [ ] **3.1 Staging deploy rehberi** — `docs/DEPLOY_STAGING.md`; özel bilgiler sadece platform env'de.
- [ ] **3.2 Backend + Dashboard deploy (tek ortam)** — Örn. Backend: Railway/Render. Dashboard: Vercel. Aynı mimari canlıda da.
- [ ] **3.2 Tek “staging” veya “preview” URL** — Örn. app-staging + api-staging. CORS ve `NEXT_PUBLIC_API_URL` bu URL’e göre.
- [ ] **3.3 Test kullanıcısı + seed (sadece bu ortamda)** — Staging DB’de tek test hesabı; demo için “şu hesapla gir”. Canlıda seed çalıştırma.

**Çıktı:** Paylaşılabilir bir link; giriş yapınca dashboard ve (Faz 2 tamamsa) bağlamalar/ayarlar gerçek veriyle görünür.

**Yapılmayacak:**
- Canlı production DB’yi “görüntüleme” için kullanmak; staging/preview ayrı DB olsun.
- Görüntüleme için auth’u kaldırmak veya herkese açık “demo login”; her zaman gerçek auth.

---

## Faz 4: Tam Canlıya Alma (Zaten Dokümanda)

`CANLIYA_ALMA_PLANI.md` içindeki sıra ile aynı. Tamamladıkça `[ ]` → `[x]` yap.

- [ ] **4.1 Auth (canlı)** — Faz 1’de yapıldı; canlıda `NEXTAUTH_SECRET` güçlü rastgele değer (`openssl rand -base64 32`), `NEXTAUTH_URL` canlı domain.
- [ ] **4.2 Veritabanı (canlı)** — Canlı DB; migration aynı.
- [ ] **4.3 Deploy (canlı)** — Canlı domain, SSL, CORS.
- [ ] **4.4 Dashboard canlı API** — Mock kapalı (Faz 1’de gerçek API’ye geçildi).
- [ ] **4.5 Stripe canlı** — Live key + webhook secret.
- [ ] **4.6 WhatsApp canlı** — Meta canlı uygulama, gerçek numaralar.
- [ ] **4.7 Güvenlik / yasal / izleme**

Faz 1–3’te yapılanlar burada **tekrarlanmaz**; sadece env, domain ve canlı hesaplar değişir.

---

## Özet Tablo: Ne Zaman, Ne Yapılır / Yapılmaz

| Konu | Test / Görüntüleme (Faz 1–3) | Tam Canlı (Faz 4) | Yapma |
|------|-------------------------------|-------------------|--------|
| Auth | Gerçek auth (NextAuth vb.); session’da tenantId | Aynı; canlı domain | Test modu / backdoor ekleme |
| tenantId | Sadece session’dan | Aynı | Query/body’den tenantId kabul etme |
| DB | Tek PostgreSQL (yerel veya Neon/Supabase) | Canlı PostgreSQL; aynı şema/migration | Test için ayrı şema veya “geçici” tablo |
| API | Gerçek backend; mock kapalı (veya sadece dev) | Aynı backend; mock yok | Test için kalıcı mock veya çift kod yolu |
| Stripe | Test key + test webhook URL | Live key + canlı webhook | Sahte ödeme veya webhook simülasyonu |
| WhatsApp | Test numara + manuel token (aynı Connection API) | Canlı numaralar; ileride Embedded Signup | Testte global token, canlıda per-tenant gibi ayrım |
| Deploy | İstersen tek staging URL (aynı mimari) | Canlı domain | Staging’i “farklı mimari” yapma |

---

## Önerilen Uygulama Sırası (PM)

1. **Faz 1** bitene kadar Faz 2’ye geçme: Önce “giriş yap → kendi verini gör” sağlam olsun.
2. **Faz 1.1–1.3** (auth + tenant + DEMO_TENANT kaldırma) bir sprint; 1.4–1.6 (DB + backend bağlantısı + tenant doğrulama) ertesi sprint veya aynı sprintin devamı.
3. **Faz 2** Stripe ve WhatsApp’ı paralel veya peş peşe; webhook URL hazır olduktan sonra ikisi de aynı backend URL’ini kullanır.
4. **Faz 3** istersen Faz 2 ile paralel (deploy erken yapılır; test kullanıcısı ile görüntüleme).

Bu roadmap, test ve hızlı görüntüleme için gereken adımları netleştirir ve tam canlıya geçişte hiçbir adımın birbirinden kopuk veya sıkıntı yaratacak şekilde kalmamasını hedefler.
