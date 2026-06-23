import ApiError from '../utils/ApiError.js';
import logger from '../utils/logger.js';
import { isProd } from '../config/env.js';

/** 404 handler for unmatched routes. */
export const notFound = (req, res, next) => {
  next(ApiError.notFound(`Route not found: ${req.method} ${req.originalUrl}`));
};

/** Normalises any thrown error into the standard error envelope. */
// eslint-disable-next-line no-unused-vars
export const errorHandler = (err, req, res, next) => {
  let error = err;

  // Mongoose: bad ObjectId
  if (err.name === 'CastError') {
    error = ApiError.badRequest(`Invalid ${err.path}: ${err.value}`);
  }
  // Mongoose: duplicate key
  if (err.code === 11000) {
    const field = Object.keys(err.keyValue || {})[0];
    error = ApiError.conflict(`Duplicate value for field: ${field}`);
  }
  // Mongoose: validation
  if (err.name === 'ValidationError') {
    const details = Object.values(err.errors).map((e) => e.message);
    error = ApiError.badRequest('Validation failed', details);
  }
  // JWT
  if (err.name === 'JsonWebTokenError') error = ApiError.unauthorized('Invalid token');
  if (err.name === 'TokenExpiredError') error = ApiError.unauthorized('Token expired');
  // Multer
  if (err.code === 'LIMIT_FILE_SIZE') error = ApiError.badRequest('File too large');

  if (!(error instanceof ApiError)) {
    logger.error(`Unhandled error: ${err.message}`, err.stack);
    error = new ApiError(500, isProd() ? 'Internal server error' : err.message);
  }

  res.status(error.statusCode).json({
    success: false,
    message: error.message,
    ...(error.details && { details: error.details }),
    ...(!isProd() && { stack: error.stack }),
  });
};
