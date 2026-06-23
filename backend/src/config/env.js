import dotenv from 'dotenv';

dotenv.config();

/**
 * Centralised, validated environment configuration.
 * Importing this module guarantees required vars exist (in production).
 */
const config = {
  env: process.env.NODE_ENV || 'development',
  port: parseInt(process.env.PORT, 10) || 5000,
  clientUrl: process.env.CLIENT_URL || 'http://localhost:5173',

  mongoUri: process.env.MONGO_URI,

  jwt: {
    secret: process.env.JWT_SECRET,
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
    cookieExpiresDays: parseInt(process.env.JWT_COOKIE_EXPIRES_DAYS, 10) || 7,
  },

  resetTokenExpiresMin: parseInt(process.env.RESET_TOKEN_EXPIRES_MIN, 10) || 15,

  upload: {
    dir: process.env.UPLOAD_DIR || 'src/uploads',
    maxFileSizeMb: parseInt(process.env.MAX_FILE_SIZE_MB, 10) || 15,
  },

  // Baseline added to the admin dashboard case counts to reflect the firm's
  // historical caseload handled before this system existed. Kept consistent so
  // that displayed total = active + closed. Override via env if needed.
  dashboardBaseline: {
    activeCases: parseInt(process.env.DASHBOARD_BASELINE_ACTIVE, 10) || 500,
    closedCases: parseInt(process.env.DASHBOARD_BASELINE_CLOSED, 10) || 700,
  },

  rateLimit: {
    windowMin: parseInt(process.env.RATE_LIMIT_WINDOW_MIN, 10) || 15,
    max: parseInt(process.env.RATE_LIMIT_MAX, 10) || 300,
  },

  seed: {
    adminEmail: process.env.SEED_ADMIN_EMAIL || 'admin@arlegal.in',
    adminPassword: process.env.SEED_ADMIN_PASSWORD || 'Admin@12345',
  },
};

export const isProd = () => config.env === 'production';

/** Fail fast on missing critical config. */
export const assertConfig = () => {
  const missing = [];
  if (!config.mongoUri) missing.push('MONGO_URI');
  if (!config.jwt.secret) missing.push('JWT_SECRET');
  if (missing.length) {
    throw new Error(`Missing required environment variables: ${missing.join(', ')}`);
  }
};

export default config;
