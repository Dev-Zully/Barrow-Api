import { createHmac, timingSafeEqual } from 'crypto';
import { NextFunction, Request, Response } from 'express';

export interface AuthRequest extends Request {
  wallet?: string;
}

function verifyToken(token: string): string | null {
  const [wallet, signature] = token.split(':');
  if (!wallet || !signature) return null;

  const secret = process.env.JWT_SECRET || 'development-secret';
  const expected = createHmac('sha256', secret).update(wallet).digest('hex');
  const actual = Buffer.from(signature);
  const wanted = Buffer.from(expected);
  if (actual.length !== wanted.length) return null;
  return timingSafeEqual(actual, wanted) ? wallet : null;
}

export function requireAuth(req: AuthRequest, res: Response, next: NextFunction) {
  const header = req.header('authorization');
  if (!header?.startsWith('Bearer ')) {
    res.status(401).json({ error: 'Authentication required' });
    return;
  }

  const wallet = verifyToken(header.slice(7));
  if (!wallet) {
    res.status(401).json({ error: 'Invalid or expired session token' });
    return;
  }

  req.wallet = wallet;
  next();
}
