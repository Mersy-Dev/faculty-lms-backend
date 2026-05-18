import { z } from 'zod';

// ─────────────────────────────────────────────────────────────
// UPDATE OWN PROFILE
// FIXED: added bio, website, twitter, github — they were missing,
// which caused validate() to strip them before they reached the
// service, so MongoDB never stored them.
// ─────────────────────────────────────────────────────────────
export const UpdateProfileSchema = z
  .object({
    firstName: z.string().min(1, 'First name is required').trim().optional(),
    lastName:  z.string().min(1, 'Last name is required').trim().optional(),
    avatarUrl: z.string().url({ message: 'Avatar must be a valid URL' }).optional(),

    // ← these four were missing — that was the root cause
    bio:     z.string().max(160, 'Bio must be under 160 characters').optional(),
    website: z.string().url('Must be a valid URL').optional().or(z.literal('')),
    twitter: z.string().optional(),
    github:  z.string().optional(),
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: 'At least one field must be provided',
  });

// ─────────────────────────────────────────────────────────────
// ADMIN UPDATE ANY USER
// ─────────────────────────────────────────────────────────────
export const UpdateUserByAdminSchema = z.object({
  firstName: z.string().min(1).trim().optional(),
  lastName:  z.string().min(1).trim().optional(),
  role:      z.enum(['FACULTY', 'STUDENT', 'ADMIN']).optional(),
  isActive:  z.boolean().optional(),
  avatarUrl: z.string().url().optional(),
  level:     z.number().int().min(1).max(8).optional(),
});

// ─────────────────────────────────────────────────────────────
// LIST / SEARCH USERS
// ─────────────────────────────────────────────────────────────
export const GetUsersQuerySchema = z.object({
  page:   z.coerce.number().int().min(1).default(1),
  limit:  z.coerce.number().int().min(1).max(500).default(20),
  role:   z.enum(['FACULTY', 'STUDENT', 'ADMIN']).optional(),
  search: z.string().optional(),
  active: z.enum(['true', 'false']).optional(),
});

// ─────────────────────────────────────────────────────────────
// CHANGE PASSWORD
// ─────────────────────────────────────────────────────────────
export const ChangePasswordSchema = z
  .object({
    currentPassword: z.string().min(1, 'Current password is required'),
    newPassword:     z.string().min(8, 'New password must be at least 8 characters'),
    confirmPassword: z.string(),
  })
  .refine((d) => d.newPassword === d.confirmPassword, {
    message: "Passwords don't match",
    path:    ['confirmPassword'],
  });

// ─────────────────────────────────────────────────────────────
// UPDATE NOTIFICATION PREFERENCES
// ─────────────────────────────────────────────────────────────
export const UpdateNotificationsSchema = z.object({
  emailUpdates:   z.boolean(),
  emailSecurity:  z.boolean(),
  emailActivity:  z.boolean(),
  emailMarketing: z.boolean(),
});

// ─────────────────────────────────────────────────────────────
// DELETE OWN ACCOUNT
// ─────────────────────────────────────────────────────────────
export const DeleteAccountSchema = z.object({
  confirm: z.literal('DELETE', {
    errorMap: () => ({ message: 'Send "DELETE" as confirm value' }),
  }),
});
  
// ─────────────────────────────────────────────────────────────
// Exported types
// ─────────────────────────────────────────────────────────────
export type UpdateProfileDto       = z.infer<typeof UpdateProfileSchema>;
export type UpdateUserByAdminDto   = z.infer<typeof UpdateUserByAdminSchema>;
export type GetUsersQueryDto       = z.infer<typeof GetUsersQuerySchema>;
export type ChangePasswordDto      = z.infer<typeof ChangePasswordSchema>;
export type UpdateNotificationsDto = z.infer<typeof UpdateNotificationsSchema>;
export type DeleteAccountDto       = z.infer<typeof DeleteAccountSchema>;