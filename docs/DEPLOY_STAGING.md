# Canlı / Staging Deploy Rehberi

**Amaç:** Uygulamayı bir URL üzerinden canlı göstermek; kullanıcıların göreceği ekranları ve akışı test etmek. Mimari, son ürünle aynı; sadece ortam (staging) farklı.

**Önemli:** Özel bilgilerinizi (şifre, `DATABASE_URL`, `NEXTAUTH_SECRET`, `INTERNAL_API_KEY` vb.) **bu dosyaya veya koda asla yazmayın**. Tüm değerleri sadece Neon / Railway / Vercel ortam değişkeni ekranlarında girin; repo temiz kalsın.

---

## Genel akış

1. **Yeni bir staging veritabanı** aç (mevcut yerel/gerçek DB’nizi kullanma).
2. **Backend’i** Railway veya Render’a deploy et; env’leri platformda tanımla.
3. **Dashboard’u** Vercel’e deploy et; env’leri platformda tanımla.
4. CORS ve `NEXT_PUBLIC_API_URL` ile backend–dashboard eşleştir.
5. Staging DB’ye migration uygula; istenirse sadece staging’de seed çalıştır.

Sonuç: Paylaşılabilir bir link; giriş yapınca dashboard ve (varsa) bağlamalar/ayarlar gerçek veriyle çalışır. Canlıya geçerken sadece domain ve env değerleri değişir; kod aynı kalır.

---

## 1. Staging veritabanı

- **Neon / Supabase / Railway Postgres** vb. kullan.
- **Yeni bir proje veya yeni DB** oluştur (staging için). Mevcut “gerçek” DB’nizi burada kullanmayın.
- Connection string’i kopyalayın; **hiçbir yere yapıştırmayın**, sadece 2. adımda Railway/Render env’e yazacaksınız.

---

## 2. Backend deploy (Railway veya Render)

### 2.1 Proje

- Repo’yu bağlayın (GitHub); root değil **`backend`** klasörünü kaynak alın **veya** root’tan build edip `backend`’i kullanacak şekilde ayarlayın.
- **Railway:** New Project → Deploy from GitHub → Repo seç. Root’tan deploy ediyorsanız: Settings → Root Directory: `backend`. Build: `npm install && npx prisma generate`. Start: `npm run start` (veya `npx prisma migrate deploy && node dist/index.js`).
- **Render:** New → Web Service → Repo. Root Directory: `backend`. Build: `npm install && npx prisma generate`, Start: `npx prisma migrate deploy && npm run start`.

### 2.2 Backend ortam değişkenleri (hepsini platformda girin)

| Değişken | Açıklama | Örnek (gerçek değer kullanmayın, kendiniz üretin) |
|----------|----------|---------------------------------------------------|
| `DATABASE_URL` | Staging DB connection string | Staging DB’den kopyaladığınız URL |
| `PORT` | Sunucu portu | `3001` (Render/Railway çoğu zaman otomatik atar) |
| `DASHBOARD_URL` | Dashboard’un canlı adresi | `https://xxx.vercel.app` (3. adım sonrası) |
| `INTERNAL_API_KEY` | Proxy ile backend arası gizli anahtar | Kendiniz üretin (örn. `openssl rand -hex 24`) |
| `NEXTAUTH_SECRET` | (Opsiyonel, backend’de kullanılmıyor; dashboard’da zorunlu) | — |
| `WHATSAPP_VERIFY_TOKEN` | Meta webhook doğrulama (ileride) | İleride kullanacaksanız üretin |
| `WHATSAPP_ACCESS_TOKEN` | (Opsiyonel; global fallback) | Boş bırakılabilir |

**Özel bilgileri sadece Railway/Render arayüzünde girin; repoya yazmayın.**

Deploy sonrası backend URL’ini not edin (örn. `https://your-app.up.railway.app` veya `https://your-app.onrender.com`).

---

## 3. Dashboard deploy (Vercel)

### 3.1 Proje

- Vercel → Import Git Repository → Repo seç.
- **Root Directory:** `dashboard` (veya repo root ise `./` ve framework Next.js otomatik tanınsın).
- Build / start komutları varsayılan Next.js ise değiştirmeyin.

### 3.2 Dashboard ortam değişkenleri (hepsini Vercel’de girin)

| Değişken | Açıklama | Örnek |
|----------|----------|--------|
| `NEXTAUTH_URL` | Dashboard’un canlı adresi | `https://xxx.vercel.app` (Vercel’in verdiği domain) |
| `NEXTAUTH_SECRET` | Oturum şifreleme | Kendiniz üretin: `openssl rand -base64 32` |
| `NEXT_PUBLIC_API_URL` | Backend canlı URL | `https://your-app.up.railway.app` (2. adım URL’i) |
| `INTERNAL_API_KEY` | Backend ile **aynı** değer | Backend’de yazdığınız `INTERNAL_API_KEY` |

**Özel bilgileri sadece Vercel arayüzünde girin; repoya yazmayın.**

Deploy sonrası dashboard URL’ini not edin ve backend’deki `DASHBOARD_URL`’i bu URL ile güncelleyin; sonra backend’i yeniden deploy edin (CORS için).

---

## 4. Veritabanı şeması (staging)

Staging DB’ye şemayı uygulayın. **Bunu yerel makinenizden** yapabilirsiniz (geçici olarak `.env`’de sadece staging `DATABASE_URL` kullanın, sonra geri alın):

```bash
cd backend
# .env'de sadece staging DATABASE_URL olsun (geçici)
npx prisma migrate deploy
# veya ilk kez: npx prisma db push
```

Veya Railway/Render’da “one-off” job ile aynı komutu çalıştırın (ortamda zaten `DATABASE_URL` staging’e ayarlı olsun).

İsterseniz **sadece staging’de** test kullanıcısı için seed çalıştırın; canlıda seed çalıştırmayın.

---

## 5. Kontrol listesi

- [ ] Staging DB ayrı; gerçek DB kullanılmıyor.
- [ ] Tüm secret’lar ve URL’ler sadece Neon / Railway / Render / Vercel env’de; repoda yok.
- [ ] `DASHBOARD_URL` = Vercel URL; `NEXT_PUBLIC_API_URL` = Backend URL.
- [ ] `INTERNAL_API_KEY` backend ve dashboard’ta **aynı**.
- [ ] Migration staging DB’ye uygulandı.
- [ ] Giriş/kayıt ve dashboard akışı canlı URL’den test edildi.

---

## Son ürünle uyum

- Aynı kod, aynı Prisma şeması, aynı API; sadece ortam değişkenleri ve domain farklı.
- Tam canlıya geçerken: yeni domain, canlı DB, güçlü secret’lar; ekstra “staging’e özel” kod yok.
