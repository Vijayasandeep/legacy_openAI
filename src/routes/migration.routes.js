import { Router } from 'express';
import { migrateSnippet } from '../services/migration.service.js';

export const migrationRouter = Router();

migrationRouter.post('/:snippet_id', async (req, res, next) => {
  try {
    const report = await migrateSnippet(req.params.snippet_id);

    res.status(200).json({
      snippet_id: report.snippet_id,
      target_framework: report.target_framework,
      modernized_code: report.modernized_code,
      migration_status: report.migration_status
    });
  } catch (error) {
    next(error);
  }
});
