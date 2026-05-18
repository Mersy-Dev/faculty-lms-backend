import dotenv from 'dotenv';
dotenv.config();

export const env = {
  NODE_ENV:            process.env.NODE_ENV || 'development',
  PORT:                parseInt(process.env.PORT || '5000'),
  CLIENT_URL:          process.env.CLIENT_URL || 'http://localhost:5173',
  MONGODB_URI:         process.env.MONGODB_URI!,
  JWT_ACCESS_SECRET:   process.env.JWT_ACCESS_SECRET!,
  JWT_REFRESH_SECRET:  process.env.JWT_REFRESH_SECRET!,
  JWT_ACCESS_EXPIRES:  process.env.JWT_ACCESS_EXPIRES || '100m',
  JWT_REFRESH_EXPIRES: process.env.JWT_REFRESH_EXPIRES || '7d',
  REDIS_HOST:          process.env.REDIS_HOST || 'localhost',
  REDIS_PORT:          parseInt(process.env.REDIS_PORT || '6379'),
  REDIS_PASSWORD:      process.env.REDIS_PASSWORD,
  REDIS_TLS:      process.env.REDIS_TLS || 'false',   // ← add this line    
  SMTP_HOST:           process.env.SMTP_HOST!,
  SMTP_PORT:           parseInt(process.env.SMTP_PORT || '587'),
  SMTP_USER:           process.env.SMTP_USER!,
  SMTP_PASS:           process.env.SMTP_PASS!,
  EMAIL_FROM:          process.env.EMAIL_FROM!,
  UPLOAD_DIR:          process.env.UPLOAD_DIR || './uploads',
  MAX_FILE_SIZE:       parseInt(process.env.MAX_FILE_SIZE || '10485760'),
};