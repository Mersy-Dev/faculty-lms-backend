import { z } from 'zod';

export const CreateSessionSchema = z
  .object({
    courseId:  z.string().min(1, 'Course ID is required'),
    topicId:   z.string().optional(),
    title:     z.string().min(1, 'Session title is required').trim(),
    startTime: z.string().datetime({ message: 'startTime must be a valid ISO datetime' }),
    endTime:   z.string().datetime({ message: 'endTime must be a valid ISO datetime' }),
    location:  z.string().trim().optional(),
    notes:     z.string().trim().optional(),
  })
  .refine((d) => new Date(d.endTime) > new Date(d.startTime), {
    message: 'endTime must be after startTime',
    path: ['endTime'],
  });

export const UpdateSessionSchema = z
  .object({
    title:     z.string().min(1).trim().optional(),
    startTime: z.string().datetime().optional(),
    endTime:   z.string().datetime().optional(),
    topicId:   z.string().optional(),
    location:  z.string().trim().optional(),
    notes:     z.string().trim().optional(),
    status:    z.enum(['SCHEDULED', 'CANCELLED']).optional(),
  })
  .refine((d) => Object.keys(d).length > 0, {
    message: 'Provide at least one field to update',
  });

export const GetSessionsQuerySchema = z.object({
  page:     z.coerce.number().int().min(1).default(1),
  limit:    z.coerce.number().int().min(1).max(100).default(20),
  courseId: z.string().optional(),
  from:     z.string().datetime().optional(),
  to:       z.string().datetime().optional(),
  status:   z.enum(['SCHEDULED', 'CANCELLED']).optional(),
});

export const NotifyStudentsSchema = z.object({
  message: z.string().trim().optional(), // optional custom message
});

export type CreateSessionDto    = z.infer<typeof CreateSessionSchema>;
export type UpdateSessionDto    = z.infer<typeof UpdateSessionSchema>;
export type GetSessionsQueryDto = z.infer<typeof GetSessionsQuerySchema>;
export type NotifyStudentsDto   = z.infer<typeof NotifyStudentsSchema>;