import { Request, Response } from 'express';
import { CareerService } from './career.service';
import {
  CareerPathSchema,
  GetCareerPathsQuerySchema,
  StartInterviewSchema,
  SubmitAnswerSchema,
  GetInterviewSessionsQuerySchema,
  CreateJobSchema,
  UpdateJobSchema,
  GetJobsQuerySchema,
  ApplyJobSchema,
  UpdateApplicationStatusSchema,
  GetApplicationsQuerySchema,
} from './career.schema';

const careerService = new CareerService();

/* ══════════════════════════════════════════════════════════════
   CAREER PATH
══════════════════════════════════════════════════════════════ */

// POST /api/career/paths
export const generateCareerPath = async (req: Request, res: Response) => {
  try {
    const dto    = CareerPathSchema.parse(req.body);
    const result = await careerService.generateCareerPath(dto, req.user!.userId);
    res.status(201).json({ success: true, data: result });
  } catch (err: any) {
    res.status(400).json({ success: false, message: err.message });
  }
};

// GET /api/career/paths
export const getCareerPaths = async (req: Request, res: Response) => {
  try {
    const query  = GetCareerPathsQuerySchema.parse(req.query);
    const result = await careerService.getCareerPaths(req.user!.userId, query);
    res.json({ success: true, data: result });
  } catch (err: any) {
    res.status(400).json({ success: false, message: err.message });
  }
};

// GET /api/career/paths/:id
export const getCareerPathById = async (req: Request, res: Response) => {
  try {
    const result = await careerService.getCareerPathById(req.params.id as string, req.user!.userId);
    res.json({ success: true, data: result });
  } catch (err: any) {
    const status = err.message.includes('not found') ? 404 : 400;
    res.status(status).json({ success: false, message: err.message });
  }
};

// DELETE /api/career/paths/:id
export const deleteCareerPath = async (req: Request, res: Response) => {
  try {
    const result = await careerService.deleteCareerPath(req.params.id as string, req.user!.userId);
    res.json({ success: true, data: result });
  } catch (err: any) {
    const status = err.message.includes('not found') ? 404 : 400;
    res.status(status).json({ success: false, message: err.message });
  }
};

/* ══════════════════════════════════════════════════════════════
   INTERVIEW PREP
══════════════════════════════════════════════════════════════ */

// POST /api/career/interview/start
export const startInterview = async (req: Request, res: Response) => {
  try {
    const dto    = StartInterviewSchema.parse(req.body);
    const result = await careerService.startInterview(dto, req.user!.userId);
    res.status(201).json({ success: true, data: result });
  } catch (err: any) {
    res.status(400).json({ success: false, message: err.message });
  }
};

// POST /api/career/interview/:id/answer
export const submitAnswer = async (req: Request, res: Response) => {
  try {
    const dto    = SubmitAnswerSchema.parse(req.body);
    const result = await careerService.submitAnswer(req.params.id as string, dto, req.user!.userId);
    res.json({ success: true, data: result });
  } catch (err: any) {
    const status = err.message.includes('not found') ? 404 : 400;
    res.status(status).json({ success: false, message: err.message });
  }
};

// GET /api/career/interview/sessions
export const getInterviewSessions = async (req: Request, res: Response) => {
  try {
    const query  = GetInterviewSessionsQuerySchema.parse(req.query);
    const result = await careerService.getInterviewSessions(req.user!.userId, query);
    res.json({ success: true, data: result });
  } catch (err: any) {
    res.status(400).json({ success: false, message: err.message });
  }
};

// GET /api/career/interview/:id
export const getInterviewSessionById = async (req: Request, res: Response) => {
  try {
    const result = await careerService.getInterviewSessionById(req.params.id as string, req.user!.userId);
    res.json({ success: true, data: result });
  } catch (err: any) {
    const status = err.message.includes('not found') ? 404 : 400;
    res.status(status).json({ success: false, message: err.message });
  }
};

// DELETE /api/career/interview/:id
export const deleteInterviewSession = async (req: Request, res: Response) => {
  try {
    const result = await careerService.deleteInterviewSession(req.params.id as string, req.user!.userId);
    res.json({ success: true, data: result });
  } catch (err: any) {
    const status = err.message.includes('not found') ? 404 : 400;
    res.status(status).json({ success: false, message: err.message });
  }
};

/* ══════════════════════════════════════════════════════════════
   JOB BOARD — LISTINGS
══════════════════════════════════════════════════════════════ */

// POST /api/career/jobs  (recruiter only)
export const createJob = async (req: Request, res: Response) => {
  try {
    if (req.user!.role !== 'recruiter') {
      return res.status(403).json({ success: false, message: 'Only recruiters can post jobs' });
    }
    const dto    = CreateJobSchema.parse(req.body);
    const result = await careerService.createJob(dto, req.user!.userId);
    res.status(201).json({ success: true, data: result });
  } catch (err: any) {
    res.status(400).json({ success: false, message: err.message });
  }
};

// GET /api/career/jobs  (public — any authenticated user)
export const getJobs = async (req: Request, res: Response) => {
  try {
    const query  = GetJobsQuerySchema.parse(req.query);
    const result = await careerService.getJobs(query);
    res.json({ success: true, data: result });
  } catch (err: any) {
    res.status(400).json({ success: false, message: err.message });
  }
};

// GET /api/career/jobs/:id
export const getJobById = async (req: Request, res: Response) => {
  try {
    const result = await careerService.getJobById(req.params.id as string);
    res.json({ success: true, data: result });
  } catch (err: any) {
    const status = err.message.includes('not found') ? 404 : 400;
    res.status(status).json({ success: false, message: err.message });
  }
};

// PATCH /api/career/jobs/:id  (recruiter — own listings only)
export const updateJob = async (req: Request, res: Response) => {
  try {
    if (!['FACULTY', 'ADMIN'].includes(req.user!.role)) {
      return res.status(403).json({ success: false, message: 'Only recruiters can edit jobs' });
    }
    const dto    = UpdateJobSchema.parse(req.body);
    const result = await careerService.updateJob(req.params.id as string, dto, req.user!.userId);
    res.json({ success: true, data: result });
  } catch (err: any) {
    const status = err.message.includes('not found') ? 404 : 400;
    res.status(status).json({ success: false, message: err.message });
  }
};

// DELETE /api/career/jobs/:id  (recruiter — own listings only)
export const deleteJob = async (req: Request, res: Response) => {
  try {
    if (req.user!.role !== 'recruiter') {
      return res.status(403).json({ success: false, message: 'Only recruiters can delete jobs' });
    }
    const result = await careerService.deleteJob(req.params.id as string, req.user!.userId);
    res.json({ success: true, data: result });
  } catch (err: any) {
    const status = err.message.includes('not found') ? 404 : 400;
    res.status(status).json({ success: false, message: err.message });
  }
};

/* ══════════════════════════════════════════════════════════════
   JOB BOARD — APPLICATIONS
══════════════════════════════════════════════════════════════ */

// POST /api/career/jobs/:id/apply  (student only)
export const applyToJob = async (req: Request, res: Response) => {
  try {
    if (req.user!.role === 'recruiter') {
      return res.status(403).json({ success: false, message: 'Recruiters cannot apply to jobs' });
    }
    const dto    = ApplyJobSchema.parse(req.body);
    const result = await careerService.applyToJob(req.params.id as string, dto, req.user!.userId);
    res.status(201).json({ success: true, data: result });
  } catch (err: any) {
    const status =
      err.message.includes('not found')          ? 404 :
      err.message.includes('already applied')    ? 409 :
      err.message.includes('no longer accepting') ? 410 : 400;
    res.status(status).json({ success: false, message: err.message });
  }
};

// GET /api/career/jobs/:id/applications  (recruiter — own listing)
export const getApplicationsForJob = async (req: Request, res: Response) => {
  try {
    if (req.user!.role !== 'recruiter') {
      return res.status(403).json({ success: false, message: 'Access denied' });
    }
    const query  = GetApplicationsQuerySchema.parse(req.query);
    const result = await careerService.getApplicationsForJob(
      req.params.id as string,
      req.user!.userId,
      query,
    );
    res.json({ success: true, data: result });
  } catch (err: any) {
    const status = err.message.includes('not found') ? 404 : 400;
    res.status(status).json({ success: false, message: err.message });
  }
};

// GET /api/career/applications/mine  (student — their applications)
export const getMyApplications = async (req: Request, res: Response) => {
  try {
    const query  = GetApplicationsQuerySchema.parse(req.query);
    const result = await careerService.getMyApplications(req.user!.userId, query);
    res.json({ success: true, data: result });
  } catch (err: any) {
    res.status(400).json({ success: false, message: err.message });
  }
};

// PATCH /api/career/applications/:id/status  (recruiter)
export const updateApplicationStatus = async (req: Request, res: Response) => {
  try {
    if (req.user!.role !== 'recruiter') {
      return res.status(403).json({ success: false, message: 'Only recruiters can update application status' });
    }
    const dto    = UpdateApplicationStatusSchema.parse(req.body);
    const result = await careerService.updateApplicationStatus(
      req.params.id as string,
      dto,
      req.user!.userId,
    );
    res.json({ success: true, data: result });
  } catch (err: any) {
    const status =
      err.message.includes('not found')   ? 404 :
      err.message.includes('Not authorised') ? 403 : 400;
    res.status(status).json({ success: false, message: err.message });
  }
};