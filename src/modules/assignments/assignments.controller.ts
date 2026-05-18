import { Request, Response } from 'express';
import { AssignmentService } from './assignments.service';
import { GetAssignmentsQuerySchema } from './assignments.schema';

const assignmentService = new AssignmentService();

// ─────────────────────────────────────────────
// GET /assignments
// ─────────────────────────────────────────────
export const getAssignments = async (req: Request, res: Response) => {
  try {
    const query  = GetAssignmentsQuerySchema.parse(req.query as Record<string, string>);
    const result = await assignmentService.getAssignments(query, req.user!.userId, req.user!.role);
    res.json({ success: true, data: result });
  } catch (err: any) {
    res.status(400).json({ success: false, message: err.message });
  }
};

// ─────────────────────────────────────────────
// GET /assignments/:id
// ─────────────────────────────────────────────
export const getAssignmentById = async (req: Request, res: Response) => {
  try {
    const result = await assignmentService.getAssignmentById(req.params.id as string);
    res.json({ success: true, data: result });
  } catch (err: any) {
    const status = err.message.includes('not found') ? 404 : 400;
    res.status(status).json({ success: false, message: err.message });
  }
};

// ─────────────────────────────────────────────
// POST /assignments
// ─────────────────────────────────────────────
export const createAssignment = async (req: Request, res: Response) => {
  try {
    const result = await assignmentService.createAssignment(req.body, req.user!.userId);
    res.status(201).json({ success: true, data: result });
  } catch (err: any) {
    res.status(400).json({ success: false, message: err.message });
  }
};

// ─────────────────────────────────────────────
// PUT /assignments/:id
// ─────────────────────────────────────────────
export const updateAssignment = async (req: Request, res: Response) => {
  try {
    const result = await assignmentService.updateAssignment(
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
// DELETE /assignments/:id
// ─────────────────────────────────────────────
export const deleteAssignment = async (req: Request, res: Response) => {
  try {
    const result = await assignmentService.deleteAssignment(
      req.params.id as string, req.user!.userId, req.user!.role,
    );
    res.json({ success: true, data: result });
  } catch (err: any) {
    const status = err.message.includes('not found') ? 404
      : err.message.includes('permission') ? 403 : 400;
    res.status(status).json({ success: false, message: err.message });
  }
};