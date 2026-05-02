/**
 * ElectaGuide — express-validator Result Middleware
 * Checks for validation errors and returns 422 if any exist.
 *
 * @module middleware/validate
 */

'use strict';

const { validationResult } = require('express-validator');

/**
 * @param {import('express').Request} req
 * @param {import('express').Response} res
 * @param {import('express').NextFunction} next
 */
function validate(req, res, next) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(422).json({
      success: false,
      error:   'Validation failed',
      details: errors.array().map(({ path, msg }) => ({ field: path, message: msg })),
    });
  }
  return next();
}

module.exports = validate;
