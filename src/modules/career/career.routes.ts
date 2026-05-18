import { Router } from 'express';
import { authenticate } from '../../middleware/auth.middleware';
import {
  generateCareerPath, getCareerPaths, getCareerPathById, deleteCareerPath,
  searchJobs, saveJob, getSavedJobs, unsaveJob, getSavedStatus,
  getInterviewRoles, getQuestions, getQuestionDetail, addQuestion,
  deleteQuestion, getProgressSummary, upsertProgress, removeProgress,
} from './career.controller';

const router = Router();
router.use(authenticate);

/* ── Career Path (AI) ───────────────────────────────────────── */
router.post  ('/paths',       generateCareerPath);
router.get   ('/paths',       getCareerPaths);
router.get   ('/paths/:id',   getCareerPathById);
router.delete('/paths/:id',   deleteCareerPath);

/* ── Job Board ──────────────────────────────────────────────── */
// NOTE: static sub-routes (/saved, /saved-status) must come
//       before /:externalId to avoid Express param conflicts

// GET  /api/career/jobs?query=cybersecurity&page=1&type=FULLTIME&remote=true&datePost=month
router.get   ('/jobs',                  searchJobs);

// Saved jobs
router.post  ('/jobs/save',             saveJob);
router.post  ('/jobs/saved-status',     getSavedStatus);    // POST so we can send body with id array
router.get   ('/jobs/saved',            getSavedJobs);
router.delete('/jobs/saved/:externalId',unsaveJob);

/* ── Interview Prep (question bank) ─────────────────────────── */
// Static routes first
router.get   ('/interview/roles',                  getInterviewRoles);
router.get   ('/interview/progress',               getProgressSummary);
router.post  ('/interview/progress',               upsertProgress);
router.delete('/interview/progress/:questionId',   removeProgress);

// Question CRUD
router.get   ('/interview/questions',              getQuestions);
router.post  ('/interview/questions',              addQuestion);      // faculty/admin
router.get   ('/interview/questions/:id',          getQuestionDetail);
router.delete('/interview/questions/:id',          deleteQuestion);   // faculty/admin

export default router;