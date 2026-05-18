import { z } from 'zod';

export const CreateProgrammeSchema = z.object({
  name:        z.string().min(2).trim(),
  code:        z.string().min(1).max(10).trim().toUpperCase(),
  description: z.string().optional(),
  totalLevels: z.coerce.number().int().min(1).max(8).default(4),
});

export const UpdateProgrammeSchema = CreateProgrammeSchema.partial();

export const GetProgrammesQuerySchema = z.object({
  page:   z.coerce.number().int().min(1).default(1),
  limit:  z.coerce.number().int().min(1).max(100).default(20),
  active: z.enum(['true', 'false']).optional(),
  search: z.string().optional(),
});

// Used when assigning a student/faculty to a programme
export const AssignProgrammeSchema = z.object({
  programmeId: z.string().min(1),
  trackId:     z.string().min(1).optional(),                      // optional: assign to specific track
  level:       z.coerce.number().int().min(1).max(8).optional(),  // required for students
});

export type CreateProgrammeDto    = z.infer<typeof CreateProgrammeSchema>;
export type UpdateProgrammeDto    = z.infer<typeof UpdateProgrammeSchema>;
export type GetProgrammesQueryDto = z.infer<typeof GetProgrammesQuerySchema>;
export type AssignProgrammeDto    = z.infer<typeof AssignProgrammeSchema>;