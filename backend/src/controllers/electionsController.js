/**
 * ElectaGuide — Elections Controller
 * Serves static election data from data/ and generates AI timelines.
 * @module controllers/electionsController
 */

'use strict';

// Static data import (works without DB for hackathon demo)
const electionData = require('../../data/electionsData');
const logger = require('../services/logger');

exports.listElections = async (req, res, next) => {
  try {
    const { country, year, page = 1, limit = 20 } = req.query;
    let results = electionData.elections;

    if (country) {
      results = results.filter(e =>
        e.country.toLowerCase().includes(country.toLowerCase())
      );
    }
    if (year) {
      results = results.filter(e => new Date(e.date).getFullYear() === Number(year));
    }

    const total  = results.length;
    const start  = (page - 1) * limit;
    const paged  = results.slice(start, start + Number(limit));

    return res.status(200).json({
      success: true,
      data: { elections: paged, total, page: Number(page), limit: Number(limit) },
    });
  } catch (err) { return next(err); }
};

exports.listCountries = async (req, res, next) => {
  try {
    const countries = [...new Set(electionData.elections.map(e => e.country))].sort();
    return res.status(200).json({ success: true, data: { countries } });
  } catch (err) { return next(err); }
};

exports.getElection = async (req, res, next) => {
  try {
    const election = electionData.elections.find(e => e.id === req.params.id);
    if (!election) {
      return res.status(404).json({ success: false, error: 'Election not found.' });
    }
    return res.status(200).json({ success: true, data: { election } });
  } catch (err) { return next(err); }
};

exports.getTimeline = async (req, res, next) => {
  try {
    const { country } = req.params;
    const timeline = electionData.timelines[country.toLowerCase()];
    if (!timeline) {
      return res.status(404).json({ success: false, error: `No timeline found for ${country}.` });
    }
    return res.status(200).json({ success: true, data: { country, timeline } });
  } catch (err) { return next(err); }
};

exports.bookmarkElection = async (req, res, next) => {
  try {
    // In a full implementation this would update User.bookmarks
    logger.info(`User ${req.user._id} bookmarked election ${req.params.id}`);
    return res.status(200).json({ success: true, message: 'Election bookmarked.' });
  } catch (err) { return next(err); }
};
