import { z } from 'zod';

/* ══════════════════════════════════════════════════════════════
   CAREER PATH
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
   INTERVIEW PREP
══════════════════════════════════════════════════════════════ */

export const StartInterviewSchema = z.object({
  targetRole:  z.string().min(2).max(100),
  difficulty:  z.enum(['easy', 'medium', 'hard']).default('medium'),
  questionCount: z.coerce.number().int().min(3).max(10).default(5),
  focusArea:   z.enum(['technical', 'behavioral', 'mixed']).default('mixed'),
});

export const SubmitAnswerSchema = z.object({
  questionIndex: z.coerce.number().int().min(0),
  answer:        z.string().min(5).max(5000),
});

export const GetInterviewSessionsQuerySchema = z.object({
  page:   z.coerce.number().int().min(1).default(1),
  limit:  z.coerce.number().int().min(1).max(50).default(20),
  status: z.enum(['in-progress', 'completed']).optional(),
});

/* ══════════════════════════════════════════════════════════════
   JOB BOARD
══════════════════════════════════════════════════════════════ */

export const CreateJobSchema = z.object({
  title:        z.string().min(3).max(150),
  company:      z.string().min(2).max(100),
  type:         z.enum(['internship', 'full-time', 'part-time', 'remote']),
  role:         z.string().min(2).max(100),                        // e.g. "Frontend Developer"
  description:  z.string().min(50).max(5000),
  requirements: z.array(z.string()).min(1).max(20),
  skills:       z.array(z.string()).min(1).max(20),
  location:     z.string().max(100).optional(),
  isRemote:     z.boolean().default(false),
  deadline:     z.string().datetime({ offset: true }).optional(),   // ISO string
  salaryRange:  z.string().max(60).optional(),                     // e.g. "$1,500/mo"
});

export const UpdateJobSchema = CreateJobSchema.partial().extend({
  status: z.enum(['active', 'closed']).optional(),
});

export const GetJobsQuerySchema = z.object({
  page:     z.coerce.number().int().min(1).default(1),
  limit:    z.coerce.number().int().min(1).max(50).default(20),
  type:     z.enum(['internship', 'full-time', 'part-time', 'remote']).optional(),
  isRemote: z.coerce.boolean().optional(),
  skills:   z.string().optional(),   // comma-separated, parsed in service
  search:   z.string().max(100).optional(),
  status:   z.enum(['active', 'closed']).optional(),
});

export const ApplyJobSchema = z.object({
  coverLetter: z.string().min(50).max(3000),
  resumeText:  z.string().min(100).max(8000).optional(),  // paste-in resume
});

export const UpdateApplicationStatusSchema = z.object({
  status:  z.enum(['pending', 'shortlisted', 'rejected', 'hired']),
  note:    z.string().max(500).optional(),
});

export const GetApplicationsQuerySchema = z.object({
  page:   z.coerce.number().int().min(1).default(1),
  limit:  z.coerce.number().int().min(1).max(50).default(20),
  status: z.enum(['pending', 'shortlisted', 'rejected', 'hired']).optional(),
});

/* ══════════════════════════════════════════════════════════════
   TS TYPES
══════════════════════════════════════════════════════════════ */

export type CareerPathDto                  = z.infer<typeof CareerPathSchema>;
export type GetCareerPathsQueryDto         = z.infer<typeof GetCareerPathsQuerySchema>;

export type StartInterviewDto              = z.infer<typeof StartInterviewSchema>;
export type SubmitAnswerDto                = z.infer<typeof SubmitAnswerSchema>;
export type GetInterviewSessionsQueryDto   = z.infer<typeof GetInterviewSessionsQuerySchema>;

export type CreateJobDto                   = z.infer<typeof CreateJobSchema>;
export type UpdateJobDto                   = z.infer<typeof UpdateJobSchema>;
export type GetJobsQueryDto                = z.infer<typeof GetJobsQuerySchema>;
export type ApplyJobDto                    = z.infer<typeof ApplyJobSchema>;
export type UpdateApplicationStatusDto     = z.infer<typeof UpdateApplicationStatusSchema>;
export type GetApplicationsQueryDto        = z.infer<typeof GetApplicationsQuerySchema>;