import "dotenv/config";
import { EVENT_CONFIG } from "../src/config/event";
import { hashPassword } from "../src/lib/auth";
import { prisma } from "../src/lib/prisma";

async function main() {
  await prisma.eventSettings.upsert({
    where: { id: 1 },
    update: {},
    create: {
      id: 1,
      bcvRate: 50.0,
      bcvRateDate: new Date(),
      paymentBank: EVENT_CONFIG.defaultPaymentInfo.bank,
      paymentPhone: EVENT_CONFIG.defaultPaymentInfo.phone,
      paymentIdNumber: EVENT_CONFIG.defaultPaymentInfo.idNumber,
      registrationsOpen: true,
    },
  });

  const adminUsername = process.env.SEED_ADMIN_USERNAME ?? "admin";
  const adminPassword = process.env.SEED_ADMIN_PASSWORD ?? "Trujillo10K#2027";
  const adminName = process.env.SEED_ADMIN_NAME ?? "Comité Organizador";

  const existingAdmin = await prisma.adminUser.findUnique({
    where: { username: adminUsername },
  });

  if (!existingAdmin) {
    const passwordHash = await hashPassword(adminPassword);
    await prisma.adminUser.create({
      data: {
        username: adminUsername,
        name: adminName,
        passwordHash,
      },
    });
    console.log(`Administrador inicial creado: ${adminUsername}`);
  } else {
    console.log(`Administrador '${adminUsername}' ya existe.`);
  }
}

main()
  .catch((error) => {
    console.error("Error ejecutando seed:", error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
