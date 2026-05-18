import { Request, Response } from 'express';
import { ScheduleService } from './schedule.service';
import { GetSessionsQuerySchema, NotifyStudentsSchema } from './schedule.schema';

const scheduleService = new ScheduleService();

// ─────────────────────────────────────────────
// GET /schedule
// ─────────────────────────────────────────────
export const getSessions = async (req: Request, res: Response) => {
  try {
    const query  = GetSessionsQuerySchema.parse(req.query);
    const result = await scheduleService.getSessions(query, req.user!.userId, req.user!.role);
    res.json({ success: true, data: result });
  } catch (err: any) {
    res.status(400).json({ success: false, message: err.message });
  }
};

// ─────────────────────────────────────────────
// GET /schedule/upcoming  — student dashboard
// ─────────────────────────────────────────────
export const getUpcomingSessions = async (req: Request, res: Response) => {
  try {
    const limit  = Math.min(parseInt(req.query.limit as string) || 5, 20);
    const result = await scheduleService.getUpcomingSessions(req.user!.userId, limit);
    res.json({ success: true, data: result });
  } catch (err: any) {
    res.status(400).json({ success: false, message: err.message });
  }
};

// ─────────────────────────────────────────────
// GET /schedule/:id
// ─────────────────────────────────────────────
export const getSessionById = async (req: Request, res: Response) => {
  try {
    const result = await scheduleService.getSessionById(
      req.params.id as string, req.user!.userId, req.user!.role,
    );
    res.json({ success: true, data: result });
  } catch (err: any) {
    const status = err.message.includes('not found') ? 404 : 403;
    res.status(status).json({ success: false, message: err.message });
  }
};

// ─────────────────────────────────────────────
// POST /schedule
// ─────────────────────────────────────────────
export const createSession = async (req: Request, res: Response) => {
  try {
    const result = await scheduleService.createSession(
      req.body, req.user!.userId, req.user!.role,
    );
    res.status(201).json({ success: true, data: result });
  } catch (err: any) {
    const status = err.message.includes('not found') ? 404
      : err.message.includes('permission') ? 403 : 400;
    res.status(status).json({ success: false, message: err.message });
  }
};

// ─────────────────────────────────────────────
// PUT /schedule/:id
// ─────────────────────────────────────────────
export const updateSession = async (req: Request, res: Response) => {
  try {
    const result = await scheduleService.updateSession(
      req.params.id as string, req.body, req.user!.userId, req.user!.role,
    );
    res.json({ success: true, data: result });
  } catch (err: any) {
    const status = err.message.includes('not found') ? 404
      : err.message.includes('permission') ? 403 : 400;
    res.status(status).json({ success: false, message: err.message });
  }
};

// ─────────────────────────────────────────────
// PATCH /schedule/:id/cancel
// ─────────────────────────────────────────────
export const cancelSession = async (req: Request, res: Response) => {
  try {
    const result = await scheduleService.cancelSession(
      req.params.id as string, req.user!.userId, req.user!.role,
    );
    res.json({ success: true, data: result });
  } catch (err: any) {
    const status = err.message.includes('not found') ? 404 : 400;
    res.status(status).json({ success: false, message: err.message });
  }
};

// ─────────────────────────────────────────────
// DELETE /schedule/:id
// ─────────────────────────────────────────────
export const deleteSession = async (req: Request, res: Response) => {
  try {
    const result = await scheduleService.deleteSession(
      req.params.id as string, req.user!.userId, req.user!.role,
    );
    res.json({ success: true, data: result });
  } catch (err: any) {
    const status = err.message.includes('not found') ? 404 : 403;
    res.status(status).json({ success: false, message: err.message });
  }
};

// ─────────────────────────────────────────────
// POST /schedule/:id/notify
// ─────────────────────────────────────────────
export const sendReminder = async (req: Request, res: Response) => {
  try {
    const dto    = NotifyStudentsSchema.parse(req.body);
    const result = await scheduleService.sendReminder(
      req.params.id as string , dto, req.user!.userId, req.user!.role,
    );
    res.json({ success: true, data: result });
  } catch (err: any) {
    const status = err.message.includes('not found') ? 404 : 400;
    res.status(status).json({ success: false, message: err.message });
  }
};