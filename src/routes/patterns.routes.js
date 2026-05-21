import { Router } from 'express';
import { antiPatterns } from '../engines/pattern.engine.js';

export const patternsRouter = Router();

patternsRouter.get('/', (_req, res) => {
  res.status(200).json({
    patterns: antiPatterns.map(({ id, name, description }) => ({
      id,
      name,
      description
    }))
  });
});
