import { z } from 'zod';

export const CreateTrackSchema = z.object({
  name:        z.string().min(1, 'Track name is required').trim(),
  code:        z.string().min(1).max(10).trim().toUpperCase(),
  description: z.string().trim().optional(),
  orderIndex:  z.coerce.number().int().min(0).default(0),
});

export const UpdateTrackSchema = CreateTrackSchema
  .partial()
  .refine((d) => Object.keys(d).length > 0, {
    message: 'Provide at least one field to update',
  });

export const GetTracksQuerySchema = z.object({
  page:   z.coerce.number().int().min(1).default(1),
  limit:  z.coerce.number().int().min(1).max(100).default(20),
  active: z.enum(['true', 'false']).optional(),
});

export type CreateTrackDto    = z.infer<typeof CreateTrackSchema>;
export type UpdateTrackDto    = z.infer<typeof UpdateTrackSchema>;
export type GetTracksQueryDto = z.infer<typeof GetTracksQuerySchema>;