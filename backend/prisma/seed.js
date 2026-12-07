import { PrismaClient } from '../src/generated/prisma/client.ts';
import { PrismaMariaDb } from '@prisma/adapter-mariadb';

const adapter = new PrismaMariaDb({
  host: "127.0.0.1",
  port: 3306,
  user: "root",
  password: "",
  database: "db_barbershope"
});
const prisma = new PrismaClient({ adapter });

async function main() {
  // 1. Masukkan Data Layanan (Services)
  await prisma.service.createMany({
    data: [
      { name: "Potong Rambut Reguler", price: 50000, duration: 45 },
      { name: "Cuci Rambut", price: 20000, duration: 15 },
      { name: "Cukur Jenggot", price: 30000, duration: 30 },
      { name: "Paket Komplit (Potong + Cuci)", price: 65000, duration: 60 }
    ]
  });

  // 2. Masukkan Data Capster (Barbers)
  await prisma.barber.createMany({
    data: [
      { name: "Fahmi", isActive: true },
      { name: "Diah", isActive: true },
      { name: "Kelvin", isActive: true }
    ]
  });

  console.log("✅ Data Layanan dan Capster berhasil dimasukkan!");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });