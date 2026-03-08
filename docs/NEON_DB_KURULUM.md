# Adım 1: PostgreSQL (Neon ile, 2 dk)

Docker yüklü değilse veya yerel PostgreSQL kullanmak istemiyorsan **Neon.tech** ile ücretsiz cloud PostgreSQL açabilirsin. Aynı DB’yi test ve (istersen) ilk canlıda da kullanabilirsin.

1. **https://neon.tech** → Sign up (GitHub ile hızlı).
2. **Create a project** → isim: `kargo-whatsapp`, region: EU veya sana yakın.
3. Proje açılınca **Connection string** gösterilir. **Pooled connection** (örn. `postgresql://...?sslmode=require`) seç.
4. Bu connection string’i kopyala.
5. **backend/.env** dosyasında `DATABASE_URL` satırını değiştir:
   ```env
   DATABASE_URL="postgresql://...neon.tech/...?sslmode=require"
   ```
   (Neon’dan kopyaladığın tam URL’i yapıştır.)
6. Proje kökünde:
   ```bash
   cd backend && npx prisma generate && npx prisma db push
   ```
7. (İsteğe bağlı) Seed ile demo tenant:
   ```bash
   npx prisma db seed
   ```

7. **Dashboard auth** için `dashboard/.env` oluştur (yoksa `.env.example`’dan kopyala):
   - `NEXTAUTH_SECRET` — rastgele uzun bir metin (örn. `openssl rand -base64 32` ile üret).
   - `NEXTAUTH_URL` — `http://localhost:3000`
   - `NEXT_PUBLIC_API_URL` — `http://localhost:3001`

Bundan sonra backend bu DB’ye bağlanır. Adım 1 (1.4) tamamlanmış olur.
