import express, { NextFunction, Request, Response } from 'express';
import { authRouter } from './routes/auth';
import { poolsRouter } from './routes/pools';
import { equipmentRouter } from './routes/equipment';
import { bookingsRouter } from './routes/bookings';
import { evidenceRouter } from './routes/evidence';
import { fundRouter } from './routes/fund';
import { healthRouter } from './routes/health';
import { rateLimit } from './middleware/rateLimit';

export function createApp() {
  const app = express();
  app.disable('x-powered-by');
  app.use(express.json({ limit: '1mb' }));
  app.use(express.urlencoded({ extended: true }));
  app.use(rateLimit);

  app.use('/auth', authRouter);
  app.use('/pools', poolsRouter);
  app.use('/equipment', equipmentRouter);
  app.use('/bookings', bookingsRouter);
  app.use('/evidence', evidenceRouter);
  app.use('/pools', fundRouter);
  app.use('/health', healthRouter);

  app.get('/openapi.json', (_req, res) => res.json(openApiDocument));
  app.get('/docs', (_req, res) => {
    res.type('html').send(`<!doctype html>
<html><head><title>Barrow API Docs</title>
<meta charset="utf-8"><link rel="stylesheet" href="https://unpkg.com/swagger-ui-dist/swagger-ui.css"></head>
<body><div id="swagger-ui"></div><script src="https://unpkg.com/swagger-ui-dist/swagger-ui-bundle.js"></script>
<script>SwaggerUIBundle({url:'/openapi.json',dom_id:'#swagger-ui'})</script></body></html>`);
  });

  app.use((err: unknown, _req: Request, res: Response, _next: NextFunction) => {
    const message = err instanceof Error ? err.message : 'Internal server error';
    res.status(500).json({ error: message });
  });

  return app;
}

const openApiDocument = {
  openapi: '3.0.3',
  info: { title: 'Barrow API', version: '1.0.0' },
  servers: [{ url: `http://localhost:${process.env.PORT || 4000}` }],
  paths: {
    '/health': { get: { responses: { '200': { description: 'Service health' } } } },
    '/auth/challenge': { post: { responses: { '200': { description: 'SEP-10 challenge' } } } },
    '/auth/verify': { post: { responses: { '200': { description: 'Session token' } } } },
    '/pools': { get: { responses: { '200': { description: 'Visible pools' } } } },
    '/pools/{id}': { get: { parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }], responses: { '200': { description: 'Pool details' } } } },
    '/pools/{id}/equipment': { get: { responses: { '200': { description: 'Pool equipment' } } } },
    '/equipment/{id}': { get: { responses: { '200': { description: 'Equipment details' } } } },
    '/equipment/{id}/availability': { get: { parameters: [{ name: 'from', in: 'query', required: true, schema: { type: 'string', format: 'date-time' } }, { name: 'to', in: 'query', required: true, schema: { type: 'string', format: 'date-time' } }], responses: { '200': { description: 'Availability' } } } },
    '/bookings/mine': { get: { security: [{ bearerAuth: [] }], responses: { '200': { description: 'Signed-in member bookings' } } } },
    '/bookings/{id}': { get: { security: [{ bearerAuth: [] }], responses: { '200': { description: 'Booking details' } } } },
    '/evidence': { post: { security: [{ bearerAuth: [] }], responses: { '201': { description: 'Uploaded evidence hash' } } } },
    '/pools/{id}/fund': { get: { responses: { '200': { description: 'Maintenance fund' } } } },
  },
  components: {
    securitySchemes: {
      bearerAuth: { type: 'http', scheme: 'bearer', bearerFormat: 'JWT' },
    },
  },
};
