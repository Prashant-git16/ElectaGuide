/**
 * ElectaGuide — Auth Routes
 *
 * GET   /api/auth/google                → Initiate Google OAuth (with Calendar scope)
 * GET   /api/auth/google/callback       → Google OAuth callback → set cookie → redirect
 * POST  /api/auth/refresh               → Rotate refresh token → return new access token
 * POST  /api/auth/logout                → Clear tokens → 200
 * GET   /api/auth/me                    → Return current user's safe profile
 * PATCH /api/auth/preferences           → Update user preferences
 *
 * @module routes/auth
 */

'use strict';

const express  = require('express');
const passport = require('../services/passportService');

const {
  googleOAuthCallback,
  refreshToken,
  logout,
  getMe,
  updatePreferences,
} = require('../controllers/authController');

const { authenticateJWT, authenticateRefreshToken } = require('../middleware/auth');
const { validatePreferences }                        = require('../middleware/validation');
const { authLimiter }                                = require('../middleware/rateLimiter');

const router = express.Router();

// ─────────────────────────────────────────────────────────────────────────────
// Google OAuth Flow
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Kick off Google OAuth.
 * Scopes include Calendar so the user only grants permissions once.
 */
router.get(
  '/google',
  passport.authenticate('google', {
    session: false,
    scope: [
      'profile',
      'email',
      'https://www.googleapis.com/auth/calendar',
    ],
    accessType: 'offline',  // Request refresh token from Google
    prompt:     'consent',  // Force consent screen to get refresh_token every time
  })
);

/**
 * Google redirects here after user consents.
 * Passport calls GoogleStrategy → findOrCreate → attaches user to req.user.
 * Controller then issues JWTs and redirects to the frontend.
 */
router.get(
  '/google/callback',
  passport.authenticate('google', {
    session:          false,
    failureRedirect:  `${process.env.FRONTEND_URL || 'http://localhost:5173'}/login?error=oauth_failed`,
  }),
  googleOAuthCallback
);

// ─────────────────────────────────────────────────────────────────────────────
// Token Management
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Exchange a valid refresh-token cookie for a new access token.
 * Does NOT require authenticateJWT — uses its own middleware.
 */
router.post('/refresh', authenticateRefreshToken, refreshToken);

/**
 * Logout: invalidate refresh token in DB and clear cookie.
 */
router.post('/logout', authenticateJWT, logout);

// ─────────────────────────────────────────────────────────────────────────────
// User Session
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Return the current authenticated user's safe profile.
 */
router.get('/me', authenticateJWT, getMe);

/**
 * Update user preferences (country, language, theme, notifications …).
 */
router.patch(
  '/preferences',
  authenticateJWT,
  validatePreferences,  // contains handleValidationErrors
  updatePreferences
);

// ─────────────────────────────────────────────────────────────────────────────
// Export
// ─────────────────────────────────────────────────────────────────────────────

module.exports = router;
