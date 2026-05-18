import { z } from 'zod';

// ── Attachment sub-schema ─────────────────────────────────────────
const AttachmentSchema = z.object({
  url:       z.string().url(),
  name:      z.string().min(1),
  mimeType:  z.string().min(1),
  sizeBytes: z.number().nonnegative(),
});

// ── Base fields (no refinement — safe for .partial()) ────────────
const AssignmentBaseSchema = z.object({
  courseId:          z.string().min(1),
  title:             z.string().min(1).trim(),
  description:       z.string().optional(),
  dueDate:           z.string().datetime({ message: 'dueDate must be a valid ISO date' }),
  maxScore:          z.number().positive().optional(),
  targetType:        z.enum(['ALL', 'INDIVIDUAL']).default('ALL'),
  assignedTo:        z.array(z.string()).optional(),
  attachmentUrl:     z.string().url().optional(),           // legacy
  attachments:       z.array(AttachmentSchema).optional(),  // NEW
  scope:             z.enum(['TOPIC', 'COURSE']).default('COURSE'),
  topicId:           z.string().optional(),
  moduleId:          z.string().optional(),
  priority:          z.enum(['LOW', 'MEDIUM', 'HIGH', 'URGENT']).default('MEDIUM'),
  allowedFileTypes:  z.array(z.string()).optional(),
  submissionNote:    z.string().optional(),
  submissionMethod:  z.enum(['file', 'url', 'both']).default('file'),
  referenceUrl:      z.string().url().optional(),
});

// ── Create: cross-field refinement ───────────────────────────────
export const CreateAssignmentSchema = AssignmentBaseSchema.refine(
  (data) => data.scope !== 'TOPIC' || (!!data.topicId && !!data.moduleId),
  { message: 'topicId and moduleId are required when scope is TOPIC', path: ['topicId'] },
);

// ── Update: partial, no refinement needed ────────────────────────
export const UpdateAssignmentSchema = AssignmentBaseSchema
  .partial()
  .omit({ courseId: true });

// ── Query filters ─────────────────────────────────────────────────
export const GetAssignmentsQuerySchema = z.object({
  page:     z.coerce.number().int().min(1).default(1),
  limit:    z.coerce.number().int().min(1).max(100).default(20),
  courseId: z.string().optional(),
  scope:    z.enum(['TOPIC', 'COURSE']).optional(),
  topicId:  z.string().optional(),
  moduleId: z.string().optional(),
  priority: z.enum(['LOW', 'MEDIUM', 'HIGH', 'URGENT']).optional(), // NEW
  upcoming: z.enum(['true', 'false']).optional(),
});

export type AttachmentDto          = z.infer<typeof AttachmentSchema>;
export type CreateAssignmentDto    = z.infer<typeof CreateAssignmentSchema>;
export type UpdateAssignmentDto    = z.infer<typeof UpdateAssignmentSchema>;
export type GetAssignmentsQueryDto = z.infer<typeof GetAssignmentsQuerySchema>;