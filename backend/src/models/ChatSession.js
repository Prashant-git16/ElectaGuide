/**
 * ElectaGuide — ChatSession Model
 * Persists Gemini AI conversation sessions per user.
 * @module models/ChatSession
 */

'use strict';

const mongoose      = require('mongoose');
const { v4: uuidv4 } = require('uuid');

// ─────────────────────────────────────────────────────────────────────────────
// Sub-schema: Message
// ─────────────────────────────────────────────────────────────────────────────

const messageSchema = new mongoose.Schema(
  {
    role: {
      type:     String,
      required: true,
      enum:     ['user', 'assistant', 'system'],
    },
    content: {
      type:      String,
      required:  true,
      maxlength: [4000, 'Message content cannot exceed 4000 characters'],
    },
    timestamp: {
      type:    Date,
      default: Date.now,
    },
    tokens: {
      type:    Number,
      default: 0,
      min:     0,
    },
  },
  { _id: true }
);

// ─────────────────────────────────────────────────────────────────────────────
// Sub-schema: Context
// ─────────────────────────────────────────────────────────────────────────────

const contextSchema = new mongoose.Schema(
  {
    country: { type: String, default: null, maxlength: 80 },
    topic:   { type: String, default: null, maxlength: 100 },
  },
  { _id: false }
);

// ─────────────────────────────────────────────────────────────────────────────
// Main Schema
// ─────────────────────────────────────────────────────────────────────────────

const chatSessionSchema = new mongoose.Schema(
  {
    userId: {
      type:     mongoose.Schema.Types.ObjectId,
      ref:      'User',
      required: true,
      index:    true,
    },
    sessionId: {
      type:    String,
      default: () => uuidv4(),
      unique:  true,
    },
    title: {
      type:    String,
      default: 'New Conversation',
      maxlength: 150,
    },
    messages: {
      type:    [messageSchema],
      default: [],
    },
    context: {
      type:    contextSchema,
      default: () => ({}),
    },
    totalTokens: {
      type:    Number,
      default: 0,
      min:     0,
    },
    isActive: {
      type:    Boolean,
      default: true,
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

chatSessionSchema.index({ userId: 1, createdAt: -1 });
chatSessionSchema.index({ sessionId: 1 }, { unique: true });
chatSessionSchema.index({ userId: 1, isActive: 1 });

// ─────────────────────────────────────────────────────────────────────────────
// Instance Methods
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Append a new message to the session and update token count.
 * @param {object} params
 * @param {'user'|'assistant'|'system'} params.role
 * @param {string} params.content
 * @param {number} [params.tokens=0]
 * @returns {Promise<mongoose.Document>} Updated session
 */
chatSessionSchema.methods.addMessage = async function ({ role, content, tokens = 0 }) {
  this.messages.push({ role, content, tokens });
  this.totalTokens += tokens;
  return this.save();
};

/**
 * Return the last N messages formatted for Gemini API history.
 * Filters out system messages (Gemini does not accept them in history).
 * @param {number} [n=10] - Number of recent messages to return.
 * @returns {{ role: 'user'|'model', parts: [{text: string}] }[]}
 */
chatSessionSchema.methods.getHistory = function (n = 10) {
  return this.messages
    .filter((m) => m.role !== 'system')
    .slice(-n)
    .map((m) => ({
      role:  m.role === 'assistant' ? 'model' : 'user',
      parts: [{ text: m.content }],
    }));
};

/**
 * Auto-generate a conversation title from the first user message.
 * Truncates to 60 characters.
 * @returns {Promise<void>}
 */
chatSessionSchema.methods.generateTitle = async function () {
  const firstUserMsg = this.messages.find((m) => m.role === 'user');
  if (!firstUserMsg) return;

  const raw   = firstUserMsg.content.trim();
  const title = raw.length > 60 ? `${raw.substring(0, 57)}…` : raw;

  if (this.title === 'New Conversation') {
    this.title = title;
    await this.save();
  }
};

// ─────────────────────────────────────────────────────────────────────────────
// Export
// ─────────────────────────────────────────────────────────────────────────────

module.exports = mongoose.model('ChatSession', chatSessionSchema);
