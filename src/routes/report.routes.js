import { Router } from 'express';
import { getReport } from '../services/report.service.js';

export const reportRouter = Router();

reportRouter.get('/:snippet_id', (req, res, next) => {
  try {
    res.status(200).json(getReport(req.params.snippet_id));
  } catch (error) {
    next(error);
  }
});
