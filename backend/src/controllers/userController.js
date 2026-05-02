/**
 * ElectaGuide — User Controller
 * @module controllers/userController
 */

'use strict';

const mongoose     = require('mongoose');
const User         = require('../models/User');
const Election     = require('../models/Election');
const ChatSession  = require('../models/ChatSession');
const geminiService = require('../services/geminiService');
const logger       = require('../utils/logger');
const { AppError } = require('../middleware/errorHandler');

/** GET /api/users/profile — Authenticated user's full profile */
const getProfile = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id).populate('savedElections', 'title country date electionType');
    if (!user) throw new AppError('User not found.', 404);
    return res.status(200).json({ success: true, data: { user: user.toSafeObject() } });
  } catch (err) { return next(err); }
};

/** PATCH /api/users/profile — Update name, avatar, and/or preferences */
const updateProfile = async (req, res, next) => {
  try {
    const allowed = ['name', 'avatar'];
    const updates = {};
    for (const key of allowed) {
      if (req.body[key] !== undefined) updates[key] = req.body[key];
    }

    // Merge preferences if provided
    if (req.body.preferences && typeof req.body.preferences === 'object') {
      const prefAllowed = ['country', 'state', 'language', 'theme', 'notifications'];
      for (const key of prefAllowed) {
        if (req.body.preferences[key] !== undefined) {
          updates[`preferences.${key}`] = req.body.preferences[key];
        }
      }
    }

    if (Object.keys(updates).length === 0) throw new AppError('No valid fields to update.', 400);

    const user = await User.findByIdAndUpdate(req.user._id, { $set: updates }, { new: true, runValidators: true });
    return res.status(200).json({ success: true, data: { user: user.toSafeObject() } });
  } catch (err) { return next(err); }
};

/** GET /api/users/checklist — Return voting checklist with completion status */
const getChecklist = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id).select('votingChecklist preferences');
    if (!user) throw new AppError('User not found.', 404);

    const total     = user.votingChecklist.length;
    const completed = user.votingChecklist.filter((s) => s.completed).length;

    return res.status(200).json({
      success: true,
      data: {
        checklist:   user.votingChecklist,
        total,
        completed,
        progress:    total > 0 ? Math.round((completed / total) * 100) : 0,
      },
    });
  } catch (err) { return next(err); }
};

/** PATCH /api/users/checklist — Update a step's completion status */
const updateChecklist = async (req, res, next) => {
  try {
    const { stepId, completed } = req.body;
    if (!stepId || completed === undefined) throw new AppError('stepId and completed are required.', 400);

    const user = await User.findById(req.user._id).select('votingChecklist');
    if (!user) throw new AppError('User not found.', 404);

    const step = user.votingChecklist.find((s) => s.stepId === stepId);
    if (!step) {
      // Add new step
      user.votingChecklist.push({ stepId, completed, completedAt: completed ? new Date() : null });
    } else {
      step.completed   = completed;
      step.completedAt = completed ? new Date() : null;
    }

    await user.save();

    return res.status(200).json({
      success: true,
      data: { checklist: user.votingChecklist },
    });
  } catch (err) { return next(err); }
};

/** GET /api/users/history — Last 20 search queries */
const getSearchHistory = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id).select('searchHistory');
    return res.status(200).json({
      success: true,
      data: { history: (user.searchHistory || []).slice(-20).reverse() },
    });
  } catch (err) { return next(err); }
};

/** POST /api/users/history — Add a search query to history */
const addToSearchHistory = async (req, res, next) => {
  try {
    const { query } = req.body;
    if (!query || query.trim().length === 0) throw new AppError('Query is required.', 400);

    await User.findByIdAndUpdate(req.user._id, {
      $push: { searchHistory: { $each: [{ query: query.trim(), timestamp: new Date() }], $slice: -20 } },
    });

    return res.status(200).json({ success: true, message: 'Search history updated.' });
  } catch (err) { return next(err); }
};

/** GET /api/users/dashboard — Aggregated dashboard data */
const getDashboardData = async (req, res, next) => {
  try {
    const userId = req.user._id;

    const [user, sessionCount, upcomingElections] = await Promise.all([
      User.findById(userId).select('savedElections votingChecklist preferences'),
      ChatSession.countDocuments({ userId, isActive: true }),
      Election.findUpcoming(5),
    ]);

    const userCountry = user.preferences?.country;
    const countryElections = userCountry
      ? await Election.findByCountry(userCountry, { limit: 3 })
      : [];

    const total     = user.votingChecklist.length;
    const completed = user.votingChecklist.filter((s) => s.completed).length;

    return res.status(200).json({
      success: true,
      data: {
        savedElectionsCount: user.savedElections.length,
        chatSessionsCount:   sessionCount,
        checklist: {
          total,
          completed,
          progress: total > 0 ? Math.round((completed / total) * 100) : 0,
        },
        upcomingElections,
        countryElections,
      },
    });
  } catch (err) { return next(err); }
};

/** DELETE /api/users/account — Soft-delete (deactivate) account */
const deleteAccount = async (req, res, next) => {
  try {
    await User.findByIdAndUpdate(req.user._id, {
      isActive: false,
      refreshToken: null,
    });
    res.clearCookie('refreshToken', { path: '/' });
    logger.info(`Account deactivated: user=${req.user._id}`);
    return res.status(200).json({ success: true, message: 'Account deactivated successfully.' });
  } catch (err) { return next(err); }
};

module.exports = {
  getProfile,
  updateProfile,
  getChecklist,
  updateChecklist,
  getSearchHistory,
  addToSearchHistory,
  getDashboardData,
  deleteAccount,
};
