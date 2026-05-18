import app from './app';
import { connectDB } from './config/db';
import { redis } from './config/redis';
import { env } from './config/env';
import { logger } from './config/logger';
import { startReminderJob } from './jobs/reminderJob';
import './jobs/emailWorker'; // register Bull worker

const start = async () => {
  await connectDB();
  await redis.connect();

  app.listen(env.PORT, () => {
    logger.info(`🚀 Server running on port ${env.PORT} [${env.NODE_ENV}]`);
  });

  startReminderJob();
  logger.info('⏰ Cron jobs started');
};

start().catch((err) => {
  logger.error('Startup error:', err);
  process.exit(1);
});