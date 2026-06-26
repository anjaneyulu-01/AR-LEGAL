import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import compression from 'compression';
import morgan from 'morgan';
import cookieParser from 'cookie-parser';
import mongoSanitize from 'express-mongo-sanitize';
import rateLimit from 'express-rate-limit';
import path from 'path';
import { fileURLToPath } from 'url';

import config from './config/env.js';
import { notFound, errorHandler } from './middleware/error.middleware.js';
import routes from './routes/index.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();

app.set('trust proxy', 1);

/* ---------- Security & parsing ---------- */
app.use(helmet({ crossOriginResourcePolicy: { policy: 'cross-origin' } }));

// CLIENT_URL may be a comma-separated list (e.g. prod URL + custom domain).
const allowedOrigins = config.clientUrl.split(',').map((s) => s.trim()).filter(Boolean);
app.use(
  cors({
    origin: (origin, cb) => {
      // Allow same-origin / server-to-server requests (no Origin header) and
      // any explicitly allowlisted origin.
      if (!origin || allowedOrigins.includes(origin)) return cb(null, true);
      return cb(new Error(`Origin ${origin} not allowed by CORS`));
    },
    credentials: true,
  })
);
app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());
app.use(mongoSanitize());
app.use(compression());

if (config.env !== 'production') app.use(morgan('dev'));

/* ---------- Rate limiting (API only) ---------- */
const limiter = rateLimit({
  windowMs: config.rateLimit.windowMin * 60 * 1000,
  max: config.rateLimit.max,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, message: 'Too many requests, please try again later.' },
});
app.use('/api', limiter);

/* ---------- Static: uploaded documents ---------- */
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

/* ---------- Health check ---------- */
app.get('/health', (req, res) =>
  res.json({ success: true, service: 'AR LEGAL API', env: config.env, time: new Date().toISOString() })
);

/* ---------- Uptime ping (UptimeRobot) ---------- */
app.get('/ping', (req, res) => res.status(200).send('pong'));

/* ---------- API routes ---------- */
app.use('/api/v1', routes);

/* ---------- 404 + error handling ---------- */
app.use(notFound);
app.use(errorHandler);

export default app;
