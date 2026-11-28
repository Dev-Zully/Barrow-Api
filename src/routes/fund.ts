import { Router } from 'express';
import { prisma } from '../db/client';

export const fundRouter = Router();

fundRouter.get('/:id/fund', async (req, res) => {
  try {
    const fund = await prisma.maintenanceFund.findUnique({
      where: { poolId: req.params.id },
      include: { proposals: true },
    });
    if (!fund) return res.status(404).json({ error: 'Fund not found' });
    res.json(fund);
  } catch {
    res.status(404).json({ error: 'Fund not found' });
  }
});
