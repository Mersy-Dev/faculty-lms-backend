import { z } from 'zod';

// ─────────────────────────────────────────────
// TOPIC
// ─────────────────────────────────────────────

export const TopicSchema = z.object({
  title:        z.string().min(1, 'Topic title is required').trim(),
  description:  z.string().trim().optional(),
  orderIndex:   z.number().int().min(0).default(0),
  resourceUrls: z.array(z.string().url()).optional().default([]),
});

export const UpdateTopicSchema = z
  .object({
    title:        z.string().min(1).trim().optional(),
    description:  z.string().trim().optional(),
    orderIndex:   z.number().int().min(0).optional(),
    resourceUrls: z.array(z.string().url()).optional(),
  })
  .refine((d) => Object.keys(d).length > 0, { message: 'Provide at least one field' });

export const ReorderItemsSchema = z.object({
  ids: z.array(z.string().min(1)).min(1, 'Provide at least one ID'),
});

// ─────────────────────────────────────────────
// MODULE
// ─────────────────────────────────────────────

export const ModuleSchema = z.object({
  title:       z.string().min(1, 'Module title is required').trim(),
  description: z.string().trim().optional(),
  orderIndex:  z.number().int().min(0).default(0),
  weekNumber:  z.number().int().min(1).optional(),
  topics:      z.array(TopicSchema).optional().default([]),
});

export const UpdateModuleSchema = z
  .object({
    title:       z.string().min(1).trim().optional(),
    description: z.string().trim().optional(),
    orderIndex:  z.number().int().min(0).optional(),
    weekNumber:  z.number().int().min(1).optional(),
  })
  .refine((d) => Object.keys(d).length > 0, { message: 'Provide at least one field' });

// ─────────────────────────────────────────────
// SESSION
// ─────────────────────────────────────────────

export const CreateSessionSchema = z.object({
  title:        z.string().min(1, 'Session title is required').trim(),
  description:  z.string().trim().optional(),
  scheduledAt:  z.coerce.date(),
  durationMins: z.number().int().min(15).max(480).default(60),
  mode:         z.enum(['IN_PERSON', 'ONLINE', 'HYBRID']),
  meetingLink:  z.string().url().optional(),
  location:     z.string().trim().optional(),
  facultyId:    z.string().min(1),              // facilitator (defaults to course owner in service)
});

export const UpdateSessionSchema = z
  .object({
    title:        z.string().min(1).trim().optional(),
    description:  z.string().trim().optional(),
    scheduledAt:  z.coerce.date().optional(),
    durationMins: z.number().int().min(15).max(480).optional(),
    mode:         z.enum(['IN_PERSON', 'ONLINE', 'HYBRID']).optional(),
    meetingLink:  z.string().url().optional(),
    location:     z.string().trim().optional(),
    status:       z.enum(['SCHEDULED', 'COMPLETED', 'CANCELLED']).optional(),
    recordingUrl: z.string().url().optional(),
    facultyId:    z.string().min(1).optional(),
  })
  .refine((d) => Object.keys(d).length > 0, { message: 'Provide at least one field' });

// ─────────────────────────────────────────────
// ASSESSMENT
// ─────────────────────────────────────────────

export const CreateAssessmentSchema = z.object({
  title:         z.string().min(1, 'Assessment title is required').trim(),
  type:          z.enum(['QUIZ', 'ASSIGNMENT', 'PROJECT', 'EXAM']),
  description:   z.string().trim().optional(),
  dueAt:         z.coerce.date().optional(),
  totalMarks:    z.number().int().min(1).default(100),
  weightPercent: z.number().min(0).max(100),
  moduleId:      z.string().optional(),             // optional link to a module
});

export const UpdateAssessmentSchema = CreateAssessmentSchema
  .partial()
  .refine((d) => Object.keys(d).length > 0, { message: 'Provide at least one field' });

// ─────────────────────────────────────────────
// COURSE
// ─────────────────────────────────────────────

export const CreateCourseSchema = z.object({
  // Placement — received from route params or body
  programmeId:   z.string().min(1, 'programmeId is required'),
  trackId:       z.string().min(1, 'trackId is required'),

  // Identity
  title:         z.string().min(1, 'Course title is required').trim(),
  code:          z.string().min(1, 'Course code is required').trim().toUpperCase(),
  description:   z.string().trim().optional(),
  coverImageUrl: z.string().url().optional(),

  // Scheduling
  semester:      z.string().min(1, 'Semester is required').trim(),
  startDate:     z.coerce.date().optional(),
  endDate:       z.coerce.date().optional(),
  maxEnrollment: z.number().int().min(1).optional(),

  // Co-instructors
  coFacultyIds:  z.array(z.string().min(1)).optional().default([]),

  // Curriculum (can be seeded on creation or built later)
  modules:       z.array(ModuleSchema).optional().default([]),
  sessions:      z.array(CreateSessionSchema).optional().default([]),
  assessments:   z.array(CreateAssessmentSchema).optional().default([]),

  tags:          z.array(z.string().trim().toLowerCase()).optional().default([]),
}).refine(
  (d) => !d.startDate || !d.endDate || d.endDate > d.startDate,
  { message: 'endDate must be after startDate', path: ['endDate'] },
);

export const UpdateCourseSchema = z
  .object({
    title:         z.string().min(1).trim().optional(),
    description:   z.string().trim().optional(),
    coverImageUrl: z.string().url().optional(),
    semester:      z.string().min(1).trim().optional(),
    startDate:     z.coerce.date().optional(),
    endDate:       z.coerce.date().optional(),
    maxEnrollment: z.number().int().min(1).optional(),
    coFacultyIds:  z.array(z.string().min(1)).optional(),
    tags:          z.array(z.string().trim().toLowerCase()).optional(),
    status:        z.enum(['ACTIVE', 'ARCHIVED']).optional(),
  })
  .refine((d) => Object.keys(d).length > 0, { message: 'Provide at least one field to update' });

export const EnrollStudentsSchema = z.object({
  studentIds: z.array(z.string().min(1)).min(1, 'Provide at least one student ID'),
});

export const GetCoursesQuerySchema = z.object({
  page:        z.coerce.number().int().min(1).default(1),
  limit:       z.coerce.number().int().min(1).max(100).default(20),
  semester:    z.string().optional(),
  status:      z.enum(['ACTIVE', 'ARCHIVED']).optional(),
  search:      z.string().optional(),
  programmeId: z.string().optional(),
  trackId:     z.string().optional(),
  tag:         z.string().optional(),
});

// ─────────────────────────────────────────────
// TYPES
// ─────────────────────────────────────────────

export type CreateCourseDto      = z.infer<typeof CreateCourseSchema>;
export type UpdateCourseDto      = z.infer<typeof UpdateCourseSchema>;
export type EnrollStudentsDto    = z.infer<typeof EnrollStudentsSchema>;
export type TopicDto             = z.infer<typeof TopicSchema>;
export type UpdateTopicDto       = z.infer<typeof UpdateTopicSchema>;
export type ModuleDto            = z.infer<typeof ModuleSchema>;
export type UpdateModuleDto      = z.infer<typeof UpdateModuleSchema>;
export type CreateSessionDto     = z.infer<typeof CreateSessionSchema>;
export type UpdateSessionDto     = z.infer<typeof UpdateSessionSchema>;
export type CreateAssessmentDto  = z.infer<typeof CreateAssessmentSchema>;
export type UpdateAssessmentDto  = z.infer<typeof UpdateAssessmentSchema>;
export type GetCoursesQueryDto   = z.infer<typeof GetCoursesQuerySchema>;
export type ReorderItemsDto      = z.infer<typeof ReorderItemsSchema>;