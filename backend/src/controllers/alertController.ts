import { Response } from 'express';
import prisma from '../utils/prisma.js';
import { alertRuleSchema } from '../utils/validation.js';
import { AuthRequest } from '../middleware/auth.js';

// === ALERT RULES ===

export async function getAlertRules(_req: AuthRequest, res: Response): Promise<void> {
  try {
    const rules = await prisma.alertRule.findMany({
      orderBy: { createdAt: 'desc' },
    });
    res.json({ rules });
  } catch {
    res.status(500).json({ error: 'Erro ao obter regras de alerta' });
  }
}

export async function createAlertRule(req: AuthRequest, res: Response): Promise<void> {
  try {
    const parsed = alertRuleSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.issues[0].message });
      return;
    }

    const rule = await prisma.alertRule.create({ data: parsed.data });
    res.status(201).json({ rule });
  } catch {
    res.status(500).json({ error: 'Erro ao criar regra de alerta' });
  }
}

export async function updateAlertRule(req: AuthRequest, res: Response): Promise<void> {
  try {
    const id = req.params.id as string;
    const parsed = alertRuleSchema.partial().safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.issues[0].message });
      return;
    }

    const existing = await prisma.alertRule.findUnique({ where: { id } });
    if (!existing) {
      res.status(404).json({ error: 'Regra não encontrada' });
      return;
    }

    const rule = await prisma.alertRule.update({ where: { id }, data: parsed.data });
    res.json({ rule });
  } catch {
    res.status(500).json({ error: 'Erro ao atualizar regra' });
  }
}

export async function deleteAlertRule(req: AuthRequest, res: Response): Promise<void> {
  try {
    const id = req.params.id as string;
    const existing = await prisma.alertRule.findUnique({ where: { id } });
    if (!existing) {
      res.status(404).json({ error: 'Regra não encontrada' });
      return;
    }

    await prisma.alertRule.delete({ where: { id } });
    res.json({ message: 'Regra eliminada' });
  } catch {
    res.status(500).json({ error: 'Erro ao eliminar regra' });
  }
}

// === ALERTS ===

export async function getAlerts(req: AuthRequest, res: Response): Promise<void> {
  try {
    const { acknowledged, page = '1', limit = '20' } = req.query;

    const pageNum = parseInt(page as string);
    const limitNum = Math.min(parseInt(limit as string), 100);
    const skip = (pageNum - 1) * limitNum;

    const where: Record<string, unknown> = {
      hive: { apiary: { userId: req.userId } },
    };

    if (acknowledged !== undefined) {
      where.acknowledged = acknowledged === 'true';
    }

    const [alerts, total] = await Promise.all([
      prisma.alert.findMany({
        where,
        include: {
          alertRule: { select: { name: true, metric: true } },
          hive: { select: { id: true, name: true } },
        },
        orderBy: { createdAt: 'desc' },
        skip,
        take: limitNum,
      }),
      prisma.alert.count({ where }),
    ]);

    res.json({
      alerts,
      pagination: { page: pageNum, limit: limitNum, total, totalPages: Math.ceil(total / limitNum) },
    });
  } catch {
    res.status(500).json({ error: 'Erro ao obter alertas' });
  }
}

export async function acknowledgeAlert(req: AuthRequest, res: Response): Promise<void> {
  try {
    const id = req.params.id as string;
    const alert = await prisma.alert.findFirst({
      where: { id, hive: { apiary: { userId: req.userId } } },
    });

    if (!alert) {
      res.status(404).json({ error: 'Alerta não encontrado' });
      return;
    }

    const updated = await prisma.alert.update({
      where: { id },
      data: { acknowledged: true, acknowledgedAt: new Date() },
    });

    res.json({ alert: updated });
  } catch {
    res.status(500).json({ error: 'Erro ao reconhecer alerta' });
  }
}
