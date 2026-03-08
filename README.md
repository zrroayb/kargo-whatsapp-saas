# Kargo WhatsApp SaaS

E-ticaret mağazaları için WhatsApp üzerinden kargo takip ve müşteri hizmetleri platformu.

## Özellikler

- **WhatsApp Business API** entegrasyonu
- **Shopify, Trendyol, Etsy** platform bağlantıları
- Gerçek zamanlı sipariş sorgulama (veri depolamadan)
- Takip linki ile kargo durumu
- Multi-tenant SaaS mimarisi
- Kullanım takibi ve limit yönetimi
- İade politikası, SSS yönetimi

## Proje Yapısı

```
kargo-whatsapp-saas/
├── backend/      # API, webhooks, entegrasyonlar
├── dashboard/    # Merchant dashboard (Next.js)
└── package.json
```

## Kurulum

```bash
# 1. Bağımlılıkları yükle
npm install

# 2. Backend .env
cp backend/.env.example backend/.env
# DATABASE_URL'i kendi PostgreSQL bilgilerinle güncelle (veya aşağıdaki İlk çalıştırma)

# 3. Veritabanı (PostgreSQL gerekli)
cd backend && npx prisma generate && npx prisma db push && npx prisma db seed

# 4. Siteyi çalıştır (tek komut: backend + dashboard)
npm run dev
```

### İlk çalıştırma (PostgreSQL)

PostgreSQL yoksa şu ikisinden biriyle başlat:

**Docker:**
```bash
docker compose up -d
# backend/.env içinde DATABASE_URL="postgresql://postgres:postgres@localhost:5432/kargo_whatsapp" kalsın
cd backend && npx prisma db push && npx prisma db seed
```

**macOS (Homebrew):**
```bash
brew install postgresql@16
brew services start postgresql@16
createuser -s postgres   # veya mevcut kullanıcın
createdb kargo_whatsapp
# backend/.env içinde DATABASE_URL'i kullanıcı/şifreyle düzenle (örn. postgresql://kullanici:sifre@localhost:5432/kargo_whatsapp)
cd backend && npx prisma db push && npx prisma db seed
```

Sonra proje kökünde `npm run dev` ile hem backend hem dashboard ayağa kalkar.

- Backend: http://localhost:3001
- Dashboard: http://localhost:3000
- WhatsApp Webhook: POST https://your-domain.com/webhook/whatsapp

## Ortam Değişkenleri

### Backend (.env)
- `DATABASE_URL` - PostgreSQL connection string
- `REDIS_URL` - Redis connection (opsiyonel)
- `WHATSAPP_VERIFY_TOKEN` - Meta webhook doğrulama
- `WHATSAPP_ACCESS_TOKEN` - Meta Business API token
- `SHOPIFY_API_KEY`, `SHOPIFY_API_SECRET`
- `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET`
