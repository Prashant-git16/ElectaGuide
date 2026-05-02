/**
 * ElectaGuide — User Routes
 * All routes require authentication.
 * @module routes/user
 */

'use strict';

const express = require('express');
const { body } = require('express-validator');
const { authenticateJWT }         = require('../middleware/auth');
const { handleValidationErrors }  = require('../middleware/validation');
const {
  getProfile,
  updateProfile,
  getChecklist,
  updateChecklist,
  getSearchHistory,
  addToSearchHistory,
  getDashboardData,
  deleteAccount,
} = require('../controllers/userController');

const router = express.Router();

router.use(authenticateJWT);

router.get('/profile',    getProfile);
router.patch(
  '/profile',
  [
    body('name').optional().trim().isLength({ min: 2, max: 80 }).withMessage('Name 2–80 chars'),
    body('avatar').optional().isURL().withMessage('Avatar must be a valid URL'),
    handleValidationErrors,
  ],
  updateProfile
);

router.get('/dashboard',   getDashboardData);

router.get('/checklist',   getChecklist);
router.patch(
  '/checklist',
  [
    body('stepId').notEmpty().withMessage('stepId is required'),
    body('completed').isBoolean().withMessage('completed must be boolean'),
    handleValidationErrors,
  ],
  updateChecklist
);

router.get('/history',     getSearchHistory);
router.post(
  '/history',
  [body('query').trim().isLength({ min: 1, max: 200 }).withMessage('Query 1–200 chars'), handleValidationErrors],
  addToSearchHistory
);

router.delete('/account',  deleteAccount);

module.exports = router;
