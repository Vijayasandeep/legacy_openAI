import { z } from 'zod';

export const analyzeRequestSchema = z.object({
  language: z.enum(['VB6', 'Classic ASP', 'JavaEE', 'COBOL']).default('VB6'),
  code_snippet: z.string().trim().min(1, 'code_snippet is required'),
  module_name: z.string().trim().min(1).optional(),
  description: z.string().trim().optional()
});
