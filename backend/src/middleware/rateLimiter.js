/**
 * ElectaGuide — Rate Limiter Middleware
 * Three tiers of rate limiting: general, auth, and Gemini chat.
 * @module middleware/rateLimiter
 */

'use strict';

const rateLimit = require('express-rate-limit');
const logger    = require('../utils/logger');

// ─────────────────────────────────────────────────────────────────────────────
// Shared handler — logs every rate-limit hit
// ─────────────────────────────────────────────────────────────────────────────

function onLimitReached(req, res, options) {
  logger.warn(
    `Rate limit [${options._name}] exceeded: IP=${req.ip} ` +
    `user=${req.user?._id || 'anonymous'} path=${req.originalUrl}`
  );
  res.status(429).json({
    success:     false,
    error:       options.message,
    retryAfter:  Math.ceil(options.windowMs / 1000),
    timestamp:   new Date().toISOString(),
  });
}

// ─────────────────────────────────────────────────────────────────────────────
// General Limiter — 100 requests per 15 minutes
// ─────────────────────────────────────────────────────────────────────────────

const generalLimiter = rateLimit({
  windowMs:        (Number(process.env.RATE_LIMIT_WINDOW_MS) || 15) * 60 * 1000,
  max:              Number(process.env.RATE_LIMIT_MAX)              || 100,
  standardHeaders:  true,   // Return rate limit info in RateLimit-* headers
  legacyHeaders:    false,  // Disable X-RateLimit-* headers
  message:          'Too many requests. Please try again in 15 minutes.',
  keyGenerator:     (req) => req.ip,
  handler:          (req, res, next, options) => {
    options._name = 'general';
    onLimitReached(req, res, options);
  },
});

// ─────────────────────────────────────────────────────────────────────────────
// Auth Limiter — 5 attempts per 15 minutes (login / register)
// Helps mitigate credential stuffing and brute force attacks.
// ─────────────────────────────────────────────────────────────────────────────

const authLimiter = rateLimit({
  windowMs:        15 * 60 * 1000, // 15 minutes
  max:             5,
  standardHeaders: true,
  legacyHeaders:   false,
  message:         'Too many authentication attempts. Please wait 15 minutes before trying again.',
  keyGenerator:    (req) => req.ip,
  skipSuccessfulRequests: true, // Only count failed attempts
  handler:         (req, res, next, options) => {
    options._name = 'auth';
    onLimitReached(req, res, options);
  },
});

// ─────────────────────────────────────────────────────────────────────────────
// Chat Limiter — 10 messages per minute per user (Gemini API protection)
// Keyed by user ID when authenticated, falls back to IP.
// ─────────────────────────────────────────────────────────────────────────────

const chatLimiter = rateLimit({
  windowMs:        60 * 1000, // 1 minute
  max:             Number(process.env.GEMINI_RATE_LIMIT_PER_MIN) || 10,
  standardHeaders: true,
  legacyHeaders:   false,
  message:         'AI message limit reached (10/min). Please wait a moment before sending another message.',
  // Per-user key: logged-in users get individual budgets, anonymous users share IP budget
  keyGenerator:    (req) => req.user?._id?.toString() || req.ip,
  handler:         (req, res, next, options) => {
    options._name = 'chat';
    onLimitReached(req, res, options);
  },
});

// ─────────────────────────────────────────────────────────────────────────────
// Export
// ─────────────────────────────────────────────────────────────────────────────

module.exports = { generalLimiter, authLimiter, chatLimiter };
