# WhatsApp Çoklu Müşteri (Şirket) Yönetimi

Sen bu SaaS’ı **şirketlere** satıyorsun. Her şirket (tenant):
- Kendi **WhatsApp Business** numarasına sahip
- Kendi **Meta / WhatsApp API token**’ını alıp platforma bağlıyor
- Sadece kendi numarasına gelen mesajları görüyor, kendi limiti ve faturası var

Bu belge: mimari, token/numara eşlemesi, güvenlik ve şirket tarafı adımların inceliğine kadar nasıl yönetileceğini topluyor.

---

## 1. Model Özeti

| Taraf | Kim | Ne yapıyor |
|--------|-----|-------------|
| **Sen (SaaS)** | Platform sahibi | Tek bir Meta uygulaması (App) sahibi. Tek webhook URL. Tüm şirketlerin mesajları bu URL’e gelir; `phone_number_id` ile hangi şirket olduğunu bulursun. |
| **Şirket (Tenant)** | Müşterin | Kendi WhatsApp Business numarası + kendi Meta token’ı. Dashboard’da “WhatsApp Bağla” ile token’ı (ve numara bilgisini) sana verir. |
| **Şirketin müşterisi** | Son kullanıcı | Şirketin WhatsApp’ına mesaj atan kişi (sipariş sorgulayan vb.). |

Yani: **Tek webhook, N şirket.** Gelen her event’te `metadata.phone_number_id` ile ilgili şirketi bulup, o şirketin token’ı ile yanıt atıyorsun.

---

## 2. Veri Modeli (Şu anki ve gerekli alanlar)

**Connection (type: whatsapp)** zaten var; her tenant için tek WhatsApp bağlantısı (`@@unique([tenantId, type])`).

**Connection.config** içinde şunlar **mutlaka** olmalı:

| Alan | Açıklama | Kim doldurur |
|------|----------|--------------|
| `phoneNumberId` | Meta’nın verdiği Phone Number ID (webhook’taki `metadata.phone_number_id`) | Şirket bağlama akışında |
| `accessToken` | O numaraya/WABA’ya ait uzun ömürlü token; mesaj göndermek için | Şirket (Meta’dan alıp bize verir) |
| `wabaId` | (Opsiyonel) WhatsApp Business Account ID; raporlama veya token yenileme için | Bağlama sırasında Meta’dan |

**Connection.metadata** (gösterim için):

| Alan | Açıklama |
|------|----------|
| `displayName` | Örn. “Şirket Adı WhatsApp” |
| `phoneNumber` | +90… formatında; dashboard’da “Bu numara bağlı” demek için |

**Önemli:** Token’ı veritabanında **şifreli** sakla (encryption at rest). En azından hassas bir env key ile encrypt/decrypt (AES). Log’lara ve yanıtlara asla yazma.

---

## 3. Webhook → Şirket Eşlemesi

- Meta, **tek webhook URL**’e tüm bağlı numaralar için event atar.
- Her event’te: `value.metadata.phone_number_id` = o mesajın geldiği numaranın ID’si.
- Sen: `Connection` tablosunda `type = 'whatsapp'` ve `config.phoneNumberId === phone_number_id` olan kaydı bul → `tenantId` = o şirket.
- Böylece aynı backend, aynı endpoint, N şirket için çalışır; yanıt atarken de **o şirketin** `config.accessToken`’ını kullanırsın (global env token değil).

Şu an kod zaten `getTenantByWhatsAppPhone(businessPhoneId)` ile tenant buluyor; eksik olan sadece mesaj gönderirken **tenant’a özel token** kullanmak (aşağıda kod güncellemesi).

---

## 4. Şirket Tarafı: Token’ı Nasıl Alacak?

İki yol; ikisini de destekleyebilirsin.

### 4.1 Manuel bağlama (ilk MVP için en hızlı)

- Şirket, kendi **Meta for Developers** hesabına girer (veya senin “partner” olduğun bir Meta uygulamasına).
- WhatsApp Business hesabını / numarasını ekleyip **Phone Number ID** ve **Kalıcı (permanent) Access Token** alır.
- Dashboard’da “WhatsApp Bağla” → form: Phone Number ID + Access Token (isteğe bağlı: numara adı).
- Sen: Bu bilgileri `Connection` olarak kaydedersin; webhook’ta `phone_number_id` ile eşleştirirsin.

**Artı:** Hızlı implement, Meta tarafında ek OAuth akışı yok.  
**Eksi:** Şirket teknik olarak “token nedir” bilmek zorunda; destek maliyeti artabilir.

### 4.2 Meta “Embedded Signup” / “Login with Facebook” (önerilen uzun vadede)

- **Senin** Meta uygulaman var. Şirket dashboard’da “WhatsApp’ı Meta ile Bağla” der.
- Meta’nın resmi akışına yönlendirilir; kendi Facebook/Meta hesabı ve WhatsApp Business hesabıyla giriş yapar, “izin ver” der.
- Meta, callback ile sana **geçici kod** verir; sen backend’de bu kodu **access token**’a çevirirsin. Aynı API’den ilgili **Phone Number ID** listesini de alırsın.
- Token + phone_number_id’yi şirketin `Connection` kaydına yazarsın (token şifreli).

**Artı:** Şirket token görmüyor; deneyim daha iyi, güvenli.  
**Eksi:** Meta uygulaması kurulumu, App Review süreci (canlıya alırken) gerekebilir.

**Pratik öneri:** Önce **manuel** bağlama ile canlıya al; ilk şirketlerle çalışır hale getir. Sonra “Meta ile Bağla” akışını ekleyip opsiyonel sun.

---

## 5. Tek Meta Uygulaması vs Çoklu Uygulama

- **Önerilen:** **Tek Meta uygulaması (senin).** Tüm şirketler aynı uygulamaya “bağlanır” (token’larını verir veya Embedded Signup ile izin verir). Webhook URL bir tane: `https://api.senin-domain.com/webhook/whatsapp`.
- **Alternatif:** Her şirket kendi Meta uygulamasını açıp webhook’u sizin URL’e yönlendirir. Bu, her şirketin developer hesabı açması demek; B2B SaaS için genelde tercih edilmez.

Yani: **Tek app, tek webhook, N şirket; her şirket kendi numarası + kendi token’ı.**

---

## 6. Mesaj Gönderme: Token Nereden?

- **Yanlış (şu anki risk):** `process.env.WHATSAPP_ACCESS_TOKEN` ile tek token kullanmak. Bu sadece tek numara için geçerli.
- **Doğru:** Webhook’ta `phone_number_id` ile tenant bulunuyor zaten. Yanıt atarken:
  - Bu tenant’ın `Connection` kaydından `config.accessToken`’ı al (decrypt et).
  - `sendWhatsAppText(phoneNumberId, toPhone, text, accessToken)` gibi kullan; istekleri bu token ile yap.

Bunu aşağıda kod tarafında düzeltiyoruz (tenant’a özel token kullanımı).

---

## 7. Token Güvenliği ve Saklama

- **Veritabanı:** Token’ı düz metin saklama. En azından uygulama seviyesinde AES ile şifrele; key’i env’de tut (`ENCRYPTION_KEY` veya benzeri).
- **API:** Dashboard, Connection’ın `config`’ini listelerken **accessToken’ı hiç dönme** (maskeli göster: “••••••••” veya “Kaydedildi”).
- **Log:** Token veya tam config asla log’lama.
- **Yetki:** Connection CRUD sadece ilgili tenant’a ait; başka tenant’ın Connection’ını okuyamaz/yazamaz (auth + tenantId kontrolü).

---

## 8. Token Süresi ve Yenileme

- Meta Cloud API’de **kalıcı (permanent) token** verilebiliyor; süresi dolmayan sistem kullanıcı token’ı.
- Yine de `Connection.expiresAt` alanını kullan: Token’ı “süresiz” kaydetsen bile, Meta ileride “token geçersiz” dönebilir (şirket izni kaldırdı, hesap değişti vb.). Bu durumda webhook’ta veya mesaj gönderirken hata alırsan `status: 'token_expiring'` veya `disconnected` yap; dashboard’da “WhatsApp bağlantısını yenile” uyarısı göster.
- İleride Meta “refresh token” verirse, otomatik yenileme job’ı eklenebilir; şimdilik “yeniden bağla” yeterli.

---

## 9. Şirket (Tenant) = Şirket Olarak Düşünmek

- **Tenant** = bir şirket / bir mağaza. `name`, `email` şirket bilgisi veya ilk kullanıcı bilgisi olabilir; ileride “Şirket adı” vs “Fatura e-postası” ayrılabilir.
- **Kullanıcı (User):** Giriş yapan kişi. İleride “aynı şirkette birden fazla kullanıcı” dersen User tablosu + `userId` ↔ `tenantId` ilişkisi gerekir. Şimdilik “bir şirket = bir kayıt = bir giriş” kabul edilebilir.
- **Fatura / sözleşme:** Faturalama ve sözleşme şirket (tenant) bazında; e-posta = fatura e-postası, şirket adı = fatura ünvanı olarak kullanılabilir.

---

## 10. Özet Kontrol Listesi

- [ ] Connection.config’te **phoneNumberId** + **accessToken** (şifreli) saklanıyor.
- [ ] Mesaj gönderirken **tenant’ın token’ı** kullanılıyor; global env token kullanılmıyor.
- [ ] Webhook’ta sadece **phone_number_id** ile tenant bulunuyor; başka tenant’a veri sızmıyor.
- [ ] Dashboard’da “WhatsApp Bağla” en azından **manuel** (Phone Number ID + Token) ile çalışıyor.
- [ ] Token API yanıtlarında ve log’larda yer almıyor; DB’de şifreli.
- [ ] Token hata verince Connection durumu güncellenip kullanıcıya “yeniden bağla” gösteriliyor (ileride).
- [ ] Canlıya alma planında “WhatsApp” bölümü: “Her şirket kendi numarası + kendi token’ı; tek webhook, N şirket” olarak güncellenmiş durumda.

Bu belge, canlıya alma ve sonrasında her şirketin kendi WhatsApp’ını güvenle bağlayıp kullanması için gerekli incelikleri kapsar. İstersen bir sonraki adımda “Embedded Signup” akışı için adım adım Meta tarafı gereksinimleri de ayrı bir sayfada toplayabiliriz.
