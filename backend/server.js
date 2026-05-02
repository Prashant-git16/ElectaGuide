/**
 * ElectaGuide — Backend Entry Point
 * Express server: security, logging, auth, rate limiting, routing, DB, graceful shutdown.
 * @module server
 */

'use strict';

// ── Environment (must be first) ────────────────────────────────────────────
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '.env') });

// ── Core ───────────────────────────────────────────────────────────────────
const http = require('http');

// ── Third-Party ────────────────────────────────────────────────────────────
const express     = require('express');
const mongoose    = require('mongoose');
const helmet      = require('helmet');
const cors        = require('cors');
const morgan      = require('morgan');
const cookieParser = require('cookie-parser');

// ── Internal ───────────────────────────────────────────────────────────────
const logger           = require('./src/utils/logger');
const passport         = require('./src/services/passportService');   // registers strategies
const { errorHandler } = require('./src/middleware/errorHandler');
const { generalLimiter } = require('./src/middleware/rateLimiter');

// ── Route modules ──────────────────────────────────────────────────────────
const authRoutes      = require('./src/routes/auth');
const userRoutes      = require('./src/routes/user');
const electionRoutes  = require('./src/routes/elections');
const chatRoutes      = require('./src/routes/chat');
const adminRoutes     = require('./src/routes/admin');

// ═══════════════════════════════════════════════════════════════════════════
// APP FACTORY
// ═══════════════════════════════════════════════════════════════════════════

const app = express();

// ── Security Headers ───────────────────────────────────────────────────────
app.use(
  helmet({
    contentSecurityPolicy: {
      directives: {
        defaultSrc:  ["'self'"],
        styleSrc:    ["'self'", "'unsafe-inline'", 'https://fonts.googleapis.com'],
        fontSrc:     ["'self'", 'https://fonts.gstatic.com'],
        imgSrc:      ["'self'", 'data:', 'https:'],
        scriptSrc:   ["'self'"],
        connectSrc:  ["'self'", 'https://generativelanguage.googleapis.com', 'https://accounts.google.com'],
      },
    },
    crossOriginEmbedderPolicy: false,
  })
);

// ── CORS ───────────────────────────────────────────────────────────────────
const allowedOrigins = [
  process.env.FRONTEND_URL || 'http://localhost:5173',
  'http://localhost:3000',
  'http://localhost:4173',
];

app.use(
  cors({
    origin: (origin, cb) => {
      if (!origin || allowedOrigins.includes(origin)) return cb(null, true);
      logger.warn(`CORS blocked: ${origin}`);
      return cb(new Error(`Origin ${origin} not permitted by CORS policy`));
    },
    credentials:     true,
    methods:         ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders:  ['Content-Type', 'Authorization', 'X-Request-ID'],
    exposedHeaders:  ['RateLimit-Limit', 'RateLimit-Remaining', 'RateLimit-Reset'],
  })
);

// ── Body Parsers ───────────────────────────────────────────────────────────
app.use(express.json({ limit: '2mb' }));
app.use(express.urlencoded({ extended: true, limit: '2mb' }));
app.use(cookieParser());

// ── HTTP Logging ───────────────────────────────────────────────────────────
app.use(
  morgan(process.env.NODE_ENV === 'production' ? 'combined' : 'dev', {
    stream: logger.morganStream,
    skip:   (req) => req.url === '/api/health',
  })
);

// ── Passport ───────────────────────────────────────────────────────────────
app.use(passport.initialize());

// ── Global Rate Limiter ────────────────────────────────────────────────────
app.use('/api/', generalLimiter);

// ═══════════════════════════════════════════════════════════════════════════
// ROUTES
// ═══════════════════════════════════════════════════════════════════════════

/** Health check */
app.get('/api/health', (req, res) => {
  res.status(200).json({
    success:     true,
    status:      'healthy',
    service:     'ElectaGuide API',
    version:     process.env.npm_package_version || '1.0.0',
    environment: process.env.NODE_ENV || 'development',
    timestamp:   new Date().toISOString(),
    uptime:      `${Math.floor(process.uptime())}s`,
    database:    mongoose.connection.readyState === 1 ? 'connected' : 'disconnected',
  });
});

app.use('/api/auth',      authRoutes);
app.use('/api/user',      userRoutes);
app.use('/api/elections', electionRoutes);
app.use('/api/chat',      chatRoutes);
app.use('/api/admin',     adminRoutes);

/** 404 */
app.use((req, res) => {
  res.status(404).json({
    success: false,
    error:   `Route ${req.method} ${req.originalUrl} not found`,
  });
});

/** Global error handler — MUST be last */
app.use(errorHandler);

// ═══════════════════════════════════════════════════════════════════════════
// DATABASE CONNECTION WITH RETRY
// ═══════════════════════════════════════════════════════════════════════════

const MAX_RETRIES    = 5;
const BASE_DELAY_MS  = 5_000;

async function connectDB(attempt = 1) {
  try {
    await mongoose.connect(process.env.MONGODB_URI, {
      serverSelectionTimeoutMS: 10_000,
      socketTimeoutMS:          45_000,
    });
    logger.info(`✅ MongoDB connected: ${mongoose.connection.host}`);
  } catch (err) {
    logger.error(`❌ MongoDB attempt ${attempt}/${MAX_RETRIES}: ${err.message}`);
    if (attempt < MAX_RETRIES) {
      const delay = BASE_DELAY_MS * Math.pow(2, attempt - 1);
      logger.info(`⏳ Retrying in ${delay / 1000}s…`);
      await new Promise((r) => setTimeout(r, delay));
      return connectDB(attempt + 1);
    }
    logger.error('💥 Max retries reached. Exiting.');
    process.exit(1);
  }
}

mongoose.connection.on('disconnected', () => logger.warn('⚠️  MongoDB disconnected'));
mongoose.connection.on('reconnected',  () => logger.info('♻️  MongoDB reconnected'));

// ═══════════════════════════════════════════════════════════════════════════
// SERVER STARTUP
// ═══════════════════════════════════════════════════════════════════════════

const PORT   = Number(process.env.PORT) || 5000;
const server = http.createServer(app);

async function startServer() {
  await connectDB();

  server.listen(PORT, () => {
    logger.info('═══════════════════════════════════════');
    logger.info('🗳️  ElectaGuide API Server');
    logger.info(`🚀 Port: ${PORT}`);
    logger.info(`🌍 ENV:  ${process.env.NODE_ENV || 'development'}`);
    logger.info(`📡 Health: http://localhost:${PORT}/api/health`);
    logger.info('═══════════════════════════════════════');
  });
}

startServer().catch((err) => {
  logger.error('Fatal startup error:', err);
  process.exit(1);
});

// ═══════════════════════════════════════════════════════════════════════════
// GRACEFUL SHUTDOWN
// ═══════════════════════════════════════════════════════════════════════════

async function gracefulShutdown(signal) {
  logger.info(`\n${signal} received — shutting down gracefully…`);

  server.close(async (err) => {
    if (err) { logger.error('Error closing HTTP server:', err); process.exit(1); }
    logger.info('✅ HTTP server closed');

    try {
      await mongoose.connection.close(false);
      logger.info('✅ MongoDB connection closed');
      process.exit(0);
    } catch (dbErr) {
      logger.error('Error closing MongoDB:', dbErr);
      process.exit(1);
    }
  });

  // Force exit after 30 seconds
  setTimeout(() => { logger.error('⏰ Shutdown timed out — forcing exit'); process.exit(1); }, 30_000).unref();
}

process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));
process.on('SIGINT',  () => gracefulShutdown('SIGINT'));
process.on('uncaughtException',  (err) => { logger.error('Uncaught Exception:', err);  gracefulShutdown('uncaughtException'); });
process.on('unhandledRejection', (r)   => { logger.error('Unhandled Rejection:', r);   gracefulShutdown('unhandledRejection'); });

module.exports = app;
