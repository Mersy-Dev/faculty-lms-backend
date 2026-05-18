import { Request, Response } from 'express';
import { CareerService } from './career.service';
import {
  CareerPathSchema,
  GetCareerPathsQuerySchema,
  JobSearchSchema,
  SaveJobSchema,
  GetQuestionsSchema,
  AddQuestionSchema,
  UpsertProgressSchema,
} from './career.schema';

const svc = new CareerService();

const ok   = (res: Response, data: any, status = 200) => res.status(status).json({ success: true,  data });
const fail = (res: Response, err: any) => {
      console.error('[Career]', err.message); // ADD THIS

  const status =
    err.message?.includes('not found')     ? 404 :
    err.message?.includes('Not authorised')? 403 : 400;
  res.status(status).json({ success: false, message: err.message });
};

/* ══════════════════════════════════════════════════════════════
   CAREER PATH  (AI)
══════════════════════════════════════════════════════════════ */
export const generateCareerPath = async (req: Request, res: Response) => {
  try { ok(res, await svc.generateCareerPath(CareerPathSchema.parse(req.body), req.user!.userId), 201); }
  catch (e) { fail(res, e); }
};

export const getCareerPaths = async (req: Request, res: Response) => {
  try { ok(res, await svc.getCareerPaths(req.user!.userId, GetCareerPathsQuerySchema.parse(req.query))); }
  catch (e) { fail(res, e); }
};

export const getCareerPathById = async (req: Request, res: Response) => {
  try { ok(res, await svc.getCareerPathById(req.params.id as string, req.user!.userId)); }
  catch (e) { fail(res, e); }
};

export const deleteCareerPath = async (req: Request, res: Response) => {
  try { ok(res, await svc.deleteCareerPath(req.params.id as string, req.user!.userId)); }
  catch (e) { fail(res, e); }
};

/* ══════════════════════════════════════════════════════════════
   JOB BOARD
══════════════════════════════════════════════════════════════ */

// GET /api/career/jobs?query=cybersecurity&page=1&type=FULLTIME&remote=true
export const searchJobs = async (req: Request, res: Response) => {
  try { ok(res, await svc.searchJobs(JobSearchSchema.parse(req.query))); }
  catch (e) { fail(res, e); }
};

// POST /api/career/jobs/save
export const saveJob = async (req: Request, res: Response) => {
  try { ok(res, await svc.saveJob(SaveJobSchema.parse(req.body), req.user!.userId), 201); }
  catch (e) { fail(res, e); }
};

// GET /api/career/jobs/saved
export const getSavedJobs = async (req: Request, res: Response) => {
  try { ok(res, await svc.getSavedJobs(req.user!.userId)); }
  catch (e) { fail(res, e); }
};

// DELETE /api/career/jobs/saved/:externalId
export const unsaveJob = async (req: Request, res: Response) => {
  try { ok(res, await svc.unsaveJob(req.params.externalId as string, req.user!.userId)); }
  catch (e) { fail(res, e); }
};

// POST /api/career/jobs/saved-status
// Body: { ids: string[] } — returns { [id]: boolean }
export const getSavedStatus = async (req: Request, res: Response) => {
  try {
    const ids = req.body.ids;
    if (!Array.isArray(ids)) return res.status(400).json({ success: false, message: 'ids must be an array' });
    ok(res, await svc.getSavedStatus(ids, req.user!.userId));
  } catch (e) { fail(res, e); }
};

/* ══════════════════════════════════════════════════════════════
   INTERVIEW PREP
══════════════════════════════════════════════════════════════ */

// GET /api/career/interview/roles
export const getInterviewRoles = async (_req: Request, res: Response) => {
  try { ok(res, await svc.getInterviewRoles()); }
  catch (e) { fail(res, e); }
};

// GET /api/career/interview/questions
export const getQuestions = async (req: Request, res: Response) => {
  try { ok(res, await svc.getQuestions(GetQuestionsSchema.parse(req.query), req.user!.userId)); }
  catch (e) { fail(res, e); }
};

// GET /api/career/interview/questions/:id
export const getQuestionDetail = async (req: Request, res: Response) => {
  try { ok(res, await svc.getQuestionDetail(req.params.id as string, req.user!.userId)); }
  catch (e) { fail(res, e); }
};

// POST /api/career/interview/questions  (faculty/admin)
export const addQuestion = async (req: Request, res: Response) => {
  try {
    if (!['FACULTY', 'ADMIN'].includes(req.user!.role)) {
      return res.status(403).json({ success: false, message: 'Only faculty can add questions' });
    }
    ok(res, await svc.addQuestion(AddQuestionSchema.parse(req.body), req.user!.userId), 201);
  } catch (e) { fail(res, e); }
};

// DELETE /api/career/interview/questions/:id  (faculty/admin)
export const deleteQuestion = async (req: Request, res: Response) => {
  try {
    if (!['FACULTY', 'ADMIN'].includes(req.user!.role)) {
      return res.status(403).json({ success: false, message: 'Only faculty can delete questions' });
    }
    ok(res, await svc.deleteQuestion(req.params.id as string));
  } catch (e) { fail(res, e); }
};

// GET /api/career/interview/progress?role=Frontend+Developer
export const getProgressSummary = async (req: Request, res: Response) => {
  try { ok(res, await svc.getProgressSummary(req.user!.userId, req.query.role as string | undefined)); }
  catch (e) { fail(res, e); }
};

// POST /api/career/interview/progress
export const upsertProgress = async (req: Request, res: Response) => {
  try { ok(res, await svc.upsertProgress(UpsertProgressSchema.parse(req.body), req.user!.userId)); }
  catch (e) { fail(res, e); }
};

// DELETE /api/career/interview/progress/:questionId
export const removeProgress = async (req: Request, res: Response) => {
  try { ok(res, await svc.removeProgress(req.params.questionId as string, req.user!.userId)); }
  catch (e) { fail(res, e); }
};