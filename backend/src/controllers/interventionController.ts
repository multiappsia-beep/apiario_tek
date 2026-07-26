import { Response } from 'express';
import prisma from '../utils/prisma.js';
import { interventionSchema } from '../utils/validation.js';
import { AuthRequest } from '../middleware/auth.js';

export async function getInterventions(req: AuthRequest, res: Response): Promise<void> {
  try {
    const { hiveId, type, page = '1', limit = '20' } = req.query;

    const pageNum = parseInt(page as string);
    const limitNum = Math.min(parseInt(limit as string), 100);
    const skip = (pageNum - 1) * limitNum;

    const where: Record<string, unknown> = {
      hive: { apiary: { userId: req.userId } },
    };

    if (hiveId) where.hiveId = hiveId as string;
    if (type) where.type = type as string;

    const [interventions, total] = await Promise.all([
      prisma.intervention.findMany({
        where,
        include: { hive: { select: { id: true, name: true } } },
        orderBy: { date: 'desc' },
        skip,
        take: limitNum,
      }),
      prisma.intervention.count({ where }),
    ]);

    res.json({
      interventions,
      pagination: { page: pageNum, limit: limitNum, total, totalPages: Math.ceil(total / limitNum) },
    });
  } catch {
    res.status(500).json({ error: 'Erro ao obter intervenções' });
  }
}

export async function createIntervention(req: AuthRequest, res: Response): Promise<void> {
  try {
    const parsed = interventionSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.issues[0].message });
      return;
    }

    const hive = await prisma.hive.findFirst({
      where: { id: parsed.data.hiveId, apiary: { userId: req.userId } },
    });

    if (!hive) {
      res.status(404).json({ error: 'Colmeia não encontrada' });
      return;
    }

    const intervention = await prisma.intervention.create({
      data: {
        hiveId: parsed.data.hiveId,
        type: parsed.data.type,
        notes: parsed.data.notes,
        date: parsed.data.date ? new Date(parsed.data.date) : new Date(),
      },
    });

    res.status(201).json({ intervention });
  } catch {
    res.status(500).json({ error: 'Erro ao criar intervenção' });
  }
}

export async function updateIntervention(req: AuthRequest, res: Response): Promise<void> {
  try {
    const id = req.params.id as string;
    const parsed = interventionSchema.partial().safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.issues[0].message });
      return;
    }

    const existing = await prisma.intervention.findFirst({
      where: { id, hive: { apiary: { userId: req.userId } } },
    });

    if (!existing) {
      res.status(404).json({ error: 'Intervenção não encontrada' });
      return;
    }

    const data: Record<string, unknown> = { ...parsed.data };
    if (parsed.data.date) data.date = new Date(parsed.data.date);

    const intervention = await prisma.intervention.update({ where: { id }, data });
    res.json({ intervention });
  } catch {
    res.status(500).json({ error: 'Erro ao atualizar intervenção' });
  }
}

export async function deleteIntervention(req: AuthRequest, res: Response): Promise<void> {
  try {
    const id = req.params.id as string;
    const existing = await prisma.intervention.findFirst({
      where: { id, hive: { apiary: { userId: req.userId } } },
    });

    if (!existing) {
      res.status(404).json({ error: 'Intervenção não encontrada' });
      return;
    }

    await prisma.intervention.delete({ where: { id } });
    res.json({ message: 'Intervenção eliminada' });
  } catch {
    res.status(500).json({ error: 'Erro ao eliminar intervenção' });
  }
}
