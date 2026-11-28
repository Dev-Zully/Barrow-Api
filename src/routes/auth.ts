import { createHmac, randomBytes } from 'crypto';
import { Router } from 'express';
import { z } from 'zod';

export const authRouter = Router();
const challenges = new Map<string, string>();

authRouter.post('/challenge', (req, res) => {
  const result = z.object({ account: z.string().min(1) }).safeParse(req.body);
  if (!result.success) return res.status(400).json({ error: 'account is required' });

  const challenge = `Barrow authentication ${randomBytes(24).toString('base64')}`;
  challenges.set(result.data.account, challenge);
  res.json({ account: result.data.account, transaction: challenge });
});

authRouter.post('/verify', (req, res) => {
  const result = z.object({
    account: z.string().min(1),
    signedChallenge: z.string().optional(),
  }).safeParse(req.body);
  if (!result.success) return res.status(400).json({ error: 'Invalid challenge response' });

  const challenge = challenges.get(result.data.account);
  if (!challenge) return res.status(400).json({ error: 'Challenge not found or expired' });
  challenges.delete(result.data.account);

  const secret = process.env.JWT_SECRET || 'development-secret';
  const signature = createHmac('sha256', secret).update(result.data.account).digest('hex');
  res.json({ token: `${result.data.account}:${signature}`, account: result.data.account });
});
