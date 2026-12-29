import 'dotenv/config';
import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from '../src/generated/prisma/client.js';

const prisma = new PrismaClient({
  adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL }),
});

async function main() {
  // 1. Operadores
  const entel = await prisma.operator.upsert({
    where: { code: 'ENTEL' },
    update: {},
    create: { name: 'ENTEL', code: 'ENTEL' },
  });
  const tigo = await prisma.operator.upsert({
    where: { code: 'TIGO' },
    update: {},
    create: { name: 'Tigo', code: 'TIGO' },
  });
  const viva = await prisma.operator.upsert({
    where: { code: 'VIVA' },
    update: {},
    create: { name: 'Viva', code: 'VIVA' },
  });

  // 2. Servicios
  await prisma.service.createMany({
    data: [
      { name: 'Crédito', type: 'RECHARGE' },
      { name: 'Paquetes', type: 'PACKAGE' },
      { name: 'Electricidad', type: 'INVOICE' },
      { name: 'Agua', type: 'INVOICE' },
      { name: 'Internet', type: 'INVOICE' },
    ],
    skipDuplicates: true,
  });

  // 3. Paquetes
  await prisma.package.createMany({
    data: [
      { operatorId: entel.id, name: '800 MB + WHATSAPP ILIMITADO X Bs3 (VIGENCIA 24 HORAS)', price: '3.00', validityDays: 1 },
      { operatorId: entel.id, name: '60000 MB + WHATSAPP ILIMITADO x Bs10 (VIGENCIA 24 HORAS)', price: '10.00', validityDays: 1 },
      { operatorId: tigo.id, name: 'INTERNET ILIMITADO x Bs6 (VIGENCIA 24 HORAS)', price: '6.00', validityDays: 1 },
      { operatorId: tigo.id, name: 'INTERNET ILIMITADO x Bs6 + ENTEL GOL x Bs10 (VIGENCIA 2 DIAS)', price: '10.00', validityDays: 2 },
      { operatorId: viva.id, name: 'INTERNET ILIMITADO x Bs6 + ENTEL GOL + 2MIN x Bs15 (VIGENCIA 3 DIAS)', price: '15.00', validityDays: 3 },
      { operatorId: viva.id, name: 'INTERNET ILIMITADO x Bs6 + ENTEL GOL + 2MIN x Bs20 (VIGENCIA 4 DIAS)', price: '20.00', validityDays: 4 },
    ],
    skipDuplicates: true,
  });

  // 4. Clientes
  const ana = await prisma.customer.upsert({
    where: { documentNumber: '0000001' },
    update: {},
    create: { name: 'Ana Maria Hurtado Vallejos', documentNumber: '0000001', phone: '70000001' },
  });
  const juan = await prisma.customer.upsert({
    where: { documentNumber: '0000002' },
    update: {},
    create: { name: 'Juan Perez Perez', documentNumber: '0000002', phone: '70000002' },
  });

  // Facturas 
  const luz = await prisma.service.findUniqueOrThrow({ where: { name: 'Electricidad' } });
  const agua = await prisma.service.findUniqueOrThrow({ where: { name: 'Agua' } });

  await prisma.invoice.createMany({
    data: [
      { serviceId: luz.id, customerId: ana.id, code: '100245', period: '2026-10', amount: '135.00' },
      { serviceId: luz.id, customerId: ana.id, code: '100245', period: '2026-11', amount: '148.50' },
      { serviceId: agua.id, customerId: juan.id, code: '200310', period: '2026-11', amount: '62.30' },
    ],
    skipDuplicates: true,
  });

  console.log('Datos de prueba cargados');
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());