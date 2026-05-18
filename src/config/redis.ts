import IORedis from 'ioredis';
import { env } from './env';
import { logger } from './logger';

export const redis = new IORedis({
  host:     env.REDIS_HOST,
  port:     env.REDIS_PORT,
  password: env.REDIS_PASSWORD || undefined,
  lazyConnect: true,
  tls:      env.REDIS_TLS === 'true' ? { rejectUnauthorized: false } : undefined,
});

redis.on('connect', () => logger.info('Redis connected'));
redis.on('error',   (err) => logger.error('Redis error:', err));