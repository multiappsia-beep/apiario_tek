import { Response } from 'express';
import { parse } from 'csv-parse/sync';
import prisma from '../utils/prisma.js';
import { AuthRequest } from '../middleware/auth.js';

const SENTINEL_VALUE = -127.0;

interface CsvRow {
  device_id: string;
  timestamp: string;
  temp_ext_c: string;
  humidity_pct: string;
  pressure_hpa: string;
  temp_nest1_c: string;
  temp_nest2_c: string;
  weight_g: string;
  battery_mv: string;
  status_flags: string;
}

export async function importCsv(req: AuthRequest, res: Response): Promise<void> {
  try {
    if (!req.file) {
      res.status(400).json({ error: 'Ficheiro CSV obrigatório' });
      return;
    }

    const content = req.file.buffer.toString('utf-8');
    let records: CsvRow[];

    try {
      records = parse(content, {
        columns: true,
        skip_empty_lines: true,
        trim: true,
      });
    } catch {
      res.status(400).json({ error: 'Formato CSV inválido' });
      return;
    }

    const results = { imported: 0, duplicated: 0, errors: [] as string[] };

    for (let i = 0; i < records.length; i++) {
      const row = records[i];
      const lineNum = i + 2; // +1 header, +1 for 1-based

      // Validate required fields
      if (!row.device_id || !row.timestamp || !row.status_flags) {
        results.errors.push(`Linha ${lineNum}: campos obrigatórios em falta`);
        continue;
      }

      // Parse timestamp
      const timestamp = new Date(row.timestamp);
      if (isNaN(timestamp.getTime())) {
        results.errors.push(`Linha ${lineNum}: timestamp inválido`);
        continue;
      }

      // Find or validate device
      const device = await prisma.device.findUnique({
        where: { deviceId: row.device_id },
        include: { hive: true },
      });

      if (!device) {
        results.errors.push(`Linha ${lineNum}: dispositivo "${row.device_id}" não registado`);
        continue;
      }

      // Parse numeric values
      const tempExtC = parseFloat(row.temp_ext_c);
      const humidityPct = parseFloat(row.humidity_pct);
      const pressureHpa = parseFloat(row.pressure_hpa);
      const tempNest1C = parseFloat(row.temp_nest1_c);
      const tempNest2C = parseFloat(row.temp_nest2_c);
      const weightG = row.weight_g ? parseInt(row.weight_g) : null;
      const batteryMv = row.battery_mv ? parseInt(row.battery_mv) : null;

      // Check for sentinel values
      if (tempExtC === SENTINEL_VALUE || humidityPct === SENTINEL_VALUE ||
          pressureHpa === SENTINEL_VALUE || tempNest1C === SENTINEL_VALUE ||
          tempNest2C === SENTINEL_VALUE) {
        results.errors.push(`Linha ${lineNum}: valores sentinela detetados (falha de sensor)`);
        continue;
      }

      // Check for NaN in required fields
      if (isNaN(tempExtC) || isNaN(humidityPct) || isNaN(pressureHpa) ||
          isNaN(tempNest1C) || isNaN(tempNest2C)) {
        results.errors.push(`Linha ${lineNum}: valores numéricos inválidos`);
        continue;
      }

      // Deduplication: check if reading already exists
      const existingReading = await prisma.telemetryReading.findUnique({
        where: {
          deviceId_timestamp: {
            deviceId: device.id,
            timestamp,
          },
        },
      });

      if (existingReading) {
        results.duplicated++;
        continue;
      }

      // Create reading
      await prisma.telemetryReading.create({
        data: {
          deviceId: device.id,
          hiveId: device.hiveId,
          timestamp,
          tempExtC,
          humidityPct,
          pressureHpa,
          tempNest1C,
          tempNest2C,
          weightG: weightG && !isNaN(weightG) ? weightG : null,
          batteryMv: batteryMv && !isNaN(batteryMv) ? batteryMv : null,
          statusFlags: row.status_flags,
        },
      });

      results.imported++;

      // Check alert rules
      await checkAlertRules(device.hiveId, {
        temp_ext_c: tempExtC,
        humidity_pct: humidityPct,
        pressure_hpa: pressureHpa,
        temp_nest1_c: tempNest1C,
        temp_nest2_c: tempNest2C,
        weight_g: weightG,
        battery_mv: batteryMv,
      });
    }

    res.json({ results });
  } catch {
    res.status(500).json({ error: 'Erro ao importar CSV' });
  }
}

async function checkAlertRules(
  hiveId: string | null,
  metrics: Record<string, number | null>
): Promise<void> {
  const rules = await prisma.alertRule.findMany({
    where: {
      active: true,
      OR: [{ hiveId }, { hiveId: null }],
    },
  });

  for (const rule of rules) {
    const value = metrics[rule.metric];
    if (value === null || value === undefined) continue;

    let triggered = false;
    switch (rule.operator) {
      case 'gt': triggered = value > rule.threshold; break;
      case 'lt': triggered = value < rule.threshold; break;
      case 'gte': triggered = value >= rule.threshold; break;
      case 'lte': triggered = value <= rule.threshold; break;
      case 'eq': triggered = value === rule.threshold; break;
    }

    if (triggered) {
      await prisma.alert.create({
        data: {
          alertRuleId: rule.id,
          hiveId,
          message: `${rule.name}: ${rule.metric} = ${value} (${rule.operator} ${rule.threshold})`,
          value,
        },
      });
    }
  }
}

export async function getReadings(req: AuthRequest, res: Response): Promise<void> {
  try {
    const { hiveId, deviceId, startDate, endDate, page = '1', limit = '50' } = req.query;

    const pageNum = parseInt(page as string);
    const limitNum = Math.min(parseInt(limit as string), 200);
    const skip = (pageNum - 1) * limitNum;

    const where: Record<string, unknown> = {};

    if (hiveId) {
      where.hiveId = hiveId as string;
    }

    if (deviceId) {
      const device = await prisma.device.findUnique({ where: { deviceId: deviceId as string } });
      if (device) where.deviceId = device.id;
    }

    if (startDate || endDate) {
      where.timestamp = {};
      if (startDate) (where.timestamp as Record<string, unknown>).gte = new Date(startDate as string);
      if (endDate) (where.timestamp as Record<string, unknown>).lte = new Date(endDate as string);
    }

    // Ensure user owns the data
    if (hiveId) {
      const hive = await prisma.hive.findFirst({
        where: { id: hiveId as string, apiary: { userId: req.userId } },
      });
      if (!hive) {
        res.status(404).json({ error: 'Colmeia não encontrada' });
        return;
      }
    }

    const [readings, total] = await Promise.all([
      prisma.telemetryReading.findMany({
        where,
        include: { device: { select: { deviceId: true } } },
        orderBy: { timestamp: 'desc' },
        skip,
        take: limitNum,
      }),
      prisma.telemetryReading.count({ where }),
    ]);

    res.json({
      readings,
      pagination: {
        page: pageNum,
        limit: limitNum,
        total,
        totalPages: Math.ceil(total / limitNum),
      },
    });
  } catch {
    res.status(500).json({ error: 'Erro ao obter leituras' });
  }
}

export async function getLatestReading(req: AuthRequest, res: Response): Promise<void> {
  try {
    const hiveId = req.params.hiveId as string;

    const hive = await prisma.hive.findFirst({
      where: { id: hiveId, apiary: { userId: req.userId } },
    });

    if (!hive) {
      res.status(404).json({ error: 'Colmeia não encontrada' });
      return;
    }

    const reading = await prisma.telemetryReading.findFirst({
      where: { hiveId },
      include: { device: { select: { deviceId: true } } },
      orderBy: { timestamp: 'desc' },
    });

    res.json({ reading });
  } catch {
    res.status(500).json({ error: 'Erro ao obter última leitura' });
  }
}

export async function getDashboardData(req: AuthRequest, res: Response): Promise<void> {
  try {
    const hives = await prisma.hive.findMany({
      where: { apiary: { userId: req.userId }, active: true },
      include: {
        apiary: { select: { id: true, name: true } },
        devices: { select: { id: true, deviceId: true } },
        readings: { take: 1, orderBy: { timestamp: 'desc' } },
      },
    });

    const activeAlerts = await prisma.alert.count({
      where: {
        acknowledged: false,
        hive: { apiary: { userId: req.userId } },
      },
    });

    res.json({ hives, activeAlerts });
  } catch {
    res.status(500).json({ error: 'Erro ao obter dados do dashboard' });
  }
}
