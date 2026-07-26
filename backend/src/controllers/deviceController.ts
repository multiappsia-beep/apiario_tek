import { Response } from 'express';
import prisma from '../utils/prisma.js';
import { deviceSchema } from '../utils/validation.js';
import { AuthRequest } from '../middleware/auth.js';

export async function getDevices(req: AuthRequest, res: Response): Promise<void> {
  try {
    const devices = await prisma.device.findMany({
      where: { hive: { apiary: { userId: req.userId } } },
      include: {
        hive: { select: { id: true, name: true, apiary: { select: { id: true, name: true } } } },
        readings: { take: 1, orderBy: { timestamp: 'desc' } },
      },
      orderBy: { createdAt: 'desc' },
    });
    res.json({ devices });
  } catch {
    res.status(500).json({ error: 'Erro ao obter dispositivos' });
  }
}

export async function getDevice(req: AuthRequest, res: Response): Promise<void> {
  try {
    const id = req.params.id as string;
    const device = await prisma.device.findFirst({
      where: { id, hive: { apiary: { userId: req.userId } } },
      include: {
        hive: { select: { id: true, name: true } },
        readings: { take: 10, orderBy: { timestamp: 'desc' } },
      },
    });

    if (!device) {
      res.status(404).json({ error: 'Dispositivo não encontrado' });
      return;
    }

    res.json({ device });
  } catch {
    res.status(500).json({ error: 'Erro ao obter dispositivo' });
  }
}

export async function createDevice(req: AuthRequest, res: Response): Promise<void> {
  try {
    const parsed = deviceSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.issues[0].message });
      return;
    }

    const existing = await prisma.device.findUnique({
      where: { deviceId: parsed.data.deviceId },
    });

    if (existing) {
      res.status(409).json({ error: 'Device ID já registado' });
      return;
    }

    if (parsed.data.hiveId) {
      const hive = await prisma.hive.findFirst({
        where: { id: parsed.data.hiveId, apiary: { userId: req.userId } },
      });
      if (!hive) {
        res.status(404).json({ error: 'Colmeia não encontrada' });
        return;
      }
    }

    const device = await prisma.device.create({ data: parsed.data });
    res.status(201).json({ device });
  } catch {
    res.status(500).json({ error: 'Erro ao criar dispositivo' });
  }
}

export async function updateDevice(req: AuthRequest, res: Response): Promise<void> {
  try {
    const id = req.params.id as string;
    const parsed = deviceSchema.partial().safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.issues[0].message });
      return;
    }

    const existing = await prisma.device.findFirst({
      where: { id, hive: { apiary: { userId: req.userId } } },
    });

    if (!existing) {
      res.status(404).json({ error: 'Dispositivo não encontrado' });
      return;
    }

    const device = await prisma.device.update({ where: { id }, data: parsed.data });
    res.json({ device });
  } catch {
    res.status(500).json({ error: 'Erro ao atualizar dispositivo' });
  }
}

export async function deleteDevice(req: AuthRequest, res: Response): Promise<void> {
  try {
    const id = req.params.id as string;
    const existing = await prisma.device.findFirst({
      where: { id, hive: { apiary: { userId: req.userId } } },
    });

    if (!existing) {
      res.status(404).json({ error: 'Dispositivo não encontrado' });
      return;
    }

    await prisma.device.delete({ where: { id } });
    res.json({ message: 'Dispositivo eliminado' });
  } catch {
    res.status(500).json({ error: 'Erro ao eliminar dispositivo' });
  }
}
