import app from './app.js';
import config, { assertConfig } from './config/env.js';
import connectDB, { disconnectDB } from './config/db.js';
import logger from './utils/logger.js';

const start = async () => {
  assertConfig();
  await connectDB();

  const server = app.listen(config.port, () => {
    logger.info(`AR LEGAL API running in ${config.env} mode on port ${config.port}`);
  });

  const shutdown = async (signal) => {
    logger.warn(`${signal} received. Shutting down gracefully...`);
    server.close(async () => {
      await disconnectDB();
      process.exit(0);
    });
  };

  ['SIGINT', 'SIGTERM'].forEach((sig) => process.on(sig, () => shutdown(sig)));

  process.on('unhandledRejection', (reason) => {
    logger.error('Unhandled Rejection:', reason);
    server.close(() => process.exit(1));
  });
};

start().catch((err) => {
  logger.error(`Fatal startup error: ${err.message}`);
  process.exit(1);
});
