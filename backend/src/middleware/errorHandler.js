/**
 * ElectaGuide — Global Error Handler & AppError Class
 * Catches all errors passed via next(err) and sends a consistent JSON response.
 * @module middleware/errorHandler
 */

'use strict';

const logger = require('../utils/logger');

// ─────────────────────────────────────────────────────────────────────────────
// AppError — custom operational error class
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Operational (expected) errors that should be shown to the client.
 * Distinguishable from programmer errors via `isOperational = true`.
 *
 * @example
 * throw new AppError('Election not found', 404);
 */
class AppError extends Error {
  /**
   * @param {string} message   - Human-readable error message
   * @param {number} statusCode - HTTP status code (default: 500)
   */
  constructor(message, statusCode = 500) {
    super(message);
    this.name        = 'AppError';
    this.statusCode  = statusCode;
    this.status      = statusCode >= 400 && statusCode < 500 ? 'fail' : 'error';
    this.isOperational = true;

    // Capture stack trace (excluding this constructor frame)
    if (Error.captureStackTrace) {
      Error.captureStackTrace(this, AppError);
    }
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// Error-type normalizers
// ─────────────────────────────────────────────────────────────────────────────

/** Mongoose CastError — invalid ObjectId format */
function handleCastError(err) {
  return new AppError(`Invalid ${err.path}: "${err.value}" is not a valid ID.`, 400);
}

/** Mongoose ValidationError — schema validation failed */
function handleValidationError(err) {
  const messages = Object.values(err.errors).map((e) => e.message);
  return new AppError(`Validation failed: ${messages.join('; ')}`, 400);
}

/** MongoDB duplicate key (code 11000) */
function handleDuplicateKeyError(err) {
  const field   = Object.keys(err.keyValue || {})[0] || 'field';
  const value   = err.keyValue?.[field] || '';
  return new AppError(
    `"${value}" is already in use. Please choose a different ${field}.`,
    409
  );
}

/** JWT invalid signature */
function handleJWTError() {
  return new AppError('Invalid token. Please log in again.', 401);
}

/** JWT expired */
function handleJWTExpiredError() {
  return new AppError('Your session has expired. Please log in again.', 401);
}

// ─────────────────────────────────────────────────────────────────────────────
// sendErrorDev — full detail for development
// ─────────────────────────────────────────────────────────────────────────────

function sendErrorDev(err, req, res) {
  return res.status(err.statusCode || 500).json({
    success:       false,
    status:        err.status || 'error',
    error:         err.message,
    stack:         err.stack,
    path:          req.originalUrl,
    timestamp:     new Date().toISOString(),
  });
}

// ─────────────────────────────────────────────────────────────────────────────
// sendErrorProd — minimal info for production (never leak internals)
// ─────────────────────────────────────────────────────────────────────────────

function sendErrorProd(err, req, res) {
  // Operational / trusted errors → tell client what went wrong
  if (err.isOperational) {
    return res.status(err.statusCode).json({
      success:   false,
      error:     err.message,
      timestamp: new Date().toISOString(),
    });
  }

  // Programming or unknown error → log full detail, send generic message
  logger.error('UNHANDLED ERROR:', {
    message: err.message,
    stack:   err.stack,
    url:     req.originalUrl,
    method:  req.method,
    body:    req.body,
    user:    req.user?._id,
  });

  return res.status(500).json({
    success:   false,
    error:     'Something went wrong. Please try again later.',
    timestamp: new Date().toISOString(),
  });
}

// ─────────────────────────────────────────────────────────────────────────────
// Global Error Handler Middleware
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Express 4-argument error-handling middleware.
 * Must be the LAST middleware registered in app.js / server.js.
 *
 * @param {Error}  err
 * @param {import('express').Request}   req
 * @param {import('express').Response}  res
 * @param {import('express').NextFunction} _next
 */
const errorHandler = (err, req, res, _next) => {
  // Ensure status code is always a number
  err.statusCode = err.statusCode || 500;
  err.status     = err.status     || 'error';

  const isProd = process.env.NODE_ENV === 'production';

  // ── Classify known error types into AppErrors ──────────────────────────
  let handledErr = err;

  if (!isProd) {
    // In dev, always log everything
    if (err.statusCode >= 500) {
      logger.error(`[${err.statusCode}] ${req.method} ${req.originalUrl}`, {
        message: err.message,
        stack:   err.stack,
      });
    } else {
      logger.warn(`[${err.statusCode}] ${req.method} ${req.originalUrl} — ${err.message}`);
    }
    return sendErrorDev(handledErr, req, res);
  }

  // Production: normalize known error types
  if (err.name === 'CastError')             handledErr = handleCastError(err);
  else if (err.name === 'ValidationError')  handledErr = handleValidationError(err);
  else if (err.code === 11000)              handledErr = handleDuplicateKeyError(err);
  else if (err.name === 'JsonWebTokenError') handledErr = handleJWTError();
  else if (err.name === 'TokenExpiredError') handledErr = handleJWTExpiredError();

  // Log production errors (only server errors)
  if (handledErr.statusCode >= 500) {
    logger.error(`[${handledErr.statusCode}] ${req.method} ${req.originalUrl}`, {
      message: err.message,
      stack:   err.stack,
      user:    req.user?._id,
    });
  } else {
    logger.warn(`[${handledErr.statusCode}] ${req.method} ${req.originalUrl} — ${handledErr.message}`);
  }

  return sendErrorProd(handledErr, req, res);
};

// ─────────────────────────────────────────────────────────────────────────────
// Export
// ─────────────────────────────────────────────────────────────────────────────

module.exports = { errorHandler, AppError };
