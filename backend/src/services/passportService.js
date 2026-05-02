/**
 * ElectaGuide — Passport Service
 * Configures GoogleStrategy and JWT strategy.
 * Handles findOrCreate user on Google OAuth callback.
 * @module services/passportService
 */

'use strict';

const passport        = require('passport');
const { Strategy: GoogleStrategy } = require('passport-google-oauth20');
const { Strategy: JwtStrategy, ExtractJwt } = require('passport-jwt');
const User            = require('../models/User');
const logger          = require('../utils/logger');

// ─────────────────────────────────────────────────────────────────────────────
// JWT Strategy — registered lazily so JWT_SECRET is read at runtime
// ─────────────────────────────────────────────────────────────────────────────

function registerJwtStrategy() {
  passport.use(
    'jwt',
    new JwtStrategy(
      {
        jwtFromRequest: ExtractJwt.fromExtractors([
          // 1. Authorization: Bearer <token>
          ExtractJwt.fromAuthHeaderAsBearerToken(),
          // 2. httpOnly cookie fallback
          (req) => req?.cookies?.accessToken ?? null,
        ]),
        secretOrKey: process.env.JWT_SECRET,
        issuer:      'electaguide-api',
        audience:    'electaguide-client',
      },
      async (payload, done) => {
        try {
          const user = await User.findById(payload.sub).select('-refreshToken');
          if (!user)          return done(null, false, { message: 'User not found.' });
          if (!user.isActive) return done(null, false, { message: 'Account is deactivated.' });
          return done(null, user);
        } catch (err) {
          logger.error('JWT strategy error:', err);
          return done(err, false);
        }
      }
    )
  );
}

// Register immediately if JWT_SECRET is already available (e.g. dotenv loaded before require)
// Otherwise server.js must call passportService.init() after dotenv.config()
if (process.env.JWT_SECRET) {
  registerJwtStrategy();
}

/** Call this from server.js after dotenv.config() to register all strategies. */
passport.initStrategies = function () {
  if (process.env.JWT_SECRET) registerJwtStrategy();
  // GoogleStrategy is self-contained and already registered below at module load
  logger.info('Passport strategies initialized');
};

// ─────────────────────────────────────────────────────────────────────────────
// Google OAuth 2.0 Strategy
// ─────────────────────────────────────────────────────────────────────────────

passport.use(
  'google',
  new GoogleStrategy(
    {
      clientID:     process.env.GOOGLE_CLIENT_ID,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET,
      callbackURL:  process.env.GOOGLE_CALLBACK_URL,
      // Request additional scopes for Calendar integration
      scope: ['profile', 'email', 'https://www.googleapis.com/auth/calendar'],
      passReqToCallback: true,
    },
    async (req, accessToken, refreshToken, profile, done) => {
      try {
        const email     = profile.emails?.[0]?.value;
        const googleId  = profile.id;
        const name      = profile.displayName || `${profile.name?.givenName} ${profile.name?.familyName}`.trim();
        const avatar    = profile.photos?.[0]?.value || null;
        const ip        = req.ip || 'unknown';
        const userAgent = req.headers['user-agent'] || 'unknown';

        if (!email) {
          logger.warn(`Google OAuth: no email in profile for googleId=${googleId}`);
          return done(null, false, { message: 'No email address returned from Google.' });
        }

        // ── FindOrCreate ────────────────────────────────────────────────────
        let user = await User.findOne({
          $or: [{ googleId }, { email }],
        });

        if (user) {
          // ── Existing user: update Google fields & login history ──────────
          const updates = {
            lastLoginAt: new Date(),
            isVerified:  true,
            $push: {
              loginHistory: {
                $each: [{ ip, userAgent, timestamp: new Date() }],
                $slice: -50, // Keep last 50 login entries
              },
            },
          };

          // Link Google account if they previously used email/password
          if (!user.googleId) {
            updates.googleId = googleId;
            logger.info(`Linked Google account to existing user: ${email}`);
          }
          // Update avatar if not already set
          if (!user.avatar && avatar) {
            updates.avatar = avatar;
          }

          await User.findByIdAndUpdate(user._id, updates, { new: false });
          // Re-fetch clean user
          user = await User.findById(user._id);

          logger.info(`Google OAuth login: ${email} (existing user)`);
        } else {
          // ── New user: create account ─────────────────────────────────────
          user = await User.create({
            googleId,
            email,
            name,
            avatar,
            isVerified:  true,
            isActive:    true,
            lastLoginAt: new Date(),
            loginHistory: [{ ip, userAgent, timestamp: new Date() }],
          });
          logger.info(`Google OAuth: new user created — ${email}`);
        }

        return done(null, user);
      } catch (err) {
        logger.error('Google OAuth strategy error:', err);
        return done(err, false);
      }
    }
  )
);

// ─────────────────────────────────────────────────────────────────────────────
// Session serialization (not used — JWT is stateless, but Passport needs these)
// ─────────────────────────────────────────────────────────────────────────────

passport.serializeUser((user, done) => done(null, user._id.toString()));

passport.deserializeUser(async (id, done) => {
  try {
    const user = await User.findById(id);
    done(null, user);
  } catch (err) {
    done(err, null);
  }
});

// ─────────────────────────────────────────────────────────────────────────────
// Export the configured passport instance
// ─────────────────────────────────────────────────────────────────────────────

module.exports = passport;
