import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  const tenant = await prisma.tenant.upsert({
    where: { email: "demo@example.com" },
    create: {
      id: "demo-tenant-1",
      name: "Demo Mağaza",
      email: "demo@example.com",
      plan: "starter",
    },
    update: {},
  });

  await prisma.tenantSettings.upsert({
    where: { tenantId: tenant.id },
    create: {
      tenantId: tenant.id,
      returnPolicy: "14 gün içinde ücretsiz iade.",
      welcomeMessage: "Merhaba! Size nasıl yardımcı olabiliriz?",
    },
    update: {},
  });

  const passwordHash = await bcrypt.hash("demo123", 10);
  await prisma.user.upsert({
    where: { email: "demo@example.com" },
    create: {
      email: "demo@example.com",
      passwordHash,
      tenantId: tenant.id,
      role: "admin",
    },
    update: { passwordHash, role: "admin" },
  });

  console.log("Seed OK:", tenant.id, "(demo@example.com / demo123) — admin");
}

main()
  .then(() => prisma.$disconnect())
  .catch((e) => {
    console.error(e);
    prisma.$disconnect();
    process.exit(1);
  });
