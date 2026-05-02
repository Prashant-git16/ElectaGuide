/**
 * ElectaGuide — Elections Routes
 * Public routes use optionalAuth; save/unsave require authenticateJWT.
 * @module routes/elections
 */

'use strict';

const express = require('express');
const { authenticateJWT, optionalAuth }  = require('../middleware/auth');
const { validateElectionQuery }          = require('../middleware/validation');
const {
  getElections,
  getElectionById,
  searchElections,
  getFeaturedElections,
  getElectionTimeline,
  getCountries,
  saveElection,
  unsaveElection,
  getSavedElections,
} = require('../controllers/electionController');

const router = express.Router();

// ── Public / Optional Auth ────────────────────────────────────────────────
router.get('/',           validateElectionQuery, optionalAuth, getElections);
router.get('/featured',   optionalAuth, getFeaturedElections);
router.get('/countries',  getCountries);
router.get('/search',     optionalAuth, searchElections);
router.get('/saved',      authenticateJWT, getSavedElections);
router.get('/:id',        optionalAuth, getElectionById);
router.get('/:id/timeline', optionalAuth, getElectionTimeline);

// ── Require Auth ──────────────────────────────────────────────────────────
router.post('/:id/save',   authenticateJWT, saveElection);
router.delete('/:id/save', authenticateJWT, unsaveElection);

module.exports = router;
