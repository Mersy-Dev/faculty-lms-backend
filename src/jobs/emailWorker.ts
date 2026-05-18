import { emailQueue } from './emailJob';
import { EmailService } from '../services/email.service';
import { logger } from '../config/logger';

const emailService = new EmailService();

emailQueue.isReady()
  .then(() => logger.info('[emailWorker] ✓ Worker ready — listening for email jobs'))
  .catch((err: Error) => logger.error('[emailWorker] ✗ Worker Redis connection failed:', err.message));

emailQueue.process(async (job) => {
  logger.info(`[emailWorker] Processing job ${job.id} → ${job.data.to}`);
  try {
    await emailService.send(job.data);
  } catch (err: any) {
    logger.error(`[emailWorker] ✗ Job ${job.id} send failed: ${err.message}`);
    throw err; // re-throw so Bull retries
  }
});

emailQueue.on('completed', (job) =>
  logger.info(`[emailWorker] ✓ Job ${job.id} completed → ${job.data.to}`),
);
emailQueue.on('failed', (job, err) =>
  logger.error(`[emailWorker] ✗ Job ${job.id} failed (attempt ${job.attemptsMade}): ${err.message}`),
);
emailQueue.on('error', (err: Error) =>
  logger.error('[emailWorker] Queue error:', err.message),
);