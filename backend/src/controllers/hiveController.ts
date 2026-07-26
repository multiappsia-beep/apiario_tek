import { Response } from 'express';
import prisma from '../utils/prisma.js';
import { hiveSchema } from '../utils/validation.js';
import { AuthRequest } from '../middleware/auth.js';

export async function getHives(req: AuthRequest, res: Response): Promise<void> {
  try {
    const hives = await prisma.hive.findMany({
      where: { apiary: { userId: req.userId } },
      include: {
        apiary: { select: { id: true, name: true } },
        devices: true,
        readings: { take: 1, orderBy: { timestamp: 'desc' } },
      },
      orderBy: { createdAt: 'desc' },
    });
    res.json({ hives });
  } catch {
    res.status(500).json({ error: 'Erro ao obter colmeias' });
  }
}

export async function getHive(req: AuthRequest, res: Response): Promise<void> {
  try {
    const id = req.params.id as string;
    const hive = await prisma.hive.findFirst({
      where: { id, apiary: { userId: req.userId } },
      include: {
        apiary: { select: { id: true, name: true } },
        devices: true,
        readings: { take: 1, orderBy: { timestamp: 'desc' } },
        interventions: { take: 5, orderBy: { date: 'desc' } },
      },
    });

    if (!hive) {
      res.status(404).json({ error: 'Colmeia não encontrada' });
      return;
    }

    res.json({ hive });
  } catch {
    res.status(500).json({ error: 'Erro ao obter colmeia' });
  }
}

export async function createHive(req: AuthRequest, res: Response): Promise<void> {
  try {
    const parsed = hiveSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.issues[0].message });
      return;
    }

    const apiary = await prisma.apiary.findFirst({
      where: { id: parsed.data.apiaryId, userId: req.userId },
    });

    if (!apiary) {
      res.status(404).json({ error: 'Apiário não encontrado' });
      return;
    }

    const hive = await prisma.hive.create({ data: parsed.data });
    res.status(201).json({ hive });
  } catch {
    res.status(500).json({ error: 'Erro ao criar colmeia' });
  }
}

export async function updateHive(req: AuthRequest, res: Response): Promise<void> {
  try {
    const id = req.params.id as string;
    const parsed = hiveSchema.partial().safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.issues[0].message });
      return;
    }

    const existing = await prisma.hive.findFirst({
      where: { id, apiary: { userId: req.userId } },
    });

    if (!existing) {
      res.status(404).json({ error: 'Colmeia não encontrada' });
      return;
    }

    const hive = await prisma.hive.update({ where: { id }, data: parsed.data });
    res.json({ hive });
  } catch {
    res.status(500).json({ error: 'Erro ao atualizar colmeia' });
  }
}

export async function deleteHive(req: AuthRequest, res: Response): Promise<void> {
  try {
    const id = req.params.id as string;
    const existing = await prisma.hive.findFirst({
      where: { id, apiary: { userId: req.userId } },
    });

    if (!existing) {
      res.status(404).json({ error: 'Colmeia não encontrada' });
      return;
    }

    await prisma.hive.delete({ where: { id } });
    res.json({ message: 'Colmeia eliminada' });
  } catch {
    res.status(500).json({ error: 'Erro ao eliminar colmeia' });
  }
}
