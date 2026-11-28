import { Router } from 'express';
import { prisma } from '../db/client';

export const poolsRouter = Router();

poolsRouter.get('/', async (req, res) => {
  try {
    const pools = await prisma.pool.findMany({
      include: { members: true, equipment: true },
      orderBy: { createdAt: 'desc' },
    });
    res.json({ data: pools });
  } catch {
    res.json({ data: [] });
  }
});

poolsRouter.get('/:id', async (req, res) => {
  try {
    const pool = await prisma.pool.findUnique({
      where: { id: req.params.id },
      include: { members: true, equipment: true, fund: true },
    });
    if (!pool) return res.status(404).json({ error: 'Pool not found' });
    res.json(pool);
  } catch {
    res.status(404).json({ error: 'Pool not found' });
  }
});

poolsRouter.get('/:id/equipment', async (req, res) => {
  try {
    const equipment = await prisma.equipment.findMany({
      where: { poolId: req.params.id, active: true },
      include: { bookings: true },
    });
    res.json({ data: equipment });
  } catch {
    res.json({ data: [] });
  }
});
