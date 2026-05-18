import { z } from 'zod';

// ── AI Tutor (conversational) ──────────────────────────────────
export const StartConversationSchema = z.object({
  message:  z.string().min(5).max(4000),
  mode:     z.enum(['tutor', 'quiz', 'debug', 'summarize', 'explain']).default('tutor'),
  courseId: z.string().optional(),
  context:  z.string().max(2000).optional(),
});

export const SendMessageSchema = z.object({
  message: z.string().min(1).max(4000),
});

export const GetConversationsQuerySchema = z.object({
  page:     z.coerce.number().int().min(1).default(1),
  limit:    z.coerce.number().int().min(1).max(50).default(20),
  courseId: z.string().optional(),
  mode:     z.enum(['tutor', 'quiz', 'debug', 'summarize', 'explain']).optional(),
});

// ── Resume Reviewer ───────────────────────────────────────────
export const ResumeReviewSchema = z.object({
  resumeText: z
    .string()
    .min(100, 'Resume text too short — paste your full resume')
    .max(8000, 'Resume text too long'),
});

export const ResumeImproveSchema = z.object({
  resumeText:  z.string().min(100).max(8000),
  targetField: z.string().optional(),
  review: z.object({
    weaknesses:      z.array(z.string()),
    suggestions:     z.array(z.string()),
    missingKeywords: z.array(z.string()),
    atsCompatibility: z.enum(['Good', 'Fair', 'Poor']),
  }),
});

// ── Project Generator ─────────────────────────────────────────
export const ProjectGeneratorSchema = z.object({
  skills:    z.array(z.string().min(1)).min(1).max(20),
  level:     z.enum(['Beginner', 'Intermediate', 'Advanced']),
  interests: z.string().min(3).max(300),
});

// ── Skill Gap Analyzer ────────────────────────────────────────
export const SkillGapSchema = z.object({
  currentSkills: z.array(z.string().min(1)).min(1).max(30),
  targetRole:    z.string().min(2).max(100),
});

// ── Types ─────────────────────────────────────────────────────
export type StartConversationDto     = z.infer<typeof StartConversationSchema>;
export type SendMessageDto           = z.infer<typeof SendMessageSchema>;
export type GetConversationsQueryDto = z.infer<typeof GetConversationsQuerySchema>;
export type ResumeReviewDto          = z.infer<typeof ResumeReviewSchema>;
export type ResumeImproveDto         = z.infer<typeof ResumeImproveSchema>;
export type ProjectGeneratorDto      = z.infer<typeof ProjectGeneratorSchema>;
export type SkillGapDto              = z.infer<typeof SkillGapSchema>;