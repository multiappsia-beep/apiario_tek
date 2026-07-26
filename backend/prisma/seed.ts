import { PrismaClient } from '@prisma/client';
import { PrismaBetterSqlite3 } from '@prisma/adapter-better-sqlite3';
import bcrypt from 'bcryptjs';
import 'dotenv/config';

const adapter = new PrismaBetterSqlite3({
  url: process.env.DATABASE_URL || 'file:./prisma/dev.db',
});
const prisma = new PrismaClient({ adapter });

async function main() {
  console.log('🌱 A semear base de dados...');

  const demoEmail = 'patricia@apiariotech.pt';
  const demoDeviceIds = ['ESP32-001', 'ESP32-002'];
  const demoRuleNames = [
    'Temperatura externa alta',
    'Temperatura externa baixa',
    'Humidade elevada',
    'Bateria fraca',
    'Temperatura ninho baixa',
  ];

  // Create/reset only the clearly identified demo data, preserving real users.
  const passwordHash = await bcrypt.hash('password123', 10);
  const user = await prisma.user.upsert({
    where: { email: demoEmail },
    update: {
      name: 'Patrícia Silva',
      passwordHash,
      role: 'user',
    },
    create: {
      email: demoEmail,
      name: 'Patrícia Silva',
      passwordHash,
      role: 'user',
    },
  });

  await prisma.device.deleteMany({ where: { deviceId: { in: demoDeviceIds } } });
  await prisma.apiary.deleteMany({ where: { userId: user.id } });
  await prisma.alertRule.deleteMany({ where: { name: { in: demoRuleNames } } });

  // Create apiary
  const apiary = await prisma.apiary.create({
    data: {
      name: 'Apiário da Serra',
      location: 'Serra da Estrela, Covilhã',
      latitude: 40.2833,
      longitude: -7.5,
      userId: user.id,
    },
  });

  // Create hives
  const hive1 = await prisma.hive.create({
    data: {
      name: 'Colmeia 1',
      position: 'Esquerda',
      active: true,
      apiaryId: apiary.id,
    },
  });

  const hive2 = await prisma.hive.create({
    data: {
      name: 'Colmeia 2',
      position: 'Direita',
      active: true,
      apiaryId: apiary.id,
    },
  });

  // Create devices
  const device1 = await prisma.device.create({
    data: {
      deviceId: 'ESP32-001',
      model: 'ESP32-WROOM-32',
      firmwareVersion: '0.1.0',
      hiveId: hive1.id,
    },
  });

  const device2 = await prisma.device.create({
    data: {
      deviceId: 'ESP32-002',
      model: 'ESP32-WROOM-32',
      firmwareVersion: '0.1.0',
      hiveId: hive2.id,
    },
  });

  // Create sample telemetry readings (last 7 days, every 6 hours)
  const now = new Date();
  const readings = [];

  for (let day = 6; day >= 0; day--) {
    for (let hour = 0; hour < 24; hour += 6) {
      const timestamp = new Date(now);
      timestamp.setDate(timestamp.getDate() - day);
      timestamp.setHours(hour, 0, 0, 0);

      // Hive 1 readings
      readings.push({
        deviceId: device1.id,
        hiveId: hive1.id,
        timestamp,
        tempExtC: 18 + Math.random() * 12 + (hour >= 12 ? 5 : 0),
        humidityPct: 50 + Math.random() * 25,
        pressureHpa: 1010 + Math.random() * 10,
        tempNest1C: 33 + Math.random() * 3,
        tempNest2C: 32 + Math.random() * 3,
        weightG: 25000 + Math.floor(Math.random() * 500) - day * 50,
        batteryMv: 3800 + Math.floor(Math.random() * 400),
        statusFlags: 'OK',
      });

      // Hive 2 readings
      readings.push({
        deviceId: device2.id,
        hiveId: hive2.id,
        timestamp,
        tempExtC: 17 + Math.random() * 13 + (hour >= 12 ? 5 : 0),
        humidityPct: 48 + Math.random() * 28,
        pressureHpa: 1010 + Math.random() * 10,
        tempNest1C: 34 + Math.random() * 2,
        tempNest2C: 33 + Math.random() * 2,
        weightG: 30000 + Math.floor(Math.random() * 600) - day * 40,
        batteryMv: 3700 + Math.floor(Math.random() * 500),
        statusFlags: 'OK',
      });
    }
  }

  // Insert readings in batches
  for (let i = 0; i < readings.length; i += 50) {
    const batch = readings.slice(i, i + 50);
    await prisma.telemetryReading.createMany({ data: batch });
  }

  // Create alert rules
  const ruleData = [
    { name: 'Temperatura externa alta', metric: 'temp_ext_c', operator: 'gt', threshold: 40, active: true },
    { name: 'Temperatura externa baixa', metric: 'temp_ext_c', operator: 'lt', threshold: 5, active: true },
    { name: 'Humidade elevada', metric: 'humidity_pct', operator: 'gt', threshold: 85, active: true },
    { name: 'Bateria fraca', metric: 'battery_mv', operator: 'lt', threshold: 3500, active: true },
    { name: 'Temperatura ninho baixa', metric: 'temp_nest1_c', operator: 'lt', threshold: 30, active: true },
  ];
  const rules = await Promise.all(
    ruleData.map((data) => prisma.alertRule.create({ data })),
  );

  // Create active and acknowledged alerts to exercise both UI states.
  await prisma.alert.createMany({
    data: [
      {
        alertRuleId: rules[0].id,
        hiveId: hive1.id,
        message: 'Temperatura externa elevada na Colmeia 1',
        value: 41.7,
        createdAt: new Date(now.getTime() - 35 * 60 * 1000),
      },
      {
        alertRuleId: rules[2].id,
        hiveId: hive2.id,
        message: 'Humidade elevada na Colmeia 2',
        value: 89.2,
        createdAt: new Date(now.getTime() - 2 * 60 * 60 * 1000),
      },
      {
        alertRuleId: rules[3].id,
        hiveId: hive2.id,
        message: 'Bateria fraca no dispositivo ESP32-002',
        value: 3420,
        acknowledged: true,
        acknowledgedAt: new Date(now.getTime() - 20 * 60 * 1000),
        createdAt: new Date(now.getTime() - 5 * 60 * 60 * 1000),
      },
      {
        alertRuleId: rules[4].id,
        hiveId: hive1.id,
        message: 'Temperatura do ninho temporariamente baixa',
        value: 28.9,
        acknowledged: true,
        acknowledgedAt: new Date(now.getTime() - 20 * 60 * 60 * 1000),
        createdAt: new Date(now.getTime() - 22 * 60 * 60 * 1000),
      },
    ],
  });

  // Create interventions
  await prisma.intervention.createMany({
    data: [
      {
        hiveId: hive1.id,
        type: 'inspection',
        notes: 'Inspeção de primavera. Rainha ativa, 6 quadros de cria.',
        date: new Date(now.getTime() - 14 * 24 * 60 * 60 * 1000),
      },
      {
        hiveId: hive2.id,
        type: 'feeding',
        notes: 'Alimentação com xarope 1:1. Reserva baixa.',
        date: new Date(now.getTime() - 10 * 24 * 60 * 60 * 1000),
      },
      {
        hiveId: hive1.id,
        type: 'treatment',
        notes: 'Tratamento contra varroa com ácido oxálico.',
        date: new Date(now.getTime() - 5 * 24 * 60 * 60 * 1000),
      },
    ],
  });

  console.log('✅ Seed concluído!');
  console.log(`   Utilizador: patricia@apiariotech.pt / password123`);
  console.log(`   Apiário: ${apiary.name}`);
  console.log(`   Colmeias: ${hive1.name}, ${hive2.name}`);
  console.log(`   Dispositivos: ${device1.deviceId}, ${device2.deviceId}`);
  console.log(`   Leituras: ${readings.length}`);
  console.log(`   Regras de alerta: ${rules.length}`);
  console.log('   Alertas: 4');
}

main()
  .catch((e) => {
    console.error('❌ Erro no seed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
