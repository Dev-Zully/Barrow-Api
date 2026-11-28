import { createApp } from './app';
import { prisma } from './db/client';
import { startEventIndexer } from './indexer/eventIndexer';

const port = Number(process.env.PORT || 4000);

if (require.main === module) {
  const app = createApp();
  const indexer = startEventIndexer();

  const server = app.listen(port, () => {
    console.log(`Barrow API listening on http://localhost:${port}`);
  });

  const shutdown = async () => {
    clearInterval(indexer);
    await prisma.$disconnect();
    server.close(() => process.exit(0));
  };

  process.on('SIGTERM', shutdown);
  process.on('SIGINT', shutdown);
}

export { createApp };
