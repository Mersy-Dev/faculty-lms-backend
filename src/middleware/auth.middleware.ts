import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { env } from '../config/env';
import { redis } from '../config/redis';

export interface JwtPayload {
  userId: string;
  role:   'student' | 'faculty' | 'recruiter' | 'admin';  // ← narrow this
  email:  string;
  iat:    number;
  exp:    number;
}

export const authenticate = async (req: Request, res: Response, next: NextFunction) => {
  const authHeader = req.headers.authorization;

  if (!authHeader?.startsWith('Bearer ')) {
    return res.status(401).json({ success: false, message: 'No token provided' });
  }

  const token = authHeader.split(' ')[1];

  // Check if this token has been blacklisted (logged out)
  const isBlacklisted = await redis.get(`blacklist:${token}`);
  if (isBlacklisted) {
    return res.status(401).json({ success: false, message: 'Token has been revoked. Please log in again.' });
  }

  try {
    const decoded = jwt.verify(token, env.JWT_ACCESS_SECRET) as JwtPayload;
    req.user = decoded;
    next();
  } catch (err: any) {
    const message = err.name === 'TokenExpiredError'
      ? 'Token has expired. Please refresh your session.'
      : 'Invalid token';
    return res.status(401).json({ success: false, message });
  }
};