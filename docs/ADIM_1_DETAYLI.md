# Adım 1 — PostgreSQL + migration (detaylı)

Bu adım bittiğinde: Backend gerçek bir PostgreSQL veritabanına bağlanır, tablolar oluşur, uygulama (auth dahil) DB ile çalışır. Roadmap’te **1.4** tamamlanmış sayılır.

---

## 1. Neon’da veritabanı oluştur (≈2 dk)

1. Tarayıcıda **https://neon.tech** aç.
2. **Sign up** → GitHub (veya e-posta) ile giriş yap.
3. **New Project** (veya Create a project):
   - **Project name:** `kargo-whatsapp` (veya istediğin isim).
   - **Region:** EU (Frankfurt) veya sana yakın bir bölge.
   - **Create project**’e tıkla.
4. Proje açılınca **Dashboard**’da connection bilgisi görünür.
5. **Connection string** kısmında **“Pooled connection”** seçili olsun (tek connection değil).
6. Görünen string şuna benzer:
   ```text
   postgresql://kullanici:sifre@ep-xxx-xxx.region.aws.neon.tech/neondb?sslmode=require
   ```
7. Bu string’in **tamamını** kopyala (Copy butonuyla). İçinde şifre ve `?sslmode=require` (veya `?sslmode=require` benzeri parametre) olmalı.

---

## 2. Backend’e connection string’i yaz

1. Projende **`backend/.env`** dosyasını aç (yoksa `backend/.env.example`’dan kopyalayıp `.env` yap).
2. Şu satırı bul:
   ```env
   DATABASE_URL="postgresql://..."
   ```
3. Neon’dan kopyaladığın string’i buraya yapıştır. Örnek:
   ```env
   DATABASE_URL="postgresql://kullanici:sifre@ep-xxx-xxx.eu-central-1.aws.neon.tech/neondb?sslmode=require"
   ```
4. Dosyayı kaydet. Başka satırlara (WHATSAPP_*, PORT, DASHBOARD_URL) dokunma.

---

## 3. Şemayı veritabanına uygula (migration)

Terminalde proje kökünden:

```bash
cd backend
npx prisma generate
npx prisma db push
```

- **prisma generate:** Prisma client’ı günceller (User, Tenant vb. modeller kullanılabilir olur).
- **prisma db push:** Mevcut şemayı Neon’daki veritabanına uygular; tabloları oluşturur/günceller.

Hata almazsan “Database is now in sync” benzeri bir mesaj görürsün. Hata alırsan: `DATABASE_URL`’in doğru yapıştığını ve Neon projesinin “Active” olduğunu kontrol et.

---

## 4. (İsteğe bağlı) Demo veri: seed

İlk test için demo tenant + demo kullanıcı eklemek istersen:

```bash
cd backend
npx prisma db seed
```

Bu komut:

- E-posta: **demo@example.com**, şifre: **demo123** olan bir kullanıcı
- Bu kullanıcıya bağlı bir tenant (Demo Mağaza) ve ayarlar

oluşturur. Sonra dashboard’da bu hesapla giriş yapabilirsin. Seed’i çalıştırmazsan sadece **Kayıt ol** ile yeni hesap açarsın.

---

## 5. Kontrol

- **Backend’in DB’ye bağlandığını** görmek için backend’i çalıştır:
  ```bash
  cd backend && npm run dev
  ```
  Uygulama ayağa kalkıyorsa ve log’da DB hatası yoksa bağlantı tamamdır.
- **Tabloları** görmek için:
  ```bash
  cd backend && npx prisma studio
  ```
  Tarayıcıda Prisma Studio açılır; Tenant, User, Connection vb. tabloları görebilirsin.

---

## Özet (kopyala-yapıştır sırası)

1. neon.tech → Sign up → New Project → Connection string’i kopyala.
2. `backend/.env` → `DATABASE_URL="..."` içine yapıştır.
3. `cd backend && npx prisma generate && npx prisma db push`
4. (İsteğe bağlı) `npx prisma db seed`
5. “1. adım tamam” de; roadmap’te 1.4 işaretlensin.

Bu adım bittikten sonra Adım 2 (auth) zaten kodda hazır; backend’i ve dashboard’u aynı anda çalıştırıp giriş/kayıt deneyebilirsin.
