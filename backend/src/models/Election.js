/**
 * ElectaGuide — Election Model
 * @module models/Election
 */

'use strict';

const mongoose = require('mongoose');

// ─────────────────────────────────────────────────────────────────────────────
// Sub-schemas
// ─────────────────────────────────────────────────────────────────────────────

const phaseSchema = new mongoose.Schema(
  {
    name:        { type: String, required: true, maxlength: 100 },
    startDate:   { type: Date,   required: true },
    endDate:     { type: Date,   required: true },
    description: { type: String, maxlength: 500, default: '' },
    color:       { type: String, default: '#4F46E5', match: /^#[0-9A-Fa-f]{6}$/ },
  },
  { _id: true }
);

const candidateSchema = new mongoose.Schema(
  {
    name:      { type: String, required: true, maxlength: 100 },
    party:     { type: String, default: 'Independent', maxlength: 100 },
    position:  { type: String, maxlength: 100 },
    bio:       { type: String, maxlength: 1000, default: '' },
    imageUrl:  { type: String, default: null },
  },
  { _id: true }
);

// ─────────────────────────────────────────────────────────────────────────────
// Main Schema
// ─────────────────────────────────────────────────────────────────────────────

const electionSchema = new mongoose.Schema(
  {
    // ── Core Info ─────────────────────────────────────────────────────────
    title: {
      type:      String,
      required:  [true, 'Election title is required'],
      trim:      true,
      maxlength: [200, 'Title cannot exceed 200 characters'],
    },
    country: {
      type:     String,
      required: [true, 'Country is required'],
      trim:     true,
      maxlength: 80,
    },
    state: {
      type:    String,
      default: null,
      trim:    true,
      maxlength: 80,
    },
    electionType: {
      type:     String,
      required: true,
      enum:     ['general', 'primary', 'local', 'referendum', 'by-election', 'other'],
      default:  'general',
    },

    // ── Dates ─────────────────────────────────────────────────────────────
    date: {
      type:     Date,
      required: [true, 'Election date is required'],
      index:    true,
    },
    registrationDeadline: {
      type:    Date,
      default: null,
    },

    // ── Details ───────────────────────────────────────────────────────────
    description: {
      type:    String,
      default: '',
      maxlength: [5000, 'Description cannot exceed 5000 characters'],
    },
    officialWebsite: {
      type:  String,
      default: null,
      match: [/^https?:\/\/.+/, 'Must be a valid URL starting with http/https'],
    },
    votingSystem: {
      type:    String,
      default: 'First-past-the-post',
      maxlength: 100,
    },

    // ── Rich Content ──────────────────────────────────────────────────────
    phases:     { type: [phaseSchema],     default: [] },
    candidates: { type: [candidateSchema], default: [] },
    tags:       { type: [String],          default: [] },

    // ── Metadata ──────────────────────────────────────────────────────────
    isActive:   { type: Boolean, default: true  },
    isFeatured: { type: Boolean, default: false },
    viewCount:  { type: Number,  default: 0,    min: 0 },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref:  'User',
      default: null,
    },
  },
  {
    timestamps: true,
    toJSON:   { virtuals: true },
    toObject: { virtuals: true },
  }
);

// ─────────────────────────────────────────────────────────────────────────────
// Indexes
// ─────────────────────────────────────────────────────────────────────────────

electionSchema.index({ country: 1, date: -1 });
electionSchema.index({ electionType: 1 });
electionSchema.index({ isFeatured: 1, date: 1 });
electionSchema.index({ isActive: 1, date: 1 });
electionSchema.index({ tags: 1 });
// Text search index
electionSchema.index({ title: 'text', description: 'text', country: 'text', tags: 'text' });

// ─────────────────────────────────────────────────────────────────────────────
// Virtuals
// ─────────────────────────────────────────────────────────────────────────────

/** Days until the election (negative = in the past). */
electionSchema.virtual('daysUntilElection').get(function () {
  const now = new Date();
  const diff = this.date - now;
  return Math.ceil(diff / (1000 * 60 * 60 * 24));
});

/** True if election date is in the future. */
electionSchema.virtual('isUpcoming').get(function () {
  return this.date > new Date();
});

/** True if election date has passed. */
electionSchema.virtual('isPast').get(function () {
  return this.date < new Date();
});

/**
 * Returns the phase that is currently active (startDate ≤ now ≤ endDate).
 * Returns null if no phase is currently active.
 * @returns {object|null}
 */
electionSchema.virtual('currentPhase').get(function () {
  if (!this.phases?.length) return null;
  const now = new Date();
  return this.phases.find((p) => p.startDate <= now && p.endDate >= now) || null;
});

// ─────────────────────────────────────────────────────────────────────────────
// Instance Methods
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Atomically increment the view counter.
 * @returns {Promise<void>}
 */
electionSchema.methods.incrementViewCount = async function () {
  await this.constructor.findByIdAndUpdate(this._id, { $inc: { viewCount: 1 } });
};

// ─────────────────────────────────────────────────────────────────────────────
// Static Methods
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Find upcoming active elections sorted by nearest date first.
 * @param {number} [limit=10]
 * @returns {Promise<mongoose.Document[]>}
 */
electionSchema.statics.findUpcoming = function (limit = 10) {
  return this.find({ isActive: true, date: { $gte: new Date() } })
    .sort({ date: 1 })
    .limit(limit);
};

/**
 * Find elections for a given country.
 * @param {string} country
 * @param {object} [opts]
 * @param {number} [opts.limit=20]
 * @returns {Promise<mongoose.Document[]>}
 */
electionSchema.statics.findByCountry = function (country, { limit = 20 } = {}) {
  return this.find({ country: new RegExp(country, 'i'), isActive: true })
    .sort({ date: -1 })
    .limit(limit);
};

/**
 * Full-text search across title, description, country, and tags.
 * @param {string} query
 * @param {object} [opts]
 * @param {number} [opts.limit=20]
 * @returns {Promise<mongoose.Document[]>}
 */
electionSchema.statics.search = function (query, { limit = 20 } = {}) {
  return this.find(
    { $text: { $search: query }, isActive: true },
    { score: { $meta: 'textScore' } }
  )
    .sort({ score: { $meta: 'textScore' }, date: -1 })
    .limit(limit);
};

// ─────────────────────────────────────────────────────────────────────────────
// Export
// ─────────────────────────────────────────────────────────────────────────────

module.exports = mongoose.model('Election', electionSchema);
