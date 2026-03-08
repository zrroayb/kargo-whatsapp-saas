# Şirketlere “Sadece Bize Ödeyerek” Her Şey Nasıl Sağlanır?

Şirketler **sadece sizin sitenizden** kayıt olup **sadece size** ödeme yapacak; WhatsApp dahil her şey tek yerden çalışsın istiyorsun. Token’ı kim “sağlıyor”, ödeme nereye gidiyor — net ayrım aşağıda.

---

## 1. Token’ı Biz “Satmıyoruz” veya “Üretmiyoruz”

- **Access token’ı Meta verir.** WhatsApp Business API’ye erişim, Meta’nın verdiği token ile olur.
- Sizin yaptığınız: Şirketin **kendi numarasına ait** bu token’ı, **sizin siteniz üzerinden** güvenli şekilde bağlamasını ve saklamanızı sağlamak.
- Yani: “Token sağlamak” = Şirketin token’ını **sizin platformda bağlaması**; token’ın kaynağı hep Meta.

---

## 2. Tek Ödeme = Sadece Size (Abonelik)

| Ödeme | Kime | Ne için |
|--------|------|--------|
| **Abonelik (Stripe)** | **Size** | Plan (Starter / Pro / Business) + mesaj limiti + platform kullanımı. Şirket sadece sizin sitenizden bu aboneliği alır. |
| **WhatsApp token** | **Kimseye ekstra ödeme yok** | Token Meta’dan gelir; şirket “token satın almaz”. Sitenizde “WhatsApp Bağla” ile bağlar, token sizde saklanır. |
| **Meta konuşma ücreti** | (Aşağıda iki model) | Meta, konuşma bazlı ücret alabilir. Bunu ya siz fiyata dahil edersiniz ya da şirket Meta ile ayrı halleder. |

Özet: **“Sadece bize ödeme”** = Şirket sadece **sizin aboneliğinize** (Stripe) ödeme yapar. Token için ayrı bir “ödeme” veya “satın alma” yok; sadece sizin sitede “WhatsApp Bağla” adımı var.

---

## 3. Şirket Deneyimi: Kayıt → Ödeme → WhatsApp Bağla (Hep Sizin Sitede)

Hedef akış:

1. **Kayıt** — Sizin sitede e‑posta/şifre (veya magic link).
2. **Ödeme** — Sizin sitede plan seçip Stripe ile ödeme; sadece size para gider.
3. **WhatsApp bağlama** — Sizin sitede “WhatsApp Bağla” butonu:
   - **Seçenek A (önerilen):** “Meta ile Bağla” → Şirket Meta/Facebook ile giriş yapar, WhatsApp Business hesabını seçer, “İzin ver” der. Token **Meta’dan size** gelir, siz DB’de saklarsınız. Şirket hiç token görmez; tek tıkla “bağlandı” olur.
   - **Seçenek B (manuel):** Şirket Meta for Developers’dan Phone Number ID + Token alıp sizin formda yapıştırır. Daha teknik; destek maliyeti artar.

“Token sağlamak” burada = **Seçenek A** ile token’ı sizin sitede, şirket adına **bağlatmak** ve saklamak. Şirket sadece size ödeme yapıp “WhatsApp Bağla” diyor; token akışını siz ve Meta halleder.

---

## 4. Meta Konuşma Ücreti: İki İş Modeli

Meta, WhatsApp Business API’de konuşma (conversation) bazlı ücret alabilir. Bunu nasıl yansıtacağınız iki şekilde olabilir:

**Model A — Fiyata dahil (tek fatura):**  
- Siz plan fiyatlarınızı (Starter / Pro / Business) Meta maliyetini de kapsayacak şekilde koyarsınız.  
- Şirket sadece size öder; siz Meta’a konuşma ücretini kendiniz ödersiniz (BSP / partner hesabı gerekebilir).  
- Şirket için: “Sadece bize ödeme, her şey dahil.”

**Model B — Ayrı (Meta ile doğrudan):**  
- Şirket WhatsApp Business hesabını kendi Meta hesabına bağlar (Embedded Signup’ta zaten öyle). Meta konuşma ücretini doğrudan şirketin Meta hesabından alabilir.  
- Siz sadece platform aboneliğini alırsınız; “WhatsApp kullanımı Meta tarafından ücretlendirilebilir” diye sayfada belirtirsiniz.  
- Şirket: Size abonelik öder + (Meta’ya ayrıca ödeme yapabilir).

“Sadece bize ödeme” tam anlamıyla istiyorsan **Model A** gerekir; bunun için Meta tarafında BSP/partner ve fiyatlandırma stratejisi netleştirilmeli.

---

## 5. Tek Sayfa Özeti (Şirkete Anlatabileceğin Gibi)

| Adım | Şirket ne yapar? | Para / token nereye gider? |
|------|-------------------|----------------------------|
| 1. Kayıt | Sizin sitede hesap açar | — |
| 2. Plan seç + ödeme | Sizin sitede Stripe ile öder | **Sadece size** (abonelik) |
| 3. WhatsApp Bağla | Sizin sitede “Meta ile Bağla” (veya token yapıştırma) | Token **Meta’dan** gelir, **sizde** saklanır; şirket ekstra ödeme yapmaz (konuşma ücreti Model A/B’ye göre) |
| 4. Kullanım | Mesajlar webhook’tan gelir, limitler sizin planda | Mesaj limiti = abonelik + ek paket (sadece size ödenen) |

Yani: **Token’ı “sağlamak” = Sitenizde WhatsApp’ı Meta üzerinden bağlatmak.** Ödeme = **sadece size** (abonelik); token = **Meta’dan**, sizin platformda bağlanıp saklanıyor.

---

## 6. Teknik Yapılacaklar (Sadece Bize Ödeme + Tek Yer Deneyimi)

- [ ] **Stripe:** Abonelik ve (isteğe bağlı) ek paket; ödeme sadece size.
- [ ] **WhatsApp bağlama:** “Meta ile Bağla” (Embedded Signup) ile token + phone_number_id’yi sizin backend’e getirip Connection’a yazmak; şirket token görmesin.
- [ ] **Fiyatlandırma kararı:** Meta konuşma ücretini fiyata dahil mi ediyorsunuz (Model A) yoksa “Meta ayrıca ücretlendirebilir” mi diyorsunuz (Model B); buna göre landing / ödeme sayfası metni.
- [ ] **Dashboard metni:** “WhatsApp’ı bağlamak için ek ücret yok; planınız dahilinde mesaj limitiniz var” gibi net ifade.

Bu sayede şirketler **sadece sizin sitenizden** kayıt olup **sadece size** ödeme yaparak hem aboneliği hem WhatsApp token bağlantısını tek yerden tamamlamış olur.
