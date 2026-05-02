/**
 * ElectaGuide — Validation Middleware
 * express-validator rule sets + unified error handler.
 * @module middleware/validation
 */

'use strict';

const { body, query, validationResult } = require('express-validator');

// ─────────────────────────────────────────────────────────────────────────────
// Shared custom validators
// ─────────────────────────────────────────────────────────────────────────────

const PASSWORD_REGEX = /^(?=.*[A-Z])(?=.*\d).{8,}$/;
const UUID_REGEX     = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

// ─────────────────────────────────────────────────────────────────────────────
// handleValidationErrors — run after any rule set
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Middleware that checks express-validator results and returns 422 if invalid.
 * Always call this as the LAST item in a validator chain.
 *
 * @param {import('express').Request}  req
 * @param {import('express').Response} res
 * @param {import('express').NextFunction} next
 */
const handleValidationErrors = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(422).json({
      success: false,
      error:   'Validation failed',
      details: errors.array().map(({ path, msg, value }) => ({
        field:   path,
        message: msg,
        // Never echo back passwords
        received: path === 'password' ? '[REDACTED]' : value,
      })),
    });
  }
  return next();
};

// ─────────────────────────────────────────────────────────────────────────────
// validateRegister
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Rules: email, password (≥8 chars, 1 uppercase, 1 digit), name (2–80 chars).
 */
const validateRegister = [
  body('email')
    .trim()
    .toLowerCase()
    .isEmail()
    .withMessage('A valid email address is required')
    .normalizeEmail(),

  body('password')
    .isLength({ min: 8 })
    .withMessage('Password must be at least 8 characters')
    .matches(PASSWORD_REGEX)
    .withMessage('Password must contain at least 1 uppercase letter and 1 number'),

  body('name')
    .trim()
    .isLength({ min: 2, max: 80 })
    .withMessage('Name must be between 2 and 80 characters')
    .escape(),

  handleValidationErrors,
];

// ─────────────────────────────────────────────────────────────────────────────
// validateLogin
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Rules: email, password (non-empty).
 */
const validateLogin = [
  body('email')
    .trim()
    .toLowerCase()
    .isEmail()
    .withMessage('A valid email address is required')
    .normalizeEmail(),

  body('password')
    .notEmpty()
    .withMessage('Password is required'),

  handleValidationErrors,
];

// ─────────────────────────────────────────────────────────────────────────────
// validateChatMessage
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Rules: content (1–1000 chars), sessionId (optional, valid UUID v4).
 */
const validateChatMessage = [
  body('content')
    .trim()
    .isLength({ min: 1, max: 1000 })
    .withMessage('Message must be between 1 and 1000 characters'),

  body('sessionId')
    .optional({ nullable: true, checkFalsy: true })
    .matches(UUID_REGEX)
    .withMessage('sessionId must be a valid UUID v4'),

  body('country')
    .optional({ nullable: true, checkFalsy: true })
    .isString()
    .trim()
    .isLength({ max: 80 })
    .withMessage('country must be a string up to 80 characters'),

  body('language')
    .optional({ nullable: true, checkFalsy: true })
    .isIn(['en', 'es', 'fr', 'hi', 'ar'])
    .withMessage('language must be one of: en, es, fr, hi, ar'),

  handleValidationErrors,
];

// ─────────────────────────────────────────────────────────────────────────────
// validateElectionQuery
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Rules: country (optional string), electionType (optional enum).
 */
const validateElectionQuery = [
  query('country')
    .optional({ nullable: true, checkFalsy: true })
    .isString()
    .trim()
    .isLength({ max: 80 })
    .withMessage('country must be a string up to 80 characters'),

  query('electionType')
    .optional({ nullable: true, checkFalsy: true })
    .isIn(['general', 'primary', 'local', 'referendum', 'by-election', 'other'])
    .withMessage('Invalid electionType value'),

  query('page')
    .optional()
    .isInt({ min: 1 })
    .withMessage('page must be a positive integer')
    .toInt(),

  query('limit')
    .optional()
    .isInt({ min: 1, max: 100 })
    .withMessage('limit must be an integer between 1 and 100')
    .toInt(),

  query('year')
    .optional()
    .isInt({ min: 1900, max: 2200 })
    .withMessage('year must be a valid 4-digit year')
    .toInt(),

  handleValidationErrors,
];

// ─────────────────────────────────────────────────────────────────────────────
// validatePreferences
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Rules for PATCH /preferences endpoint.
 */
const validatePreferences = [
  body('country')
    .optional({ nullable: true })
    .isString()
    .trim()
    .isLength({ max: 80 })
    .withMessage('country must be a string up to 80 characters'),

  body('state')
    .optional({ nullable: true })
    .isString()
    .trim()
    .isLength({ max: 80 })
    .withMessage('state must be a string up to 80 characters'),

  body('language')
    .optional()
    .isIn(['en', 'es', 'fr', 'hi', 'ar'])
    .withMessage('language must be one of: en, es, fr, hi, ar'),

  body('theme')
    .optional()
    .isIn(['light', 'dark', 'system'])
    .withMessage('theme must be one of: light, dark, system'),

  body('notifications')
    .optional()
    .isBoolean()
    .withMessage('notifications must be a boolean')
    .toBoolean(),

  handleValidationErrors,
];

// ─────────────────────────────────────────────────────────────────────────────
// Export
// ─────────────────────────────────────────────────────────────────────────────

module.exports = {
  validateRegister,
  validateLogin,
  validateChatMessage,
  validateElectionQuery,
  validatePreferences,
  handleValidationErrors,
};
