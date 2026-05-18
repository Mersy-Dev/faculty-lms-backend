import { Router } from 'express';
import {
  register,
  login,
  refreshToken,
  logout,
  verifyEmail,
  resendVerification,
  forgotPassword,
  resetPassword,
  changePassword,
  getMe,
} from './auth.controller';
import { validate }     from '../../middleware/validate.middleware';
import { authenticate } from '../../middleware/auth.middleware';
import {
  RegisterSchema,
  LoginSchema,
  RefreshTokenSchema,
  ForgotPasswordSchema,
  ResetPasswordSchema,
  ChangePasswordSchema,
} from './auth.schema';

const router = Router();

// ── Public ─────────────────────────────────────────────────────
router.post('/register',            validate(RegisterSchema),       register);
router.post('/login',               validate(LoginSchema),          login);
router.post('/refresh',             validate(RefreshTokenSchema),   refreshToken);
router.post('/forgot-password',     validate(ForgotPasswordSchema), forgotPassword);
router.post('/reset-password',      validate(ResetPasswordSchema),  resetPassword);
router.get('/verify-email',         verifyEmail);           // GET ?token=xxx (email link)
router.post('/resend-verification', resendVerification);    // POST { email }

// ── Protected (valid JWT required) ─────────────────────────────
router.use(authenticate);
router.post('/logout',          logout);
router.post('/change-password', validate(ChangePasswordSchema), changePassword);
router.get('/me',               getMe);

export default router;