import { Request, Response } from 'express';
import { ProgrammeService } from './programmes.service';
import {
  GetProgrammesQuerySchema,
  CreateProgrammeSchema,
  UpdateProgrammeSchema,
  AssignProgrammeSchema,
} from './programmes.schema';

const svc = new ProgrammeService();

export const getProgrammes = async (req: Request, res: Response) => {
  try {
    const query  = GetProgrammesQuerySchema.parse(req.query as Record<string, string>);
    const result = await svc.getProgrammes(query);
    res.json({ success: true, data: result });
  } catch (err: any) { res.status(400).json({ success: false, message: err.message }); }
};

export const getProgrammeById = async (req: Request, res: Response) => {
  try {
    const result = await svc.getProgrammeById(req.params.id as string);
    res.json({ success: true, data: result });
  } catch (err: any) {
    res.status(err.message.includes('not found') ? 404 : 400).json({ success: false, message: err.message });
  }
};

// GET /programmes/:id/students?level=2&trackId=xxx
export const getProgrammeStudents = async (req: Request, res: Response) => {
  try {
    const level   = req.query.level   ? parseInt(req.query.level as string)   : undefined;
    const trackId = req.query.trackId ? (req.query.trackId as string)          : undefined;
    const result  = await svc.getProgrammeStudents(req.params.id as string, level, trackId);
    res.json({ success: true, data: result });
  } catch (err: any) {
    res.status(err.message.includes('not found') ? 404 : 400).json({ success: false, message: err.message });
  }
};

export const getProgrammeFaculty = async (req: Request, res: Response) => {
  try {
    const result = await svc.getProgrammeFaculty(req.params.id as string);
    res.json({ success: true, data: result });
  } catch (err: any) {
    res.status(err.message.includes('not found') ? 404 : 400).json({ success: false, message: err.message });
  }
};

export const createProgramme = async (req: Request, res: Response) => {
  try {
    const dto    = CreateProgrammeSchema.parse(req.body);
    const result = await svc.createProgramme(dto);
    res.status(201).json({ success: true, data: result });
  } catch (err: any) { res.status(400).json({ success: false, message: err.message }); }
};

export const updateProgramme = async (req: Request, res: Response) => {
  try {
    const dto    = UpdateProgrammeSchema.parse(req.body);
    const result = await svc.updateProgramme(req.params.id as string, dto);
    res.json({ success: true, data: result });
  } catch (err: any) {
    res.status(err.message.includes('not found') ? 404 : 400).json({ success: false, message: err.message });
  }
};

export const deactivateProgramme = async (req: Request, res: Response) => {
  try {
    const result = await svc.deactivateProgramme(req.params.id as string);
    res.json({ success: true, data: result });
  } catch (err: any) {
    res.status(err.message.includes('not found') ? 404 : 400).json({ success: false, message: err.message });
  }
};

export const activateProgramme = async (req: Request, res: Response) => {
  try {
    const result = await svc.activateProgramme(req.params.id as string);
    res.json({ success: true, data: result });
  } catch (err: any) {
    res.status(err.message.includes('not found') ? 404 : 400).json({ success: false, message: err.message });
  }
};

export const deleteProgramme = async (req: Request, res: Response) => {
  try {
    const result = await svc.deleteProgramme(req.params.id as string);
    res.json({ success: true, data: result });
  } catch (err: any) {
    res.status(err.message.includes('not found') ? 404 : 400).json({ success: false, message: err.message });
  }
};

export const assignUserToProgramme = async (req: Request, res: Response) => {
  try {
    const dto    = AssignProgrammeSchema.parse({ ...req.body, programmeId: req.params.id });
    const result = await svc.assignUserToProgramme(req.params.userId as string, dto);
    res.json({ success: true, data: result });
  } catch (err: any) {
    res.status(err.message.includes('not found') ? 404 : 400).json({ success: false, message: err.message });
  }
};

// programmes.controller.ts — add this handler
// export const joinProgramme = async (req: Request, res: Response) => {
//   try {
//     const dto    = AssignProgrammeSchema.parse({ ...req.body, programmeId: req.params.id });
//     const result = await svc.assignUserToProgramme((req as any).user.id, dto);
//     res.json({ success: true, data: result });
//   } catch (err: any) {
//     res.status(err.message.includes('not found') ? 404 : 400)
//        .json({ success: false, message: err.message });
//   }
// };

export const promoteStudent = async (req: Request, res: Response) => {
  try {
    const result = await svc.promoteStudent(req.params.userId as string);
    res.json({ success: true, data: result });
  } catch (err: any) {
    res.status(err.message.includes('not found') ? 404 : 400).json({ success: false, message: err.message });
  }
};