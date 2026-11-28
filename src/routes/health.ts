import { Router } from 'express';
import { prisma } from '../db/client';
import { getEventIndexerStatus } from '../indexer/eventIndexer';

export const healthRouter = Router();

healthRouter.get('/', async (_req, res) => {
  let database = 'down';
  try {
    await prisma.$queryRaw`SELECT 1`;
    database = 'up';
  } catch {
    database = 'down';
  }
  res.status(200).json({
    status: database === 'up' ? 'ok' : 'degraded',
    database,
    indexer: getEventIndexerStatus(),
  });
});
