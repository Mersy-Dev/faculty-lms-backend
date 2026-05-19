import { Request, Response } from 'express';
import { UserService } from './users.service';
import {
  GetUsersQuerySchema,
  ChangePasswordSchema,
  UpdateNotificationsSchema,
  DeleteAccountSchema,
} from './users.schema';
import { Types } from 'mongoose';

const userService = new UserService();

// ─────────────────────────────────────────────
// GET /users/me  — own profile
// ─────────────────────────────────────────────
export const getMyProfile = async (req: Request, res: Response) => {
  try {
    const result = await userService.getProfile(req.user!.userId);
    res.json({ success: true, data: result });
  } catch (err: any) {
    res.status(404).json({ success: false, message: err.message });
  }
};

// ─────────────────────────────────────────────
// PUT /users/me  — update own profile
// ─────────────────────────────────────────────
export const updateMyProfile = async (req: Request, res: Response) => {
  try {
    const result = await userService.updateProfile(req.user!.userId, req.body);
    res.json({ success: true, data: result });
  } catch (err: any) {
    res.status(400).json({ success: false, message: err.message });
  }
};

// ─────────────────────────────────────────────
// POST /users/me/avatar  — upload avatar
// ─────────────────────────────────────────────
export const uploadAvatar = async (req: Request, res: Response) => {
  try {
    if (!req.file) {
      return res.status(400).json({ success: false, message: 'No file uploaded' });
    }
    const result = await userService.uploadAvatar(req.user!.userId, req.file);
    res.json({ success: true, data: result });
  } catch (err: any) {
    res.status(400).json({ success: false, message: err.message });
  }
};

// ─────────────────────────────────────────────
// PATCH /users/me/password  — change password
// ─────────────────────────────────────────────
export const changePassword = async (req: Request, res: Response) => {
  try {
    const parsed = ChangePasswordSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(422).json({
        success: false,
        message: 'Validation failed',
        errors:  parsed.error.flatten().fieldErrors,
      });
    }

    const result = await userService.changePassword(
      req.user!.userId,
      parsed.data,
      {
        ip:        req.ip,
        userAgent: req.headers['user-agent'],
      },
    );
    res.json({ success: true, data: result });
  } catch (err: any) {
    // Surface "Current password is incorrect" as 401
    const status = err.message === 'Current password is incorrect' ? 401 : 400;
    res.status(status).json({ success: false, message: err.message });
  }
};

// ─────────────────────────────────────────────
// PATCH /users/me/notifications  — update notification prefs
// ─────────────────────────────────────────────
export const updateNotifications = async (req: Request, res: Response) => {
  try {
    const parsed = UpdateNotificationsSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(422).json({
        success: false,
        message: 'Validation failed',
        errors:  parsed.error.flatten().fieldErrors,
      });
    }

    const result = await userService.updateNotifications(req.user!.userId, parsed.data);
    res.json({ success: true, data: result });
  } catch (err: any) {
    res.status(400).json({ success: false, message: err.message });
  }
};

// ─────────────────────────────────────────────
// GET /users/me/security  — 2FA, sessions, login history
// ─────────────────────────────────────────────
export const getSecurityInfo = async (req: Request, res: Response) => {
  try {
    const result = await userService.getSecurityInfo(req.user!.userId);
    res.json({ success: true, data: result });
  } catch (err: any) {
    res.status(404).json({ success: false, message: err.message });
  }
};

// ─────────────────────────────────────────────
// DELETE /users/me/sessions/:sessionId  — revoke one session
// ─────────────────────────────────────────────
export const revokeSession = async (req: Request, res: Response) => {
  try {
    const { sessionId } = req.params;

    if (!Types.ObjectId.isValid(sessionId as string)) {
      return res.status(400).json({ success: false, message: 'Invalid session ID' });
    }

    const result = await userService.revokeSession(req.user!.userId, sessionId as string);
    res.json({ success: true, data: result });
  } catch (err: any) {
    res.status(400).json({ success: false, message: err.message });
  }
};

// ─────────────────────────────────────────────
// DELETE /users/me  — delete own account
// ─────────────────────────────────────────────
export const deleteMyAccount = async (req: Request, res: Response) => {
  try {
    const parsed = DeleteAccountSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(422).json({
        success: false,
        message: 'Send { confirm: "DELETE" } to confirm account deletion',
      });
    }

    const result = await userService.deleteOwnAccount(
      req.user!.userId as string,
      String(parsed.data.confirm ?? ''),
    );
    res.clearCookie('token');
    res.json({ success: true, data: result });
  } catch (err: any) {
    res.status(400).json({ success: false, message: err.message });
  }
};

// ─────────────────────────────────────────────
// GET /users  — list all users (admin only)
// ─────────────────────────────────────────────
export const getUsers = async (req: Request, res: Response) => {
  try {
    const query  = GetUsersQuerySchema.parse(req.query as Record<string, string>);
    const result = await userService.getUsers(query);
    res.json({ success: true, data: result });
  } catch (err: any) {
    res.status(400).json({ success: false, message: err.message });
  }
};

// ─────────────────────────────────────────────
// GET /users/students  — list students (faculty + admin)
// ─────────────────────────────────────────────
export const getStudents = async (req: Request, res: Response) => {
  try {
    const query  = GetUsersQuerySchema.parse(req.query);
    const result = await userService.getStudents(
      query,
      (req as any).user.id,
      (req as any).user.role,
    );
    res.json({ success: true, data: result });
  } catch (err: any) {
    res.status(400).json({ success: false, message: err.message });
  }
};

// ─────────────────────────────────────────────
// GET /users/faculty  — list faculty (admin)
// ─────────────────────────────────────────────
export const getFaculty = async (req: Request, res: Response) => {
  try {
    const query  = GetUsersQuerySchema.parse(req.query as Record<string, string>);
    const result = await userService.getFaculty(query);
    res.json({ success: true, data: result });
  } catch (err: any) {
    res.status(400).json({ success: false, message: err.message });
  }
};

// ─────────────────────────────────────────────
// GET /users/my-students  — students enrolled in faculty's courses
// ─────────────────────────────────────────────
export const getMyStudents = async (req: Request, res: Response) => {
  try {
    const result = await userService.getStudentsByFaculty(req.user!.userId);
    res.json({ success: true, data: result });
  } catch (err: any) {
    res.status(400).json({ success: false, message: err.message });
  }
};

// ─────────────────────────────────────────────
// GET /users/stats  — dashboard counts (admin)
// ─────────────────────────────────────────────
export const getUserStats = async (req: Request, res: Response) => {
  try {
    const result = await userService.getStats();
    res.json({ success: true, data: result });
  } catch (err: any) {
    res.status(400).json({ success: false, message: err.message });
  }
};

// ─────────────────────────────────────────────
// GET /users/:id  — get any user by ID (faculty + admin)
// ─────────────────────────────────────────────
export const getUserById = async (req: Request, res: Response) => {
  try {
    const result = await userService.getUserById(req.params.id as string);
    res.json({ success: true, data: result });
  } catch (err: any) {
    res.status(404).json({ success: false, message: err.message });
  }
};

// ─────────────────────────────────────────────
// PATCH /users/:id  — admin updates any user
// ─────────────────────────────────────────────
export const updateUserByAdmin = async (req: Request, res: Response) => {
  try {
    const result = await userService.updateUserByAdmin(req.params.id as string, req.body);
    res.json({ success: true, data: result });
  } catch (err: any) {
    res.status(400).json({ success: false, message: err.message });
  }
};

// ─────────────────────────────────────────────
// PATCH /users/:id/deactivate  — admin
// ─────────────────────────────────────────────
export const deactivateUser = async (req: Request, res: Response) => {
  try {
    const result = await userService.deactivateUser(req.params.id as string);
    res.json({ success: true, data: result });
  } catch (err: any) {
    res.status(400).json({ success: false, message: err.message });
  }
};

// ─────────────────────────────────────────────
// PATCH /users/:id/reactivate  — admin
// ─────────────────────────────────────────────
export const reactivateUser = async (req: Request, res: Response) => {
  try {
    const result = await userService.reactivateUser(req.params.id as string);
    res.json({ success: true, data: result });  
  } catch (err: any) {
    res.status(400).json({ success: false, message: err.message });
  }
};

// ─────────────────────────────────────────────
// DELETE /users/:id  — hard delete, admin only
// ─────────────────────────────────────────────
export const deleteUser = async (req: Request, res: Response) => {
  try {
    const result = await userService.deleteUser(
      req.params.id as string,
      req.user!.userId,
    );
    res.json({ success: true, data: result });
  } catch (err: any) {
    res.status(400).json({ success: false, message: err.message });
  }
};