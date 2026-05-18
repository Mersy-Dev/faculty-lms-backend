import { z } from 'zod';

export const CreateNotificationSchema = z.object({
  userId:      z.string().min(1),
  type:        z.enum(['CLASS', 'ASSIGNMENT', 'GRADE', 'EMAIL']),
  title:       z.string().min(1).trim(),
  message:     z.string().min(1).trim(),
  referenceId: z.string().optional(),
});

export const GetNotificationsQuerySchema = z.object({
  page:   z.coerce.number().int().min(1).default(1),
  limit:  z.coerce.number().int().min(1).max(100).default(20),
  unread: z.enum(['true', 'false']).optional(),
});

export type CreateNotificationDto     = z.infer<typeof CreateNotificationSchema>;
export type GetNotificationsQueryDto  = z.infer<typeof GetNotificationsQuerySchema>;