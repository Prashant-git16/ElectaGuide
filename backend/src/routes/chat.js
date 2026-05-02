/**
 * ElectaGuide — Chat Routes
 * All routes require authentication.
 * @module routes/chat
 */

'use strict';

const express = require('express');
const { authenticateJWT }       = require('../middleware/auth');
const { validateChatMessage }   = require('../middleware/validation');
const { chatLimiter }           = require('../middleware/rateLimiter');
const {
  createSession,
  sendMessage,
  getSessions,
  getSession,
  deleteSession,
  clearHistory,
} = require('../controllers/chatController');

const router = express.Router();

// All chat routes require a valid JWT
router.use(authenticateJWT);

router.post('/',                               createSession);
router.get('/',                                getSessions);
router.delete('/',                             clearHistory);
router.get('/:id',                             getSession);
router.delete('/:id',                          deleteSession);
router.post('/:id/messages', chatLimiter, validateChatMessage, sendMessage);

module.exports = router;
