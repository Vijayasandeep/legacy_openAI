import express from 'express';
import { analysisRouter } from './routes/analysis.routes.js';
import { migrationRouter } from './routes/migration.routes.js';
import { reportRouter } from './routes/report.routes.js';
import { patternsRouter } from './routes/patterns.routes.js';
import { errorHandler } from './middleware/error-handler.js';

export function createApp() {
  const app = express();

  app.use(express.json({ limit: '1mb' }));

  app.get('/health', (_req, res) => {
    res.json({ status: 'ok' });
  });

  app.use('/analyze', analysisRouter);
  app.use('/migrate', migrationRouter);
  app.use('/report', reportRouter);
  app.use('/patterns', patternsRouter);

  app.use(errorHandler);

  return app;
}
