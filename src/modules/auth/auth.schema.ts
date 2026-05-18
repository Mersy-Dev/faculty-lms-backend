import { z } from 'zod';

export const RegisterSchema = z.object({
  email:     z.string().email({ message: 'Invalid email address' }),
  password:  z.string().min(8, { message: 'Password must be at least 8 characters' }),
  firstName: z.string().min(1, { message: 'First name is required' }).trim(),
  lastName:  z.string().min(1, { message: 'Last name is required' }).trim(),
  // Admin cannot self-register — only FACULTY and STUDENT are allowed
  role: z.enum(['FACULTY', 'STUDENT'], {
    errorMap: () => ({ message: 'Role must be FACULTY or STUDENT' }),
  }),
});

export const LoginSchema = z.object({
  email:    z.string().email(),
  password: z.string().min(1, { message: 'Password is required' }),
});

export const RefreshTokenSchema = z.object({
  refreshToken: z.string().min(1, { message: 'Refresh token is required' }),
});

export const ForgotPasswordSchema = z.object({
  email: z.string().email({ message: 'Invalid email address' }),
});

export const ResetPasswordSchema = z.object({
  token:    z.string().min(1, { message: 'Token is required' }),
  password: z.string().min(8, { message: 'Password must be at least 8 characters' }),
});

export const ChangePasswordSchema = z.object({
  currentPassword: z.string().min(1, { message: 'Current password is required' }),
  newPassword:     z.string().min(8, { message: 'New password must be at least 8 characters' }),
}).refine((data) => data.currentPassword !== data.newPassword, {
  message: 'New password must be different from current password',
  path:    ['newPassword'],
});

export type RegisterDto       = z.infer<typeof RegisterSchema>;
export type LoginDto          = z.infer<typeof LoginSchema>;
export type RefreshTokenDto   = z.infer<typeof RefreshTokenSchema>;
export type ForgotPasswordDto = z.infer<typeof ForgotPasswordSchema>;
export type ResetPasswordDto  = z.infer<typeof ResetPasswordSchema>;
export type ChangePasswordDto = z.infer<typeof ChangePasswordSchema>;