/**
 * ElectaGuide — Admin Routes
 * All routes require authenticateJWT + requireRole('admin').
 * @module routes/admin
 */

'use strict';

const express = require('express');
const { body } = require('express-validator');
const { authenticateJWT, requireRole } = require('../middleware/auth');
const { handleValidationErrors }       = require('../middleware/validation');
const {
  getDashboard,
  getUsers,
  getUserDetail,
  toggleUserStatus,
  promoteUser,
  getAdminElections,
  createElection,
  updateElection,
  deleteElection,
  getSystemLogs,
  getAnalytics,
} = require('../controllers/adminController');

const router = express.Router();

// All admin routes: JWT + admin role
router.use(authenticateJWT, requireRole('admin'));

// ── Dashboard & Analytics ─────────────────────────────────────────────────
router.get('/dashboard',  getDashboard);
router.get('/analytics',  getAnalytics);
router.get('/logs',       getSystemLogs);

// ── User Management ───────────────────────────────────────────────────────
router.get('/users',              getUsers);
router.get('/users/:id',          getUserDetail);
router.patch('/users/:id/status', toggleUserStatus);
router.patch('/users/:id/promote',promoteUser);

// ── Election Management ───────────────────────────────────────────────────
router.get('/elections',    getAdminElections);
router.post(
  '/elections',
  [
    body('title').trim().notEmpty().isLength({ max: 200 }).withMessage('Title required (max 200 chars)'),
    body('country').trim().notEmpty().withMessage('Country is required'),
    body('electionType').isIn(['general','primary','local','referendum','by-election','other']).withMessage('Invalid election type'),
    body('date').isISO8601().withMessage('Valid ISO 8601 date required'),
    handleValidationErrors,
  ],
  createElection
);
router.patch('/elections/:id',  updateElection);
router.delete('/elections/:id', deleteElection);

module.exports = router;
