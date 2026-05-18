import { Request, Response, NextFunction } from 'express';

export const requireRole = (...roles: string[]) => {
  return (req: Request, res: Response, next: NextFunction) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return res.status(403).json({ success: false, message: 'Access denied' });
    }
    next();
  };
};

// Convenience exports
export const isFaculty = requireRole('FACULTY', 'ADMIN');
export const isStudent = requireRole('STUDENT');
export const isAdmin   = requireRole('ADMIN');