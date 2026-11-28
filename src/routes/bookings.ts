import { Router } from 'express';
import { z } from 'zod';
import { prisma } from '../db/client';
import { AuthRequest, requireAuth } from '../middleware/auth';

export const bookingsRouter = Router();

bookingsRouter.get('/mine', requireAuth, async (req: AuthRequest, res) => {
  try {
    const bookings = await prisma.booking.findMany({
      where: { memberWallet: req.wallet },
      include: { equipment: true, statuses: true, evidence: true },
      orderBy: { createdAt: 'desc' },
    });
    res.json({ data: bookings });
  } catch {
    res.json({ data: [] });
  }
});

bookingsRouter.post('/', requireAuth, async (req: AuthRequest, res) => {
  const parsed = z.object({
    equipmentId: z.string().min(1),
    startAt: z.coerce.date(),
    endAt: z.coerce.date(),
  }).safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: 'Invalid booking details' });
  if (parsed.data.startAt >= parsed.data.endAt) return res.status(400).json({ error: 'Invalid booking range' });

  try {
    const booking = await prisma.booking.create({
      data: {
        equipmentId: parsed.data.equipmentId,
        memberWallet: req.wallet!,
        startAt: parsed.data.startAt,
        endAt: parsed.data.endAt,
        status: 'PENDING',
      },
      include: { statuses: true, evidence: true },
    });
    res.status(201).json(booking);
  } catch {
    res.status(404).json({ error: 'Equipment not found' });
  }
});

bookingsRouter.get('/:id', requireAuth, async (req: AuthRequest, res) => {
  try {
    const booking = await prisma.booking.findUnique({
      where: { id: req.params.id },
      include: { equipment: true, statuses: true, evidence: true },
    });
    if (!booking || booking.memberWallet !== req.wallet) {
      return res.status(404).json({ error: 'Booking not found' });
    }
    res.json(booking);
  } catch {
    res.status(404).json({ error: 'Booking not found' });
  }
});
