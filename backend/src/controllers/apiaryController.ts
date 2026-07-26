import { Response } from 'express';
import prisma from '../utils/prisma.js';
import { apiarySchema } from '../utils/validation.js';
import { AuthRequest } from '../middleware/auth.js';

export async function getApiaries(req: AuthRequest, res: Response): Promise<void> {
  try {
    const apiaries = await prisma.apiary.findMany({
      where: { userId: req.userId },
      include: { hives: { include: { devices: true } } },
      orderBy: { createdAt: 'desc' },
    });
    res.json({ apiaries });
  } catch {
    res.status(500).json({ error: 'Erro ao obter apiários' });
  }
}

export async function getApiary(req: AuthRequest, res: Response): Promise<void> {
  try {
    const id = req.params.id as string;
    const apiary = await prisma.apiary.findFirst({
      where: { id, userId: req.userId },
      include: { hives: { include: { devices: true, readings: { take: 1, orderBy: { timestamp: 'desc' } } } } },
    });

    if (!apiary) {
      res.status(404).json({ error: 'Apiário não encontrado' });
      return;
    }

    res.json({ apiary });
  } catch {
    res.status(500).json({ error: 'Erro ao obter apiário' });
  }
}

export async function createApiary(req: AuthRequest, res: Response): Promise<void> {
  try {
    const parsed = apiarySchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.issues[0].message });
      return;
    }

    const apiary = await prisma.apiary.create({
      data: { ...parsed.data, userId: req.userId! },
    });

    res.status(201).json({ apiary });
  } catch {
    res.status(500).json({ error: 'Erro ao criar apiário' });
  }
}

export async function updateApiary(req: AuthRequest, res: Response): Promise<void> {
  try {
    const id = req.params.id as string;
    const parsed = apiarySchema.partial().safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.issues[0].message });
      return;
    }

    const existing = await prisma.apiary.findFirst({
      where: { id, userId: req.userId },
    });

    if (!existing) {
      res.status(404).json({ error: 'Apiário não encontrado' });
      return;
    }

    const apiary = await prisma.apiary.update({
      where: { id },
      data: parsed.data,
    });

    res.json({ apiary });
  } catch {
    res.status(500).json({ error: 'Erro ao atualizar apiário' });
  }
}

export async function deleteApiary(req: AuthRequest, res: Response): Promise<void> {
  try {
    const id = req.params.id as string;
    const existing = await prisma.apiary.findFirst({
      where: { id, userId: req.userId },
    });

    if (!existing) {
      res.status(404).json({ error: 'Apiário não encontrado' });
      return;
    }

    await prisma.apiary.delete({ where: { id } });
    res.json({ message: 'Apiário eliminado' });
  } catch {
    res.status(500).json({ error: 'Erro ao eliminar apiário' });
  }
}
