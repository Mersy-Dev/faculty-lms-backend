import { z } from 'zod';

export const CreateSubmissionSchema = z.object({
  assignmentId: z.string().min(1),
  contentType:  z.enum(['FILE', 'URL', 'TEXT']),
  fileUrl:      z.string().min(1).optional(),   // ← was z.string().url() — local paths aren't URLs
  urlLink:      z.string().url().optional(),
  textContent:  z.string().optional(),
}).refine((data) => {
  if (data.contentType === 'FILE' && !data.fileUrl)     return false;
  if (data.contentType === 'URL'  && !data.urlLink)     return false;
  if (data.contentType === 'TEXT' && !data.textContent) return false;
  return true;
}, { message: 'Content field is required for the selected contentType' });

export const GradeSubmissionSchema = z.object({
  score:    z.number().min(0),
  feedback: z.string().optional(),
});

export const GetSubmissionsQuerySchema = z.object({
  page:         z.coerce.number().int().min(1).default(1),
  limit:        z.coerce.number().int().min(1).max(100).default(20),
  assignmentId: z.string().optional(),
  studentId:    z.string().optional(),
  status:       z.enum(['PENDING', 'GRADED', 'LATE']).optional(),
});

export type CreateSubmissionDto    = z.infer<typeof CreateSubmissionSchema>;
export type GradeSubmissionDto     = z.infer<typeof GradeSubmissionSchema>;
export type GetSubmissionsQueryDto = z.infer<typeof GetSubmissionsQuerySchema>;