import { Router } from 'express';
import { authenticate } from '../../middleware/auth.middleware';
import {
  // Career Path
  generateCareerPath,
  getCareerPaths,
  getCareerPathById,
  deleteCareerPath,
  // Interview Prep
  startInterview,
  submitAnswer,
  getInterviewSessions,
  getInterviewSessionById,
  deleteInterviewSession,
  // Job Board — Listings
  createJob,
  getJobs,
  getJobById,
  updateJob,
  deleteJob,
  // Job Board — Applications
  applyToJob,
  getApplicationsForJob,
  getMyApplications,
  updateApplicationStatus,
} from './career.controller';

const router = Router();

// All career routes require authentication
router.use(authenticate);

/* ══════════════════════════════════════════════════════════════
   CAREER PATH
   POST   /api/career/paths          → generate AI roadmap (saved to DB)
   GET    /api/career/paths          → list user's saved paths
   GET    /api/career/paths/:id      → get one full path
   DELETE /api/career/paths/:id      → delete a saved path
══════════════════════════════════════════════════════════════ */
router.post('/paths',       generateCareerPath);
router.get('/paths',        getCareerPaths);
router.get('/paths/:id',    getCareerPathById);
router.delete('/paths/:id', deleteCareerPath);

/* ══════════════════════════════════════════════════════════════
   INTERVIEW PREP
   POST   /api/career/interview/start         → generate questions, open session
   GET    /api/career/interview/sessions      → list user's sessions
   GET    /api/career/interview/:id           → full session with Q&A
   DELETE /api/career/interview/:id           → delete session
   POST   /api/career/interview/:id/answer    → submit answer, get AI feedback
   
   NOTE: /sessions must come before /:id so Express doesn't treat
         "sessions" as a mongo id param.
══════════════════════════════════════════════════════════════ */
router.post('/interview/start',         startInterview);
router.get('/interview/sessions',       getInterviewSessions);
router.get('/interview/:id',            getInterviewSessionById);
router.delete('/interview/:id',         deleteInterviewSession);
router.post('/interview/:id/answer',    submitAnswer);

/* ══════════════════════════════════════════════════════════════
   JOB BOARD — LISTINGS
   POST   /api/career/jobs          → recruiter creates listing
   GET    /api/career/jobs          → browse all active listings (filterable)
   GET    /api/career/jobs/:id      → single listing detail
   PATCH  /api/career/jobs/:id      → recruiter edits own listing
   DELETE /api/career/jobs/:id      → recruiter deletes own listing

   Query params for GET /jobs:
     ?type=internship|full-time|part-time|remote
     ?isRemote=true|false
     ?skills=React,Node.js,Python      (comma-separated)
     ?search=frontend developer        (full-text)
     ?status=active|closed
     ?page=1&limit=20
══════════════════════════════════════════════════════════════ */
router.post('/jobs',        createJob);
router.get('/jobs',         getJobs);
router.get('/jobs/:id',     getJobById);
router.patch('/jobs/:id',   updateJob);
router.delete('/jobs/:id',  deleteJob);

/* ══════════════════════════════════════════════════════════════
   JOB BOARD — APPLICATIONS
   POST   /api/career/jobs/:id/apply            → student applies
   GET    /api/career/jobs/:id/applications     → recruiter sees applicants
   GET    /api/career/applications/mine         → student's own applications
   PATCH  /api/career/applications/:id/status   → recruiter updates status

   NOTE: /applications/mine must be registered before /applications/:id
         to avoid "mine" being caught as an id param.
══════════════════════════════════════════════════════════════ */
router.post('/jobs/:id/apply',                applyToJob);
router.get('/jobs/:id/applications',          getApplicationsForJob);
router.get('/applications/mine',              getMyApplications);
router.patch('/applications/:id/status',      updateApplicationStatus);

export default router;