import nodemailer from 'nodemailer';
import { env } from './env';
import { logger } from './logger';

export const transporter = nodemailer.createTransport({
  host:   env.SMTP_HOST,
  port:   env.SMTP_PORT,
  secure: env.SMTP_PORT === 465,   // 465 = SSL, 587 = STARTTLS
  auth: {
    user: env.SMTP_USER,
    pass: env.SMTP_PASS,
  },
});

// Verify SMTP on startup — you'll see this in logs within seconds
transporter.verify((err) => {
  if (err) {
    logger.error(`[SMTP] ✗ Connection failed: ${err.message}`);
    logger.error('[SMTP] Check SMTP_USER and SMTP_PASS in your .env');
  } else {
    logger.info(`[SMTP] ✓ Ready — ${env.SMTP_HOST}:${env.SMTP_PORT} as ${env.SMTP_USER}`);
  }
});