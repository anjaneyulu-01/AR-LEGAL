import jwt from 'jsonwebtoken';
import config from '../config/env.js';

export const signToken = (payload) =>
  jwt.sign(payload, config.jwt.secret, { expiresIn: config.jwt.expiresIn });

export const verifyToken = (token) => jwt.verify(token, config.jwt.secret);

/** Sets the auth cookie and returns the sanitised user + token in the body. */
export const sendTokenResponse = (res, user, statusCode = 200, message = 'Success') => {
  const token = signToken({ id: user._id, role: user.role });

  res.cookie('token', token, {
    httpOnly: true,
    secure: config.env === 'production',
    sameSite: config.env === 'production' ? 'none' : 'lax',
    maxAge: config.jwt.cookieExpiresDays * 24 * 60 * 60 * 1000,
  });

  res.status(statusCode).json({
    success: true,
    message,
    data: { user: user.toSafeJSON ? user.toSafeJSON() : user, token },
  });
};
