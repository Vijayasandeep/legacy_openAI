import { ZodError } from 'zod';

export function errorHandler(error, _req, res, _next) {
  if (error instanceof ZodError) {
    return res.status(422).json({
      error: 'VALIDATION_ERROR',
      details: error.errors.map((issue) => ({
        field: issue.path.join('.'),
        message: issue.message
      }))
    });
  }

  const status = error.statusCode || 500;

  return res.status(status).json({
    error: error.code || 'INTERNAL_SERVER_ERROR',
    message: error.message || 'Unexpected server error'
  });
}
