/**
 * ElectaGuide — Admin Controller
 * @module controllers/adminController
 */

'use strict';

const mongoose     = require('mongoose');
const User         = require('../models/User');
const Election     = require('../models/Election');
const ChatSession  = require('../models/ChatSession');
const AdminLog     = require('../models/AdminLog');
const logger       = require('../utils/logger');
const { AppError } = require('../middleware/errorHandler');

// ─────────────────────────────────────────────────────────────────────────────
// Dashboard
// ─────────────────────────────────────────────────────────────────────────────

/** GET /api/admin/dashboard */
const getDashboard = async (req, res, next) => {
  try {
    const today     = new Date(); today.setHours(0, 0, 0, 0);
    const thirtyAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);

    const [
      totalUsers,
      activeToday,
      totalSessions,
      totalMessages,
      recentUsers,
      topCountriesRaw,
      usersGrowthRaw,
    ] = await Promise.all([
      User.countDocuments(),
      User.countDocuments({ lastLoginAt: { $gte: today } }),
      ChatSession.countDocuments(),
      ChatSession.aggregate([{ $group: { _id: null, total: { $sum: { $size: '$messages' } } } }]),
      User.find().sort({ createdAt: -1 }).limit(5).select('name email role createdAt isActive'),
      User.aggregate([
        { $group: { _id: '$preferences.country', count: { $sum: 1 } } },
        { $match:  { _id: { $ne: null } } },
        { $sort:   { count: -1 } },
        { $limit:  10 },
        { $project: { country: '$_id', count: 1, _id: 0 } },
      ]),
      User.aggregate([
        { $match: { createdAt: { $gte: thirtyAgo } } },
        {
          $group: {
            _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
            count: { $sum: 1 },
          },
        },
        { $sort: { _id: 1 } },
        { $project: { date: '$_id', count: 1, _id: 0 } },
      ]),
    ]);

    return res.status(200).json({
      success: true,
      data: {
        stats: {
          totalUsers,
          activeToday,
          totalSessions,
          totalMessages: totalMessages[0]?.total || 0,
        },
        usersGrowth:  usersGrowthRaw,
        topCountries: topCountriesRaw,
        recentUsers,
      },
    });
  } catch (err) { return next(err); }
};

// ─────────────────────────────────────────────────────────────────────────────
// User Management
// ─────────────────────────────────────────────────────────────────────────────

/** GET /api/admin/users — Paginated, searchable, filterable user list */
const getUsers = async (req, res, next) => {
  try {
    const { page = 1, limit = 20, role, status, search } = req.query;
    const filter = {};
    if (role) filter.role = role;
    if (status === 'active')   filter.isActive = true;
    if (status === 'inactive') filter.isActive = false;
    if (search) {
      filter.$or = [
        { name:  new RegExp(search, 'i') },
        { email: new RegExp(search, 'i') },
      ];
    }

    const skip = (Number(page) - 1) * Number(limit);
    const [users, total] = await Promise.all([
      User.find(filter).sort({ createdAt: -1 }).skip(skip).limit(Number(limit)),
      User.countDocuments(filter),
    ]);

    return res.status(200).json({
      success: true,
      data: {
        users,
        pagination: { total, page: Number(page), limit: Number(limit), pages: Math.ceil(total / limit) },
      },
    });
  } catch (err) { return next(err); }
};

/** GET /api/admin/users/:id — Full user detail with session count */
const getUserDetail = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) throw new AppError('Invalid user ID.', 400);

    const [user, sessions, logs] = await Promise.all([
      User.findById(id).populate('savedElections', 'title country date'),
      ChatSession.find({ userId: id }).sort({ updatedAt: -1 }).limit(10).select('sessionId title totalTokens updatedAt'),
      AdminLog.find({ targetId: id }).sort({ timestamp: -1 }).limit(20),
    ]);

    if (!user) throw new AppError('User not found.', 404);

    return res.status(200).json({
      success: true,
      data: { user: user.toSafeObject(), sessions, logs },
    });
  } catch (err) { return next(err); }
};

/** PATCH /api/admin/users/:id/status — Toggle active/inactive */
const toggleUserStatus = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (id === req.user._id.toString()) throw new AppError('Cannot modify your own account status.', 400);

    const user = await User.findById(id);
    if (!user) throw new AppError('User not found.', 404);

    user.isActive = !user.isActive;
    await user.save();

    await AdminLog.log({
      adminId:    req.user._id,
      action:     user.isActive ? 'USER_ACTIVATED' : 'USER_DEACTIVATED',
      targetType: 'User',
      targetId:   id,
      details:    { email: user.email },
      ip:         req.ip,
    });

    logger.info(`Admin ${req.user._id} toggled user ${id} to isActive=${user.isActive}`);
    return res.status(200).json({
      success: true,
      data: { isActive: user.isActive },
      message: `User ${user.isActive ? 'activated' : 'deactivated'}.`,
    });
  } catch (err) { return next(err); }
};

/** PATCH /api/admin/users/:id/promote — Promote user to admin */
const promoteUser = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (id === req.user._id.toString()) throw new AppError('Cannot promote yourself.', 400);

    const user = await User.findByIdAndUpdate(id, { role: 'admin' }, { new: true });
    if (!user) throw new AppError('User not found.', 404);

    await AdminLog.log({
      adminId:    req.user._id,
      action:     'USER_PROMOTED_TO_ADMIN',
      targetType: 'User',
      targetId:   id,
      details:    { email: user.email },
      ip:         req.ip,
    });

    logger.warn(`Admin ${req.user._id} promoted user ${id} (${user.email}) to admin`);
    return res.status(200).json({ success: true, message: `${user.name} is now an admin.` });
  } catch (err) { return next(err); }
};

// ─────────────────────────────────────────────────────────────────────────────
// Election Management (Admin CRUD)
// ─────────────────────────────────────────────────────────────────────────────

/** GET /api/admin/elections — All elections (admin view, includes inactive) */
const getAdminElections = async (req, res, next) => {
  try {
    const { page = 1, limit = 20, country } = req.query;
    const filter = {};
    if (country) filter.country = new RegExp(country, 'i');

    const skip = (Number(page) - 1) * Number(limit);
    const [elections, total] = await Promise.all([
      Election.find(filter).sort({ date: -1 }).skip(skip).limit(Number(limit)),
      Election.countDocuments(filter),
    ]);

    return res.status(200).json({
      success: true,
      data: { elections, pagination: { total, page: Number(page), limit: Number(limit) } },
    });
  } catch (err) { return next(err); }
};

/** POST /api/admin/elections — Create new election */
const createElection = async (req, res, next) => {
  try {
    const election = await Election.create({ ...req.body, createdBy: req.user._id });

    await AdminLog.log({
      adminId:    req.user._id,
      action:     'ELECTION_CREATED',
      targetType: 'Election',
      targetId:   election._id,
      details:    { title: election.title, country: election.country },
      ip:         req.ip,
    });

    return res.status(201).json({ success: true, data: { election } });
  } catch (err) { return next(err); }
};

/** PATCH /api/admin/elections/:id — Update election */
const updateElection = async (req, res, next) => {
  try {
    const { id } = req.params;
    const election = await Election.findByIdAndUpdate(id, req.body, { new: true, runValidators: true });
    if (!election) throw new AppError('Election not found.', 404);

    await AdminLog.log({
      adminId: req.user._id, action: 'ELECTION_UPDATED',
      targetType: 'Election', targetId: id,
      details: { title: election.title }, ip: req.ip,
    });

    return res.status(200).json({ success: true, data: { election } });
  } catch (err) { return next(err); }
};

/** DELETE /api/admin/elections/:id — Soft-delete election */
const deleteElection = async (req, res, next) => {
  try {
    const { id } = req.params;
    const election = await Election.findByIdAndUpdate(id, { isActive: false }, { new: true });
    if (!election) throw new AppError('Election not found.', 404);

    await AdminLog.log({
      adminId: req.user._id, action: 'ELECTION_DELETED',
      targetType: 'Election', targetId: id,
      details: { title: election.title }, ip: req.ip,
    });

    return res.status(200).json({ success: true, message: 'Election deactivated.' });
  } catch (err) { return next(err); }
};

// ─────────────────────────────────────────────────────────────────────────────
// Logs & Analytics
// ─────────────────────────────────────────────────────────────────────────────

/** GET /api/admin/logs — Recent admin audit logs */
const getSystemLogs = async (req, res, next) => {
  try {
    const { page = 1, limit = 50 } = req.query;
    const skip = (Number(page) - 1) * Number(limit);
    const [logs, total] = await Promise.all([
      AdminLog.find()
        .sort({ timestamp: -1 })
        .skip(skip)
        .limit(Number(limit))
        .populate('adminId', 'name email'),
      AdminLog.countDocuments(),
    ]);
    return res.status(200).json({
      success: true,
      data: { logs, pagination: { total, page: Number(page), limit: Number(limit) } },
    });
  } catch (err) { return next(err); }
};

/** GET /api/admin/analytics — Chat volume, top countries, popular topics */
const getAnalytics = async (req, res, next) => {
  try {
    const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);

    const [chatVolumeRaw, countryStats] = await Promise.all([
      ChatSession.aggregate([
        { $match: { createdAt: { $gte: sevenDaysAgo } } },
        { $group: { _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } }, sessions: { $sum: 1 }, messages: { $sum: { $size: '$messages' } } } },
        { $sort: { _id: 1 } },
        { $project: { date: '$_id', sessions: 1, messages: 1, _id: 0 } },
      ]),
      ChatSession.aggregate([
        { $group: { _id: '$context.country', count: { $sum: 1 } } },
        { $match:  { _id: { $ne: null } } },
        { $sort:   { count: -1 } },
        { $limit:  10 },
        { $project: { country: '$_id', sessions: '$count', _id: 0 } },
      ]),
    ]);

    return res.status(200).json({
      success: true,
      data: { chatVolume: chatVolumeRaw, countryStats },
    });
  } catch (err) { return next(err); }
};

module.exports = {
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
};
