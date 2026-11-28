import { Router } from 'express';
import { z } from 'zod';
import { prisma } from '../db/client';
import { getAvailability } from '../services/availability';

export const equipmentRouter = Router();

equipmentRouter.get('/:id', async (req, res) => {
  try {
    const equipment = await prisma.equipment.findUnique({
      where: { id: req.params.id },
      include: { pool: true },
    });
    if (!equipment) return res.status(404).json({ error: 'Equipment not found' });
    res.json(equipment);
  } catch {
    res.status(404).json({ error: 'Equipment not found' });
  }
});

equipmentRouter.get('/:id/availability', async (req, res) => {
  const query = z.object({
    from: z.coerce.date(),
    to: z.coerce.date(),
  }).safeParse(req.query);
  if (!query.success) return res.status(400).json({ error: 'from and to must be valid dates' });
  if (query.data.from > query.data.to) return res.status(400).json({ error: 'from must be before to' });

  try {
    const bookings = await prisma.booking.findMany({
      where: {
        equipmentId: req.params.id,
        startAt: { lte: query.data.to },
        endAt: { gte: query.data.from },
      },
    });
    res.json(getAvailability(query.data.from, query.data.to, bookings));
  } catch {
    res.json(getAvailability(query.data.from, query.data.to, []));
  }
});
