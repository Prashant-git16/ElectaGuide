/**
 * ElectaGuide — Winston Logger Utility
 * Console + file transports with color in dev and JSON in production.
 * @module utils/logger
 */

'use strict';

const { createLogger, format, transports } = require('winston');
const path = require('path');
const fs   = require('fs');

// ── Ensure logs/ directory exists ─────────────────────────────────────────
const logsDir = path.join(__dirname, '../../logs');
if (!fs.existsSync(logsDir)) {
  fs.mkdirSync(logsDir, { recursive: true });
}

// ─────────────────────────────────────────────────────────────────────────────
// Formats
// ─────────────────────────────────────────────────────────────────────────────

const { combine, timestamp, printf, colorize, errors, json, splat } = format;

/** Colorized, human-readable format for development console */
const devConsoleFormat = combine(
  colorize({ all: true }),
  timestamp({ format: 'HH:mm:ss' }),
  errors({ stack: true }),
  splat(),
  printf(({ level, message, timestamp: ts, stack, ...meta }) => {
    const metaStr = Object.keys(meta).length ? `\n${JSON.stringify(meta, null, 2)}` : '';
    return stack
      ? `[${ts}] ${level}: ${message}\n${stack}${metaStr}`
      : `[${ts}] ${level}: ${message}${metaStr}`;
  })
);

/** Structured JSON format for file storage and production */
const jsonFileFormat = combine(
  timestamp(),
  errors({ stack: true }),
  splat(),
  json()
);

// ─────────────────────────────────────────────────────────────────────────────
// Transport configuration
// ─────────────────────────────────────────────────────────────────────────────

const isProd = process.env.NODE_ENV === 'production';

const loggerTransports = [
  // ── Console ─────────────────────────────────────────────────────────────
  new transports.Console({
    format: isProd ? jsonFileFormat : devConsoleFormat,
    level:  isProd ? 'warn' : 'debug',
  }),

  // ── Error log (errors only) ─────────────────────────────────────────────
  new transports.File({
    filename: path.join(logsDir, 'error.log'),
    level:    'error',
    format:   jsonFileFormat,
    maxsize:  10 * 1024 * 1024, // 10 MB
    maxFiles: 5,
    tailable: true,
  }),

  // ── Combined log (all levels) ───────────────────────────────────────────
  new transports.File({
    filename: path.join(logsDir, 'combined.log'),
    level:    isProd ? 'warn' : 'debug',
    format:   jsonFileFormat,
    maxsize:  20 * 1024 * 1024, // 20 MB
    maxFiles: 10,
    tailable: true,
  }),
];

// ─────────────────────────────────────────────────────────────────────────────
// Logger instance
// ─────────────────────────────────────────────────────────────────────────────

const logger = createLogger({
  level:          process.env.LOG_LEVEL || (isProd ? 'warn' : 'debug'),
  defaultMeta:    { service: 'electaguide-api' },
  transports:     loggerTransports,
  exceptionHandlers: [
    new transports.File({ filename: path.join(logsDir, 'exceptions.log'), format: jsonFileFormat }),
  ],
  rejectionHandlers: [
    new transports.File({ filename: path.join(logsDir, 'rejections.log'), format: jsonFileFormat }),
  ],
  exitOnError: false,
});

// ── Add `http` level for Morgan stream ────────────────────────────────────
logger.http = (message) => logger.log('http', message);

// ── Morgan stream adapter ─────────────────────────────────────────────────
logger.morganStream = {
  write: (message) => logger.http(message.trim()),
};

// ─────────────────────────────────────────────────────────────────────────────
// Export
// ─────────────────────────────────────────────────────────────────────────────

module.exports = logger;
