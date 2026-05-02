/**
 * ElectaGuide — Auth Middleware
 * JWT verification, optional auth, and role-based access control.
 * @module middleware/auth
 */

'use strict';

const passport = require('passport');
const jwt      = require('jsonwebtoken');
const User     = require('../models/User');
const logger   = require('../utils/logger');

// ─────────────────────────────────────────────────────────────────────────────
// Helper: extract raw JWT from request
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Try to get a JWT string from:
 *  1. Authorization: Bearer <token>  header
 *  2. accessToken httpOnly cookie
 * @param {import('express').Request} req
 * @returns {string|null}
 */
function extractToken(req) {
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith('Bearer ')) {
    return authHeader.slice(7);
  }
  if (req.cookies?.accessToken) {
    return req.cookies.accessToken;
  }
  return null;
}

// ─────────────────────────────────────────────────────────────────────────────
// authenticateJWT — hard requirement (401 if missing/invalid)
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Require a valid JWT access token.
 * Attaches the full Mongoose User document to req.user on success.
 */
const authenticateJWT = async (req, res, next) => {
  try {
    const token = extractToken(req);

    if (!token) {
      return res.status(401).json({
        success: false,
        error:   'Authentication required. No token provided.',
      });
    }

    let payload;
    try {
      payload = jwt.verify(token, process.env.JWT_SECRET, {
        issuer:   'electaguide-api',
        audience: 'electaguide-client',
      });
    } catch (jwtErr) {
      const message =
        jwtErr.name === 'TokenExpiredError'
          ? 'Session expired. Please log in again.'
          : 'Invalid token. Please log in again.';
      return res.status(401).json({ success: false, error: message });
    }

    // Load user from DB (ensures account not deactivated since token was issued)
    const user = await User.findById(payload.sub).select('-refreshToken');
    if (!user) {
      return res.status(401).json({ success: false, error: 'User not found.' });
    }
    if (!user.isActive) {
      return res.status(403).json({ success: false, error: 'Account has been deactivated.' });
    }

    req.user = user;
    return next();
  } catch (err) {
    logger.error('authenticateJWT error:', err);
    return next(err);
  }
};

// ─────────────────────────────────────────────────────────────────────────────
// authenticateRefreshToken — used on the /refresh endpoint
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Validate the refresh token from the httpOnly cookie.
 * Attaches the User document to req.user on success.
 */
const authenticateRefreshToken = async (req, res, next) => {
  try {
    const token = req.cookies?.refreshToken;

    if (!token) {
      return res.status(401).json({
        success: false,
        error:   'Refresh token not found. Please log in again.',
      });
    }

    let payload;
    try {
      payload = jwt.verify(token, process.env.REFRESH_TOKEN_SECRET, {
        issuer:   'electaguide-api',
        audience: 'electaguide-client',
      });
    } catch {
      return res.status(401).json({
        success: false,
        error:   'Invalid or expired refresh token. Please log in again.',
      });
    }

    // Fetch user and include stored refresh token for rotation validation
    const user = await User.findById(payload.sub).select('+refreshToken');
    if (!user || !user.isActive) {
      return res.status(401).json({ success: false, error: 'User not found or inactive.' });
    }

    // Detect refresh token reuse (rotation attack)
    if (user.refreshToken !== token) {
      logger.warn(`Refresh token reuse detected for user ${user._id} from IP ${req.ip}`);
      // Invalidate all tokens for this user
      await User.findByIdAndUpdate(user._id, { refreshToken: null });
      return res.status(401).json({
        success: false,
        error:   'Refresh token reuse detected. All sessions have been invalidated.',
      });
    }

    req.user = user;
    return next();
  } catch (err) {
    logger.error('authenticateRefreshToken error:', err);
    return next(err);
  }
};

// ─────────────────────────────────────────────────────────────────────────────
// requireRole — RBAC guard (must come after authenticateJWT)
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Factory that returns middleware requiring one of the specified roles.
 * @param {string|string[]} roles - Allowed roles (e.g. 'admin' or ['admin', 'moderator'])
 * @returns {import('express').RequestHandler}
 */
const requireRole = (roles) => (req, res, next) => {
  const allowed = Array.isArray(roles) ? roles : [roles];

  if (!req.user) {
    return res.status(401).json({ success: false, error: 'Authentication required.' });
  }
  if (!allowed.includes(req.user.role)) {
    logger.warn(
      `Access denied: user ${req.user._id} (role: ${req.user.role}) tried to access ${req.originalUrl}`
    );
    return res.status(403).json({
      success: false,
      error:   `Forbidden. Required role: ${allowed.join(' or ')}.`,
    });
  }
  return next();
};

// ─────────────────────────────────────────────────────────────────────────────
// optionalAuth — attaches user if valid token present; never rejects
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Attach the authenticated user to req.user if a valid token is present.
 * Does NOT return 401 if token is missing or invalid — simply continues.
 * Useful for routes that return different data based on auth state.
 */
const optionalAuth = async (req, res, next) => {
  try {
    const token = extractToken(req);
    if (!token) return next();

    let payload;
    try {
      payload = jwt.verify(token, process.env.JWT_SECRET, {
        issuer:   'electaguide-api',
        audience: 'electaguide-client',
      });
    } catch {
      // Token invalid — silently skip
      return next();
    }

    const user = await User.findById(payload.sub).select('-refreshToken');
    if (user && user.isActive) {
      req.user = user;
    }
    return next();
  } catch (err) {
    // Never block the request in optional auth
    logger.warn('optionalAuth non-fatal error:', err.message);
    return next();
  }
};

// ─────────────────────────────────────────────────────────────────────────────
// Export
// ─────────────────────────────────────────────────────────────────────────────

module.exports = {
  authenticateJWT,
  authenticateRefreshToken,
  requireRole,
  optionalAuth,
};
