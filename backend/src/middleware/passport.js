/**
 * ElectaGuide — Passport.js Strategy Configuration
 * Configures Google OAuth 2.0 and JWT strategies.
 *
 * @module middleware/passport
 */

'use strict';

const passportJwt     = require('passport-jwt');
const passportGoogle  = require('passport-google-oauth20');

const { Strategy: JwtStrategy, ExtractJwt } = passportJwt;
const GoogleStrategy = passportGoogle.Strategy;

// ── Lazy-load User model to avoid circular dependency issues ───────────────
let User;
function getUser() {
  if (!User) User = require('../models/User');
  return User;
}

/**
 * Register Passport strategies on the provided passport instance.
 * @param {import('passport')} passport - Passport instance.
 */
module.exports = function configurePassport(passport) {

  // ── JWT Strategy ───────────────────────────────────────────────────────
  passport.use(
    new JwtStrategy(
      {
        jwtFromRequest: ExtractJwt.fromExtractors([
          // 1. Try Authorization: Bearer <token> header
          ExtractJwt.fromAuthHeaderAsBearerToken(),
          // 2. Fall back to httpOnly cookie
          (req) => req?.cookies?.accessToken ?? null,
        ]),
        secretOrKey: process.env.JWT_SECRET,
        issuer:      'electaguide-api',
        audience:    'electaguide-client',
      },
      async (jwtPayload, done) => {
        try {
          const UserModel = getUser();
          const user = await UserModel.findById(jwtPayload.sub).select('-password -refreshToken');

          if (!user) return done(null, false, { message: 'User not found' });
          if (user.isDeactivated) return done(null, false, { message: 'Account deactivated' });

          return done(null, user);
        } catch (err) {
          return done(err, false);
        }
      }
    )
  );

  // ── Google OAuth 2.0 Strategy ──────────────────────────────────────────
  passport.use(
    new GoogleStrategy(
      {
        clientID:     process.env.GOOGLE_CLIENT_ID,
        clientSecret: process.env.GOOGLE_CLIENT_SECRET,
        callbackURL:  process.env.GOOGLE_CALLBACK_URL,
        scope:        ['profile', 'email'],
      },
      async (accessToken, refreshToken, profile, done) => {
        try {
          const UserModel = getUser();

          // Upsert: find by Google ID or email
          let user = await UserModel.findOne({
            $or: [
              { googleId: profile.id },
              { email: profile.emails?.[0]?.value },
            ],
          });

          if (user) {
            // Link Google ID if signing in via email for the first time
            if (!user.googleId) {
              user.googleId = profile.id;
              user.avatar   = user.avatar || profile.photos?.[0]?.value;
              await user.save();
            }
            return done(null, user);
          }

          // Create new user from Google profile
          user = await UserModel.create({
            googleId:    profile.id,
            email:       profile.emails?.[0]?.value,
            displayName: profile.displayName,
            firstName:   profile.name?.givenName,
            lastName:    profile.name?.familyName,
            avatar:      profile.photos?.[0]?.value,
            isVerified:  true, // Google accounts are pre-verified
            authProvider: 'google',
          });

          return done(null, user);
        } catch (err) {
          return done(err, false);
        }
      }
    )
  );

  // No session serialization (JWT-stateless)
  passport.serializeUser((user, done) => done(null, user.id));
  passport.deserializeUser(async (id, done) => {
    try {
      const UserModel = getUser();
      const user = await UserModel.findById(id).select('-password -refreshToken');
      done(null, user);
    } catch (err) {
      done(err, null);
    }
  });
};
