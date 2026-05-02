/**
 * ElectaGuide — Chat Controller
 * Manages ChatSession lifecycle and routes messages through Gemini AI.
 * @module controllers/chatController
 */

'use strict';

const { v4: uuidv4 } = require('uuid');
const ChatSession    = require('../models/ChatSession');
const geminiService  = require('../services/geminiService');
const logger         = require('../utils/logger');
const { AppError }   = require('../middleware/errorHandler');

/** POST /api/chat/sessions — Create a new chat session */
const createSession = async (req, res, next) => {
  try {
    const { country, topic } = req.body;
    const session = await ChatSession.create({
      userId:    req.user._id,
      sessionId: uuidv4(),
      title:     'New Conversation',
      context: {
        country: country || req.user.preferences?.country || null,
        topic:   topic   || null,
      },
    });
    logger.info(`Chat session created: ${session.sessionId} for user ${req.user._id}`);
    return res.status(201).json({
      success: true,
      data: {
        sessionId: session.sessionId,
        title:     session.title,
        context:   session.context,
        createdAt: session.createdAt,
      },
    });
  } catch (err) { return next(err); }
};

/** POST /api/chat/sessions/:id/messages — Send a message, get AI response */
const sendMessage = async (req, res, next) => {
  try {
    const { id: sessionId } = req.params;
    const { content }       = req.body;
    const userId            = req.user._id;

    const session = await ChatSession.findOne({ sessionId, userId, isActive: true });
    if (!session) throw new AppError('Chat session not found or access denied.', 404);

    await session.addMessage({ role: 'user', content, tokens: 0 });

    const history     = session.getHistory(10);
    const userContext = {
      country:  session.context?.country || req.user.preferences?.country,
      state:    req.user.preferences?.state,
      language: req.user.preferences?.language,
    };

    const { text: aiText, tokens } = await geminiService.chat(
      history,
      userContext,
      userId.toString()
    );

    await session.addMessage({ role: 'assistant', content: aiText, tokens });
    await session.generateTitle();

    logger.info(`Chat: session=${sessionId} user=${userId} tokens=${tokens}`);

    return res.status(200).json({
      success: true,
      data: {
        sessionId,
        message: { role: 'assistant', content: aiText, timestamp: new Date().toISOString() },
        tokens,
        title: session.title,
      },
    });
  } catch (err) { return next(err); }
};

/** GET /api/chat/sessions — List all active sessions (with last message preview) */
const getSessions = async (req, res, next) => {
  try {
    const sessions = await ChatSession.find({ userId: req.user._id, isActive: true })
      .sort({ updatedAt: -1 })
      .select('sessionId title context totalTokens createdAt updatedAt messages')
      .lean();

    const data = sessions.map((s) => {
      const nonSystem = (s.messages || []).filter((m) => m.role !== 'system');
      const lastMsg   = nonSystem[nonSystem.length - 1];
      return {
        sessionId:   s.sessionId,
        title:       s.title,
        context:     s.context,
        totalTokens: s.totalTokens,
        createdAt:   s.createdAt,
        updatedAt:   s.updatedAt,
        lastMessage: lastMsg
          ? {
              role:      lastMsg.role,
              preview:   lastMsg.content.substring(0, 100) + (lastMsg.content.length > 100 ? '…' : ''),
              timestamp: lastMsg.timestamp,
            }
          : null,
      };
    });

    return res.status(200).json({ success: true, data: { sessions: data, count: data.length } });
  } catch (err) { return next(err); }
};

/** GET /api/chat/sessions/:id — Full session with all messages */
const getSession = async (req, res, next) => {
  try {
    const session = await ChatSession.findOne({
      sessionId: req.params.id,
      userId:    req.user._id,
      isActive:  true,
    });
    if (!session) throw new AppError('Chat session not found.', 404);
    return res.status(200).json({ success: true, data: { session } });
  } catch (err) { return next(err); }
};

/** DELETE /api/chat/sessions/:id — Soft-delete one session */
const deleteSession = async (req, res, next) => {
  try {
    const result = await ChatSession.findOneAndUpdate(
      { sessionId: req.params.id, userId: req.user._id },
      { isActive: false },
      { new: true }
    );
    if (!result) throw new AppError('Chat session not found.', 404);
    return res.status(200).json({ success: true, message: 'Chat session deleted.' });
  } catch (err) { return next(err); }
};

/** DELETE /api/chat/sessions — Soft-delete ALL user sessions */
const clearHistory = async (req, res, next) => {
  try {
    const { modifiedCount } = await ChatSession.updateMany(
      { userId: req.user._id, isActive: true },
      { isActive: false }
    );
    logger.info(`Cleared ${modifiedCount} sessions for user ${req.user._id}`);
    return res.status(200).json({ success: true, message: `${modifiedCount} session(s) cleared.` });
  } catch (err) { return next(err); }
};

module.exports = { createSession, sendMessage, getSessions, getSession, deleteSession, clearHistory };
