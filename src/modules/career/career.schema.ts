// import { z } from 'zod';

// /* ══════════════════════════════════════════════════════════════
//    CAREER PATH
// ══════════════════════════════════════════════════════════════ */

// export const CareerPathSchema = z.object({
//   currentSkills:   z.array(z.string().min(1)).min(1).max(30),
//   targetRole:      z.string().min(2).max(100),
//   experienceLevel: z.enum(['student', 'junior', 'mid']).default('student'),
// });

// export const GetCareerPathsQuerySchema = z.object({
//   page:  z.coerce.number().int().min(1).default(1),
//   limit: z.coerce.number().int().min(1).max(50).default(20),
// });

// /* ══════════════════════════════════════════════════════════════
//    INTERVIEW PREP
// ══════════════════════════════════════════════════════════════ */

// export const StartInterviewSchema = z.object({
//   targetRole:  z.string().min(2).max(100),
//   difficulty:  z.enum(['easy', 'medium', 'hard']).default('medium'),
//   questionCount: z.coerce.number().int().min(3).max(10).default(5),
//   focusArea:   z.enum(['technical', 'behavioral', 'mixed']).default('mixed'),
// });

// export const SubmitAnswerSchema = z.object({
//   questionIndex: z.coerce.number().int().min(0),
//   answer:        z.string().min(5).max(5000),
// });

// export const GetInterviewSessionsQuerySchema = z.object({
//   page:   z.coerce.number().int().min(1).default(1),
//   limit:  z.coerce.number().int().min(1).max(50).default(20),
//   status: z.enum(['in-progress', 'completed']).optional(),
// });

// /* ══════════════════════════════════════════════════════════════
//    JOB BOARD
// ══════════════════════════════════════════════════════════════ */

// export const CreateJobSchema = z.object({
//   title:        z.string().min(3).max(150),
//   company:      z.string().min(2).max(100),
//   type:         z.enum(['internship', 'full-time', 'part-time', 'remote']),
//   role:         z.string().min(2).max(100),                        // e.g. "Frontend Developer"
//   description:  z.string().min(50).max(5000),
//   requirements: z.array(z.string()).min(1).max(20),
//   skills:       z.array(z.string()).min(1).max(20),
//   location:     z.string().max(100).optional(),
//   isRemote:     z.boolean().default(false),
//   deadline:     z.string().datetime({ offset: true }).optional(),   // ISO string
//   salaryRange:  z.string().max(60).optional(),                     // e.g. "$1,500/mo"
// });

// export const UpdateJobSchema = CreateJobSchema.partial().extend({
//   status: z.enum(['active', 'closed']).optional(),
// });

// export const GetJobsQuerySchema = z.object({
//   page:     z.coerce.number().int().min(1).default(1),
//   limit:    z.coerce.number().int().min(1).max(50).default(20),
//   type:     z.enum(['internship', 'full-time', 'part-time', 'remote']).optional(),
//   isRemote: z.coerce.boolean().optional(),
//   skills:   z.string().optional(),   // comma-separated, parsed in service
//   search:   z.string().max(100).optional(),
//   status:   z.enum(['active', 'closed']).optional(),
// });

// export const ApplyJobSchema = z.object({
//   coverLetter: z.string().min(50).max(3000),
//   resumeText:  z.string().min(100).max(8000).optional(),  // paste-in resume
// });

// export const UpdateApplicationStatusSchema = z.object({
//   status:  z.enum(['pending', 'shortlisted', 'rejected', 'hired']),
//   note:    z.string().max(500).optional(),
// });

// export const GetApplicationsQuerySchema = z.object({
//   page:   z.coerce.number().int().min(1).default(1),
//   limit:  z.coerce.number().int().min(1).max(50).default(20),
//   status: z.enum(['pending', 'shortlisted', 'rejected', 'hired']).optional(),
// });

// /* ══════════════════════════════════════════════════════════════
//    TS TYPES
// ══════════════════════════════════════════════════════════════ */

// export type CareerPathDto                  = z.infer<typeof CareerPathSchema>;
// export type GetCareerPathsQueryDto         = z.infer<typeof GetCareerPathsQuerySchema>;

// export type StartInterviewDto              = z.infer<typeof StartInterviewSchema>;
// export type SubmitAnswerDto                = z.infer<typeof SubmitAnswerSchema>;
// export type GetInterviewSessionsQueryDto   = z.infer<typeof GetInterviewSessionsQuerySchema>;

// export type CreateJobDto                   = z.infer<typeof CreateJobSchema>;
// export type UpdateJobDto                   = z.infer<typeof UpdateJobSchema>;
// export type GetJobsQueryDto                = z.infer<typeof GetJobsQuerySchema>;
// export type ApplyJobDto                    = z.infer<typeof ApplyJobSchema>;
// export type UpdateApplicationStatusDto     = z.infer<typeof UpdateApplicationStatusSchema>;
// export type GetApplicationsQueryDto        = z.infer<typeof GetApplicationsQuerySchema>;




import { z } from 'zod';

/* ══════════════════════════════════════════════════════════════
   CAREER PATH (unchanged — still AI-powered)
══════════════════════════════════════════════════════════════ */
export const CareerPathSchema = z.object({
  currentSkills:   z.array(z.string().min(1)).min(1).max(30),
  targetRole:      z.string().min(2).max(100),
  experienceLevel: z.enum(['student', 'junior', 'mid']).default('student'),
});

export const GetCareerPathsQuerySchema = z.object({
  page:  z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(20),
});

/* ══════════════════════════════════════════════════════════════
   JOB BOARD — search params (hits JSearch API, no AI)
══════════════════════════════════════════════════════════════ */
export const JobSearchSchema = z.object({
  query:    z.string().min(1).max(100),                             // e.g. "cybersecurity analyst"
  page:     z.coerce.number().int().min(1).default(1),
  type:     z.enum(['FULLTIME', 'PARTTIME', 'INTERN', 'CONTRACTOR']).optional(),
  remote:   z.coerce.boolean().optional(),
  datePost: z.enum(['all', 'today', '3days', 'week', 'month']).default('month'),
});

export const SaveJobSchema = z.object({
  externalId:  z.string().min(1),
  title:       z.string().min(1).max(200),
  company:     z.string().min(1).max(100),
  location:    z.string().max(150).optional(),
  type:        z.string().max(50).optional(),
  isRemote:    z.boolean().default(false),
  applyUrl:    z.string().url(),
  salary:      z.string().max(100).optional(),
  logoUrl:     z.string().optional(),
  postedAt:    z.string().optional(),
});

/* ══════════════════════════════════════════════════════════════
   INTERVIEW PREP — question bank (no AI, seeded DB)
══════════════════════════════════════════════════════════════ */
export const GetQuestionsSchema = z.object({
  role:       z.string().min(1).max(100).optional(),
  category:   z.enum(['technical', 'behavioral', 'system-design']).optional(),
  difficulty: z.enum(['easy', 'medium', 'hard']).optional(),
  page:       z.coerce.number().int().min(1).default(1),
  limit:      z.coerce.number().int().min(1).max(50).default(20),
  search:     z.string().max(100).optional(),
});

export const AddQuestionSchema = z.object({
  role:        z.string().min(2).max(100),
  category:    z.enum(['technical', 'behavioral', 'system-design']),
  difficulty:  z.enum(['easy', 'medium', 'hard']),
  question:    z.string().min(10).max(1000),
  hints:       z.array(z.string()).max(5).default([]),
  modelAnswer: z.string().min(20).max(5000),
  tags:        z.array(z.string()).max(10).default([]),
});

export const UpsertProgressSchema = z.object({
  questionId: z.string().min(1),
  status:     z.enum(['reviewed', 'starred']),
});

/* ══════════════════════════════════════════════════════════════
   TS TYPES
══════════════════════════════════════════════════════════════ */
export type CareerPathDto         = z.infer<typeof CareerPathSchema>;
export type GetCareerPathsQueryDto= z.infer<typeof GetCareerPathsQuerySchema>;

export type JobSearchDto          = z.infer<typeof JobSearchSchema>;
export type SaveJobDto            = z.infer<typeof SaveJobSchema>;

export type GetQuestionsDto       = z.infer<typeof GetQuestionsSchema>;
export type AddQuestionDto        = z.infer<typeof AddQuestionSchema>;
export type UpsertProgressDto     = z.infer<typeof UpsertProgressSchema>;