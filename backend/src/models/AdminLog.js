/**
 * ElectaGuide — AdminLog Model
 * Immutable audit trail for all administrative actions.
 * Records are never updated or deleted — append-only.
 * @module models/AdminLog
 */

'use strict';

const mongoose = require('mongoose');

const adminLogSchema = new mongoose.Schema(
  {
    // Who performed the action
    adminId: {
      type:     mongoose.Schema.Types.ObjectId,
      ref:      'User',
      required: true,
      index:    true,
    },

    // What action was taken (e.g. 'USER_DELETED', 'ELECTION_CREATED', 'ROLE_CHANGED')
    action: {
      type:      String,
      required:  true,
      uppercase: true,
      trim:      true,
      maxlength: 100,
      index:     true,
    },

    // What type of resource was affected
    targetType: {
      type:    String,
      enum:    ['User', 'Election', 'ChatSession', 'System', 'Other'],
      default: 'Other',
    },

    // ID of the affected resource (flexible — could be any model's _id)
    targetId: {
      type:    String,
      default: null,
    },

    // Arbitrary structured metadata about the action
    details: {
      type:    mongoose.Schema.Types.Mixed,
      default: {},
    },

    // Request context
    ip: {
      type:    String,
      default: 'unknown',
      maxlength: 45, // IPv6 max length
    },

    // Timestamp is stored explicitly (not via timestamps option)
    // so that it remains 100% immutable and never auto-updated.
    timestamp: {
      type:     Date,
      default:  Date.now,
      immutable: true,
      index:    true,
    },
  },
  {
    // Do NOT enable timestamps — we use our own immutable `timestamp` field
    timestamps: false,
    // Prevent accidental updates to log entries
    strict: true,
  }
);

// ─────────────────────────────────────────────────────────────────────────────
// Indexes
// ─────────────────────────────────────────────────────────────────────────────

adminLogSchema.index({ adminId: 1, timestamp: -1 });
adminLogSchema.index({ targetType: 1, targetId: 1 });
adminLogSchema.index({ action: 1, timestamp: -1 });

// ─────────────────────────────────────────────────────────────────────────────
// Guard against updates (audit logs must be immutable)
// ─────────────────────────────────────────────────────────────────────────────

adminLogSchema.pre(['updateOne', 'findOneAndUpdate', 'updateMany'], function (next) {
  next(new Error('AdminLog entries are immutable and cannot be updated.'));
});

// ─────────────────────────────────────────────────────────────────────────────
// Static Helper
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Create a log entry (shorthand for common use in controllers).
 * @param {object} params
 * @param {mongoose.Types.ObjectId} params.adminId
 * @param {string}  params.action
 * @param {string}  [params.targetType='Other']
 * @param {string}  [params.targetId]
 * @param {object}  [params.details={}]
 * @param {string}  [params.ip='unknown']
 * @returns {Promise<mongoose.Document>}
 */
adminLogSchema.statics.log = function ({
  adminId,
  action,
  targetType = 'Other',
  targetId   = null,
  details    = {},
  ip         = 'unknown',
}) {
  return this.create({ adminId, action, targetType, targetId: String(targetId), details, ip });
};

// ─────────────────────────────────────────────────────────────────────────────
// Export
// ─────────────────────────────────────────────────────────────────────────────

module.exports = mongoose.model('AdminLog', adminLogSchema);
