import Bull from 'bull';
import { env } from '../config/env';
import { EmailPayload } from '../services/email.service';
import { logger } from '../config/logger';

// Upstash Redis requires TLS. The plain { host, port, password } object
// does NOT enable TLS — you must explicitly pass tls:{} otherwise Bull
// silently fails to connect and jobs are never processed.
const redisOptions = {
  host:     env.REDIS_HOST,
  port:     env.REDIS_PORT,
  password: env.REDIS_PASSWORD || undefined,
  tls:      env.REDIS_TLS === 'true' ? ({} as object) : undefined,
};

export const emailQueue = new Bull<EmailPayload>('email', {
  redis: redisOptions,
  defaultJobOptions: {
    attempts:         3,
    backoff:          { type: 'exponential', delay: 5000 },
    removeOnComplete: 100,
    removeOnFail:     50,
  },
});

// Confirm queue reaches Redis on startup
emailQueue.isReady()
  .then(() => logger.info('[emailQueue] ✓ Connected to Redis'))
  .catch((err: Error) => logger.error('[emailQueue] ✗ Redis connection failed:', err.message));

export const enqueueEmail = async (payload: EmailPayload): Promise<void> => {
  logger.info(`[emailQueue] Enqueueing → ${payload.to} | "${payload.subject}"`);
  const job = await emailQueue.add(payload);
  logger.info(`[emailQueue] Job queued — id: ${job.id}`);
};