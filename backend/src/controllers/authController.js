/**
 * ElectaGuide — Auth Controller
 * Handles Google OAuth callback, token refresh, logout,
 * current user retrieval, and preferences update.
 * @module controllers/authController
 */

'use strict';

const User   = require('../models/User');
const logger = require('../utils/logger');
const { AppError } = require('../middleware/errorHandler');

// ─────────────────────────────────────────────────────────────────────────────
// Cookie helper
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Set the refresh token in a secure httpOnly cookie.
 * @param {import('express').Response} res
 * @param {string} token
 */
function setRefreshCookie(res, token) {
  res.cookie('refreshToken', token, {
    httpOnly: true,                                          // Not accessible via JS
    secure:   process.env.NODE_ENV === 'production',         // HTTPS only in prod
    sameSite: process.env.NODE_ENV === 'production' ? 'None' : 'Lax',
    maxAge:   30 * 24 * 60 * 60 * 1000,                      // 30 days
    path:     '/',
  });
}

/**
 * Clear the refresh token cookie.
 * @param {import('express').Response} res
 */
function clearRefreshCookie(res) {
  res.clearCookie('refreshToken', {
    httpOnly: true,
    secure:   process.env.NODE_ENV === 'production',
    sameSite: process.env.NODE_ENV === 'production' ? 'None' : 'Lax',
    path:     '/',
  });
}

// ─────────────────────────────────────────────────────────────────────────────
// Controllers
// ─────────────────────────────────────────────────────────────────────────────

/**
 * GET /api/auth/google/callback
 * Called by Passport after successful Google OAuth.
 * Generates JWT + refresh token, sets cookie, redirects to frontend.
 */
const googleOAuthCallback = async (req, res, next) => {
  try {
    const user = req.user; // set by Passport GoogleStrategy
    if (!user) {
      throw new AppError('Google authentication failed.', 401);
    }

    const accessToken  = user.generateJWT();
    const refreshToken = user.generateRefreshToken();

    // Persist hashed refresh token for rotation validation
    await User.findByIdAndUpdate(user._id, { refreshToken });
    setRefreshCookie(res, refreshToken);

    logger.info(`Google OAuth success: user=${user._id} email=${user.email}`);

    const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:5173';
    // Pass access token in URL fragment — never in querystring (not logged by servers)
    return res.redirect(`${frontendUrl}/auth/callback#token=${accessToken}`);
  } catch (err) {
    logger.error('googleOAuthCallback error:', err);
    return next(err);
  }
};

/**
 * POST /api/auth/refresh
 * Validates refresh token from httpOnly cookie, issues new access token.
 * Implements refresh token rotation (new refresh token on each use).
 * Middleware `authenticateRefreshToken` must run before this.
 */
const refreshToken = async (req, res, next) => {
  try {
    const user = req.user; // attached by authenticateRefreshToken middleware

    const newAccessToken  = user.generateJWT();
    const newRefreshToken = user.generateRefreshToken();

    // Rotate refresh token
    await User.findByIdAndUpdate(user._id, { refreshToken: newRefreshToken });
    setRefreshCookie(res, newRefreshToken);

    return res.status(200).json({
      success:     true,
      accessToken: newAccessToken,
    });
  } catch (err) {
    return next(err);
  }
};

/**
 * POST /api/auth/logout
 * Clears refresh token from DB and removes the cookie.
 * `authenticateJWT` middleware must run before this.
 */
const logout = async (req, res, next) => {
  try {
    await User.findByIdAndUpdate(req.user._id, { refreshToken: null });
    clearRefreshCookie(res);

    logger.info(`User logged out: ${req.user._id}`);
    return res.status(200).json({ success: true, message: 'Logged out successfully.' });
  } catch (err) {
    return next(err);
  }
};

/**
 * GET /api/auth/me
 * Returns the authenticated user's safe profile.
 * `authenticateJWT` middleware must run before this.
 */
const getMe = async (req, res, next) => {
  try {
    // Re-fetch to get latest data (req.user might be slightly stale)
    const user = await User.findById(req.user._id);
    if (!user) throw new AppError('User not found.', 404);

    return res.status(200).json({
      success: true,
      data:    { user: user.toSafeObject() },
    });
  } catch (err) {
    return next(err);
  }
};

/**
 * PATCH /api/auth/preferences
 * Update the authenticated user's preferences object.
 * Input already validated by `validatePreferences` middleware.
 */
const updatePreferences = async (req, res, next) => {
  try {
    const { country, state, language, theme, notifications } = req.body;

    // Build partial update — only set fields that were provided
    const prefUpdates = {};
    if (country       !== undefined) prefUpdates['preferences.country']       = country;
    if (state         !== undefined) prefUpdates['preferences.state']         = state;
    if (language      !== undefined) prefUpdates['preferences.language']      = language;
    if (theme         !== undefined) prefUpdates['preferences.theme']         = theme;
    if (notifications !== undefined) prefUpdates['preferences.notifications'] = notifications;

    if (Object.keys(prefUpdates).length === 0) {
      throw new AppError('No preference fields provided.', 400);
    }

    const updatedUser = await User.findByIdAndUpdate(
      req.user._id,
      { $set: prefUpdates },
      { new: true, runValidators: true }
    );

    if (!updatedUser) throw new AppError('User not found.', 404);

    logger.info(`Preferences updated for user ${req.user._id}`);
    return res.status(200).json({
      success: true,
      data:    { preferences: updatedUser.preferences },
    });
  } catch (err) {
    return next(err);
  }
};

// ─────────────────────────────────────────────────────────────────────────────
// Export
// ─────────────────────────────────────────────────────────────────────────────

module.exports = {
  googleOAuthCallback,
  refreshToken,
  logout,
  getMe,
  updatePreferences,
};
