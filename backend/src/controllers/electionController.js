/**
 * ElectaGuide — Election Controller
 * @module controllers/electionController
 */

'use strict';

const mongoose       = require('mongoose');
const Election       = require('../models/Election');
const User           = require('../models/User');
const geminiService  = require('../services/geminiService');
const logger         = require('../utils/logger');
const { AppError }   = require('../middleware/errorHandler');

/** GET /api/elections — Paginated, filtered election list */
const getElections = async (req, res, next) => {
  try {
    const {
      country, electionType, upcoming,
      page = 1, limit = 20, sort = 'date',
    } = req.query;

    const filter = { isActive: true };
    if (country)      filter.country      = new RegExp(country, 'i');
    if (electionType) filter.electionType = electionType;
    if (upcoming === 'true') filter.date  = { $gte: new Date() };

    const sortMap = { date: { date: 1 }, '-date': { date: -1 }, title: { title: 1 } };
    const sortObj = sortMap[sort] || { date: 1 };

    const skip = (Number(page) - 1) * Number(limit);
    const [elections, total] = await Promise.all([
      Election.find(filter).sort(sortObj).skip(skip).limit(Number(limit)),
      Election.countDocuments(filter),
    ]);

    return res.status(200).json({
      success: true,
      data: {
        elections,
        pagination: { total, page: Number(page), limit: Number(limit), pages: Math.ceil(total / limit) },
      },
    });
  } catch (err) { return next(err); }
};

/** GET /api/elections/:id — Single election detail + viewCount increment */
const getElectionById = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) throw new AppError('Invalid election ID.', 400);

    const election = await Election.findOne({ _id: id, isActive: true });
    if (!election) throw new AppError('Election not found.', 404);

    await election.incrementViewCount();

    // If user is authenticated, check if election is saved
    let isSaved = false;
    if (req.user) {
      const user = await User.findById(req.user._id).select('savedElections');
      isSaved = user.savedElections.some((s) => s.toString() === id);
    }

    return res.status(200).json({
      success: true,
      data: { election, isSaved },
    });
  } catch (err) { return next(err); }
};

/** GET /api/elections/search?q=query — Full-text search */
const searchElections = async (req, res, next) => {
  try {
    const { q, limit = 20 } = req.query;
    if (!q || q.trim().length < 2) throw new AppError('Search query must be at least 2 characters.', 400);

    // Add to search history if user is authenticated (fire-and-forget)
    if (req.user) {
      User.findByIdAndUpdate(req.user._id, {
        $push: { searchHistory: { $each: [{ query: q.trim() }], $slice: -20 } },
      }).catch((e) => logger.warn('Search history update failed:', e.message));
    }

    const elections = await Election.search(q, { limit: Number(limit) });
    return res.status(200).json({
      success: true,
      data: { elections, query: q, count: elections.length },
    });
  } catch (err) { return next(err); }
};

/** GET /api/elections/featured — Featured & upcoming elections */
const getFeaturedElections = async (req, res, next) => {
  try {
    const elections = await Election.find({
      isActive:   true,
      isFeatured: true,
      date:       { $gte: new Date() },
    }).sort({ date: 1 }).limit(6);
    return res.status(200).json({ success: true, data: { elections } });
  } catch (err) { return next(err); }
};

/** GET /api/elections/:id/timeline — AI-generated election timeline */
const getElectionTimeline = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) throw new AppError('Invalid election ID.', 400);

    const election = await Election.findOne({ _id: id, isActive: true });
    if (!election) throw new AppError('Election not found.', 404);

    // If the election already has defined phases, return them
    if (election.phases && election.phases.length > 0) {
      return res.status(200).json({
        success: true,
        data: { timeline: election.phases, source: 'database' },
      });
    }

    // Otherwise generate via Gemini
    const timeline = await geminiService.generateTimeline(election.country, election.electionType);
    return res.status(200).json({
      success: true,
      data: { timeline, election: election.title, source: 'ai-generated' },
    });
  } catch (err) { return next(err); }
};

/** GET /api/elections/countries — Distinct list of countries in DB */
const getCountries = async (req, res, next) => {
  try {
    const countries = await Election.distinct('country', { isActive: true });
    return res.status(200).json({
      success: true,
      data: { countries: countries.sort() },
    });
  } catch (err) { return next(err); }
};

/** POST /api/elections/:id/save — Add election to user's saved list */
const saveElection = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) throw new AppError('Invalid election ID.', 400);

    const election = await Election.findOne({ _id: id, isActive: true });
    if (!election) throw new AppError('Election not found.', 404);

    await User.findByIdAndUpdate(req.user._id, {
      $addToSet: { savedElections: id },
    });

    return res.status(200).json({ success: true, message: 'Election saved.' });
  } catch (err) { return next(err); }
};

/** DELETE /api/elections/:id/save — Remove from saved list */
const unsaveElection = async (req, res, next) => {
  try {
    const { id } = req.params;
    await User.findByIdAndUpdate(req.user._id, {
      $pull: { savedElections: new mongoose.Types.ObjectId(id) },
    });
    return res.status(200).json({ success: true, message: 'Election removed from saved.' });
  } catch (err) { return next(err); }
};

/** GET /api/elections/saved — User's saved elections (populated) */
const getSavedElections = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id)
      .populate('savedElections')
      .select('savedElections');
    return res.status(200).json({
      success: true,
      data: { elections: user.savedElections },
    });
  } catch (err) { return next(err); }
};

module.exports = {
  getElections,
  getElectionById,
  searchElections,
  getFeaturedElections,
  getElectionTimeline,
  getCountries,
  saveElection,
  unsaveElection,
  getSavedElections,
};
