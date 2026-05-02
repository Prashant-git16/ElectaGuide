/**
 * ElectaGuide — User Model
 * @module models/User
 */

'use strict';

const mongoose  = require('mongoose');
const bcrypt    = require('bcryptjs');
const jwt       = require('jsonwebtoken');
const { v4: uuidv4 } = require('uuid');

const BCRYPT_ROUNDS = 12;

// ─────────────────────────────────────────────────────────────────────────────
// Sub-schemas
// ─────────────────────────────────────────────────────────────────────────────

const preferencesSchema = new mongoose.Schema(
  {
    country:       { type: String, default: null, maxlength: 80 },
    state:         { type: String, default: null, maxlength: 80 },
    language:      { type: String, default: 'en', enum: ['en', 'es', 'fr', 'hi', 'ar'] },
    theme:         { type: String, default: 'system', enum: ['light', 'dark', 'system'] },
    notifications: { type: Boolean, default: true },
  },
  { _id: false }
);

const votingChecklistItemSchema = new mongoose.Schema(
  {
    stepId:      { type: String, required: true },
    completed:   { type: Boolean, default: false },
    completedAt: { type: Date, default: null },
  },
  { _id: false }
);

const searchHistoryItemSchema = new mongoose.Schema(
  {
    query:     { type: String, required: true, maxlength: 200 },
    timestamp: { type: Date, default: Date.now },
  },
  { _id: false }
);

const loginHistoryItemSchema = new mongoose.Schema(
  {
    ip:        { type: String, default: 'unknown' },
    userAgent: { type: String, default: 'unknown', maxlength: 500 },
    timestamp: { type: Date, default: Date.now },
  },
  { _id: false }
);

// ─────────────────────────────────────────────────────────────────────────────
// Main Schema
// ─────────────────────────────────────────────────────────────────────────────

const userSchema = new mongoose.Schema(
  {
    // ── Identity ──────────────────────────────────────────────────────────
    googleId: {
      type:   String,
      unique: true,
      sparse: true,
    },
    email: {
      type:      String,
      required:  [true, 'Email is required'],
      unique:    true,
      lowercase: true,
      trim:      true,
      match:     [/^\S+@\S+\.\S+$/, 'Invalid email address'],
    },
    password: {
      type:   String,
      select: false, // Never returned by default
      minlength: [8, 'Password must be at least 8 characters'],
    },
    name: {
      type:     String,
      required: [true, 'Name is required'],
      trim:     true,
      maxlength: [80, 'Name cannot exceed 80 characters'],
    },
    avatar: {
      type:    String,
      default: null,
    },

    // ── Role & Status ─────────────────────────────────────────────────────
    role: {
      type:    String,
      enum:    ['user', 'admin'],
      default: 'user',
    },
    isVerified: { type: Boolean, default: false },
    isActive:   { type: Boolean, default: true  },

    // ── Auth Tokens (stored hashed for refresh invalidation) ───────────────
    refreshToken: {
      type:   String,
      select: false,
    },

    // ── User Content ──────────────────────────────────────────────────────
    preferences: {
      type:    preferencesSchema,
      default: () => ({}),
    },
    savedElections: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref:  'Election',
      },
    ],
    votingChecklist: {
      type:    [votingChecklistItemSchema],
      default: [],
    },
    searchHistory: {
      type:    [searchHistoryItemSchema],
      default: [],
    },
    loginHistory: {
      type:    [loginHistoryItemSchema],
      default: [],
    },

    // ── Timestamps ────────────────────────────────────────────────────────
    lastLoginAt: { type: Date, default: null },
  },
  {
    timestamps: true, // adds createdAt, updatedAt automatically
    toJSON: {
      virtuals: true,
      transform: (_doc, ret) => {
        delete ret.__v;
        delete ret.password;
        delete ret.refreshToken;
        return ret;
      },
    },
    toObject: { virtuals: true },
  }
);

// ─────────────────────────────────────────────────────────────────────────────
// Indexes (email and googleId are indexed via field-level unique/sparse options)
// ─────────────────────────────────────────────────────────────────────────────

userSchema.index({ role: 1 });
userSchema.index({ isActive: 1 });
userSchema.index({ createdAt: -1 });

// ─────────────────────────────────────────────────────────────────────────────
// Virtuals
// ─────────────────────────────────────────────────────────────────────────────

userSchema.virtual('id').get(function () {
  return this._id.toHexString();
});

// ─────────────────────────────────────────────────────────────────────────────
// Pre-Save Hook — Hash password
// ─────────────────────────────────────────────────────────────────────────────

userSchema.pre('save', async function (next) {
  if (!this.isModified('password') || !this.password) return next();
  try {
    this.password = await bcrypt.hash(this.password, BCRYPT_ROUNDS);
    return next();
  } catch (err) {
    return next(err);
  }
});

// ─────────────────────────────────────────────────────────────────────────────
// Instance Methods
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Compare a plain-text candidate password with the stored hash.
 * @param {string} candidatePassword
 * @returns {Promise<boolean>}
 */
userSchema.methods.comparePassword = async function (candidatePassword) {
  if (!this.password) return false;
  return bcrypt.compare(candidatePassword, this.password);
};

/**
 * Generate a short-lived JWT access token.
 * @returns {string}
 */
userSchema.methods.generateJWT = function () {
  return jwt.sign(
    {
      sub:   this._id.toString(),
      email: this.email,
      role:  this.role,
    },
    process.env.JWT_SECRET,
    {
      expiresIn: process.env.JWT_EXPIRES_IN || '7d',
      issuer:    'electaguide-api',
      audience:  'electaguide-client',
      jwtid:     uuidv4(),
    }
  );
};

/**
 * Generate a long-lived refresh token.
 * @returns {string}
 */
userSchema.methods.generateRefreshToken = function () {
  return jwt.sign(
    { sub: this._id.toString() },
    process.env.REFRESH_TOKEN_SECRET,
    {
      expiresIn: '30d',
      issuer:    'electaguide-api',
      audience:  'electaguide-client',
    }
  );
};

/**
 * Return a safe user object — strips all sensitive fields.
 * @returns {object}
 */
userSchema.methods.toSafeObject = function () {
  return {
    id:             this._id,
    name:           this.name,
    email:          this.email,
    avatar:         this.avatar,
    role:           this.role,
    isVerified:     this.isVerified,
    isActive:       this.isActive,
    preferences:    this.preferences,
    savedElections: this.savedElections,
    votingChecklist:this.votingChecklist,
    lastLoginAt:    this.lastLoginAt,
    createdAt:      this.createdAt,
    updatedAt:      this.updatedAt,
  };
};

// ─────────────────────────────────────────────────────────────────────────────
// Static Methods
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Find an active user by email (with password field included for auth).
 * @param {string} email
 * @returns {Promise<mongoose.Document|null>}
 */
userSchema.statics.findByEmail = function (email) {
  return this.findOne({ email: email.toLowerCase().trim(), isActive: true }).select('+password');
};

/**
 * Retrieve all active users with optional pagination.
 * @param {object} [opts]
 * @param {number} [opts.page=1]
 * @param {number} [opts.limit=50]
 * @returns {Promise<{users: mongoose.Document[], total: number}>}
 */
userSchema.statics.findActiveUsers = async function ({ page = 1, limit = 50 } = {}) {
  const skip = (page - 1) * limit;
  const [users, total] = await Promise.all([
    this.find({ isActive: true }).sort({ createdAt: -1 }).skip(skip).limit(limit),
    this.countDocuments({ isActive: true }),
  ]);
  return { users, total };
};

// ─────────────────────────────────────────────────────────────────────────────
// Export
// ─────────────────────────────────────────────────────────────────────────────

module.exports = mongoose.model('User', userSchema);
