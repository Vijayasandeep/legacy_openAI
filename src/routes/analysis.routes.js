import { Router } from 'express';
import { analyzeRequestSchema } from '../validators/analyze.validator.js';
import { analyzeSnippet } from '../services/analyzer.service.js';

export const analysisRouter = Router();

analysisRouter.post('/', async (req, res, next) => {
  try {
    const input = analyzeRequestSchema.parse(req.body);
    const report = await analyzeSnippet(input);

    res.status(200).json({
      snippet_id: report.snippet_id,
      summary: report.summary,
      identified_patterns: report.identified_patterns,
      syntax_issues: report.syntax_issues,
      complexity_score: report.complexity_score,
      risk_assessment: report.risk_assessment,
      migration_checklist: report.migration_checklist,
      migration_status: report.migration_status
    });
  } catch (error) {
    next(error);
  }
});
