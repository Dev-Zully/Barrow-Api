import { createHash } from 'crypto';
import { Router } from 'express';
import multer from 'multer';
import { z } from 'zod';
import { prisma } from '../db/client';
import { AuthRequest, requireAuth } from '../middleware/auth';

export const evidenceRouter = Router();
const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 10 * 1024 * 1024 } });

evidenceRouter.post('/', requireAuth, upload.single('photo'), async (req: AuthRequest, res) => {
  const parsed = z.object({
    bookingId: z.string().min(1),
    type: z.enum(['CHECK_IN', 'CHECK_OUT']),
  }).safeParse({
    bookingId: req.body.bookingId,
    type: req.body.type,
  });
  if (!parsed.success) return res.status(400).json({ error: 'bookingId and evidence type are required' });
  if (!req.file) return res.status(400).json({ error: 'photo is required' });

  const hash = createHash('sha256').update(req.file.buffer).digest('hex');
  try {
    const evidence = await prisma.evidence.create({
      data: {
        bookingId: parsed.data.bookingId,
        type: parsed.data.type,
        ipfsHash: hash,
        contentType: req.file.mimetype,
        uploadedBy: req.wallet!,
      },
    });
    res.status(201).json({ hash: evidence.ipfsHash, evidence });
  } catch {
    res.status(404).json({ error: 'Booking not found' });
  }
});
