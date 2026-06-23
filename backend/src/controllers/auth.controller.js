import crypto from 'crypto';
import User from '../models/User.model.js';
import asyncHandler from '../utils/asyncHandler.js';
import ApiError from '../utils/ApiError.js';
import { ok } from '../utils/ApiResponse.js';
import { sendTokenResponse } from '../utils/token.js';
import config from '../config/env.js';
import { logActivity } from '../services/activity.service.js';

/**
 * POST /auth/register
 * Public self-registration is restricted to CLIENT accounts only.
 * Admin/Staff accounts are provisioned by an admin via /users.
 */
export const register = asyncHandler(async (req, res) => {
  const { name, email, phone, password } = req.body;

  const exists = await User.findOne({ email: email?.toLowerCase() });
  if (exists) throw ApiError.conflict('An account with this email already exists');

  const user = await User.create({ name, email, phone, password, role: 'client' });
  await logActivity({
    actor: user._id,
    action: 'created',
    entityKind: 'User',
    entityId: user._id,
    message: `New client registered: ${user.name}`,
  });

  sendTokenResponse(res, user, 201, 'Registration successful');
});

/** POST /auth/login */
export const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) throw ApiError.badRequest('Email and password are required');

  const user = await User.findOne({ email: email.toLowerCase() }).select('+password');
  if (!user || !(await user.comparePassword(password))) {
    throw ApiError.unauthorized('Invalid email or password');
  }
  if (!user.isActive) throw ApiError.forbidden('Your account has been deactivated');

  user.lastLogin = new Date();
  await user.save({ validateBeforeSave: false });

  await logActivity({
    actor: user._id,
    action: 'login',
    entityKind: 'Auth',
    entityId: user._id,
    message: `${user.name} logged in`,
  });

  sendTokenResponse(res, user, 200, 'Login successful');
});

/** POST /auth/logout */
export const logout = asyncHandler(async (req, res) => {
  res.cookie('token', '', { httpOnly: true, expires: new Date(0) });
  return ok(res, null, 'Logged out');
});

/** GET /auth/me */
export const getMe = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id).populate('clientProfile');
  return ok(res, user.toSafeJSON(), 'Current user');
});

/** PATCH /auth/update-profile — name/phone/bio etc. (not role/password) */
export const updateProfile = asyncHandler(async (req, res) => {
  const allowed = ['name', 'phone', 'bio', 'qualification', 'specializations', 'photo'];
  const updates = {};
  allowed.forEach((k) => {
    if (req.body[k] !== undefined) updates[k] = req.body[k];
  });

  const user = await User.findByIdAndUpdate(req.user._id, updates, {
    new: true,
    runValidators: true,
  });
  return ok(res, user.toSafeJSON(), 'Profile updated');
});

/** PATCH /auth/update-password */
export const updatePassword = asyncHandler(async (req, res) => {
  const { currentPassword, newPassword } = req.body;
  if (!currentPassword || !newPassword) {
    throw ApiError.badRequest('Current and new password are required');
  }
  const user = await User.findById(req.user._id).select('+password');
  if (!(await user.comparePassword(currentPassword))) {
    throw ApiError.unauthorized('Current password is incorrect');
  }
  user.password = newPassword;
  await user.save();
  sendTokenResponse(res, user, 200, 'Password updated');
});

/**
 * POST /auth/forgot-password
 * Generates a reset token. In production this would be emailed; here we return
 * it in non-production to ease testing. Always responds 200 to avoid user
 * enumeration.
 */
export const forgotPassword = asyncHandler(async (req, res) => {
  const { email } = req.body;
  const user = await User.findOne({ email: email?.toLowerCase() });

  if (!user) return ok(res, null, 'If that email exists, a reset link has been sent');

  const rawToken = user.createPasswordResetToken(config.resetTokenExpiresMin);
  await user.save({ validateBeforeSave: false });

  // TODO: send rawToken via email service.
  const payload = config.env === 'production' ? null : { resetToken: rawToken };
  return ok(res, payload, 'If that email exists, a reset link has been sent');
});

/** POST /auth/reset-password/:token */
export const resetPassword = asyncHandler(async (req, res) => {
  const hashed = crypto.createHash('sha256').update(req.params.token).digest('hex');
  const user = await User.findOne({
    passwordResetToken: hashed,
    passwordResetExpires: { $gt: Date.now() },
  }).select('+passwordResetToken +passwordResetExpires');

  if (!user) throw ApiError.badRequest('Token is invalid or has expired');

  user.password = req.body.password;
  user.passwordResetToken = undefined;
  user.passwordResetExpires = undefined;
  await user.save();

  sendTokenResponse(res, user, 200, 'Password has been reset');
});
