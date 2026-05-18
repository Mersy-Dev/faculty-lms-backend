import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import crypto from 'crypto';
import { User } from '../../models/User.model';
import { env } from '../../config/env';
import { redis } from '../../config/redis';
import { enqueueEmail } from '../../jobs/emailJob';
import {
  RegisterDto,
  LoginDto,
  RefreshTokenDto,
  ForgotPasswordDto,
  ResetPasswordDto,
  ChangePasswordDto,
} from './auth.schema';

// ── Redis key helpers ──────────────────────────────────────────
const REFRESH_KEY   = (userId: string) => `refresh:${userId}`;
const RESET_KEY     = (token: string)  => `reset:${token}`;
const BLACKLIST_KEY = (token: string)  => `blacklist:${token}`;
const VERIFY_KEY    = (token: string)  => `verify:${token}`;

export class AuthService {

  // ─────────────────────────────────────────────
  // REGISTER
  // Only FACULTY and STUDENT roles allowed (enforced by schema enum).
  // User lands on a "check your email" page — NOT the dashboard.
  // No tokens issued on register; user must verify email then login.
  // ─────────────────────────────────────────────
  async register(dto: RegisterDto) {
    const exists = await User.findOne({ email: dto.email.toLowerCase() });
    if (exists) throw new Error('Email already registered');

    const passwordHash = await bcrypt.hash(dto.password, 12);
    const user = await User.create({
      email:           dto.email.toLowerCase(),
      firstName:       dto.firstName,
      lastName:        dto.lastName,
      role:            dto.role,        // FACULTY | STUDENT only — schema enforces this
      passwordHash,
      isEmailVerified: false,           // must click link in email before logging in
    });

    // Generate a 24h verification token and store in Redis
    const verifyToken = crypto.randomBytes(32).toString('hex');
    await redis.set(VERIFY_KEY(verifyToken), user._id.toString(), 'EX', 60 * 60 * 24);

    // Send verification email (fire-and-forget — don't block response)
    this.sendVerificationEmail(user, verifyToken).catch(() => {});

    // Return ONLY enough for the frontend to show "check your email" page.
    // No accessToken / refreshToken — user cannot access the app yet.
    return {
      message:          'Account created. Please check your email to verify your account.',
      email:            user.email,
      verificationSent: true,
    };
  }

  // ─────────────────────────────────────────────
  // VERIFY EMAIL
  // Called when user clicks the link in their email.
  // After success, frontend redirects to /login.
  // ─────────────────────────────────────────────
  async verifyEmail(token: string) {
    const userId = await redis.get(VERIFY_KEY(token));
    if (!userId) throw new Error('Verification link is invalid or has expired.');

    const user = await User.findById(userId);
    if (!user) throw new Error('User not found.');

    if (user.isEmailVerified) {
      await redis.del(VERIFY_KEY(token));
      return { message: 'Email already verified. You can sign in.', alreadyVerified: true };
    }

    user.isEmailVerified = true;
    await user.save();
    await redis.del(VERIFY_KEY(token));

    return { message: 'Email verified successfully! You can now sign in.', alreadyVerified: false };
  }

  // ─────────────────────────────────────────────
  // RESEND VERIFICATION
  // ─────────────────────────────────────────────
  async resendVerification(email: string) {
    const user = await User.findOne({ email: email.toLowerCase() });

    // Always return generic message — prevents email enumeration
    if (!user || user.isEmailVerified) {
      return { message: 'If that email is registered and unverified, a new link has been sent.' };
    }

    const verifyToken = crypto.randomBytes(32).toString('hex');
    await redis.set(VERIFY_KEY(verifyToken), user._id.toString(), 'EX', 60 * 60 * 24);
    await this.sendVerificationEmail(user, verifyToken).catch(() => {});

    return { message: 'If that email is registered and unverified, a new link has been sent.' };
  }

  // ─────────────────────────────────────────────
  // LOGIN
  // Blocks unverified users — they must verify email first.
  // ─────────────────────────────────────────────
  async login(dto: LoginDto) {
    const user = await User.findOne({ email: dto.email.toLowerCase() }).select('+passwordHash');
    if (!user) throw new Error('Invalid credentials');
    if (!user.isActive) throw new Error('Account is deactivated. Contact an administrator.');

    const valid = await bcrypt.compare(dto.password, user.passwordHash);
    if (!valid) throw new Error('Invalid credentials');

    // Block login until email is verified
    if (!user.isEmailVerified) {
      throw new Error('Please verify your email before signing in. Check your inbox for the verification link.');
    }

    const tokens = await this.generateAndStoreTokens(user);
    return {
      ...tokens,
      user: this.sanitizeUser(user),
    };
  }

  // ─────────────────────────────────────────────
  // REFRESH TOKEN
  // ─────────────────────────────────────────────
  async refreshToken(dto: RefreshTokenDto) {
    let payload: any;
    try {
      payload = jwt.verify(dto.refreshToken, env.JWT_REFRESH_SECRET);
    } catch {
      throw new Error('Invalid or expired refresh token');
    }

    const stored = await redis.get(REFRESH_KEY(payload.userId));
    if (!stored || stored !== dto.refreshToken) {
      throw new Error('Refresh token has been revoked or does not exist');
    }

    const user = await User.findById(payload.userId);
    if (!user || !user.isActive) throw new Error('User not found or deactivated');

    await redis.del(REFRESH_KEY(payload.userId));
    const tokens = await this.generateAndStoreTokens(user);
    return { ...tokens, user: this.sanitizeUser(user) };
  }

  // ─────────────────────────────────────────────
  // LOGOUT
  // ─────────────────────────────────────────────
  async logout(userId: string, accessToken: string) {
    try {
      const decoded = jwt.decode(accessToken) as any;
      if (decoded?.exp) {
        const ttl = decoded.exp - Math.floor(Date.now() / 1000);
        if (ttl > 0) await redis.set(BLACKLIST_KEY(accessToken), '1', 'EX', ttl);
      }
    } catch { /* continue */ }
    await redis.del(REFRESH_KEY(userId));
    return { message: 'Logged out successfully' };
  }

  // ─────────────────────────────────────────────
  // FORGOT PASSWORD
  // ─────────────────────────────────────────────
  async forgotPassword(dto: ForgotPasswordDto) {
    const user = await User.findOne({ email: dto.email.toLowerCase() });
    if (!user) return { message: 'If that email exists, a reset link has been sent.' };

    const resetToken = crypto.randomBytes(32).toString('hex');
    await redis.set(RESET_KEY(resetToken), user._id.toString(), 'EX', 60 * 1);

    const resetUrl = `${env.CLIENT_URL}/reset-password?token=${resetToken}`;

    await enqueueEmail({
      to:      user.email,
      subject: 'Password Reset Request — HyveFaculty',
      html: `
        <div style="font-family:sans-serif;max-width:520px;margin:0 auto;padding:32px;background:#f9fafb;border-radius:12px">
          <h2 style="color:#1e1b4b">Reset your password</h2>
          <p style="color:#6b7280">Hi ${user.firstName},</p>
          <p style="color:#6b7280">You requested a password reset. Click the button below — valid for <strong>15 minutes</strong>.</p>
          <a href="${resetUrl}" style="display:inline-block;margin:24px 0;padding:12px 28px;background:#4f46e5;color:#fff;text-decoration:none;border-radius:8px;font-weight:600">
            Reset Password
          </a>
          <p style="color:#9ca3af;font-size:13px">If you did not request this, ignore this email.</p>
        </div>
      `,
    });

    return { message: 'If that email exists, a reset link has been sent.' };
  }

  // ─────────────────────────────────────────────
  // RESET PASSWORD
  // ─────────────────────────────────────────────
  async resetPassword(dto: ResetPasswordDto) {
    const userId = await redis.get(RESET_KEY(dto.token));
    if (!userId) throw new Error('Reset token is invalid or has expired');

    const user = await User.findById(userId);
    if (!user) throw new Error('User not found');

    user.passwordHash = await bcrypt.hash(dto.password, 12);
    await user.save();

    await redis.del(RESET_KEY(dto.token));
    await redis.del(REFRESH_KEY(userId));

    return { message: 'Password reset successfully. Please log in.' };
  }

  // ─────────────────────────────────────────────
  // CHANGE PASSWORD
  // ─────────────────────────────────────────────
  async changePassword(userId: string, dto: ChangePasswordDto) {
    const user = await User.findById(userId).select('+passwordHash');
    if (!user) throw new Error('User not found');

    const valid = await bcrypt.compare(dto.currentPassword, user.passwordHash);
    if (!valid) throw new Error('Current password is incorrect');

    user.passwordHash = await bcrypt.hash(dto.newPassword, 12);
    await user.save();

    await redis.del(REFRESH_KEY(userId));
    return { message: 'Password changed successfully. Please log in again.' };
  }

  // ─────────────────────────────────────────────
  // GET ME
  // ─────────────────────────────────────────────
  async getMe(userId: string) {
    const user = await User.findById(userId);
    if (!user) throw new Error('User not found');
    return this.sanitizeUser(user);
  }

  // ─────────────────────────────────────────────
  // PRIVATE HELPERS
  // ─────────────────────────────────────────────
  private async sendVerificationEmail(user: any, token: string) {
    const verifyUrl = `${env.CLIENT_URL}/verify-email?token=${token}`;
    await enqueueEmail({
      to:      user.email,
      subject: 'Verify your HyveFaculty account',
      html: `
        <div style="font-family:sans-serif;max-width:520px;margin:0 auto;padding:32px;background:#f9fafb;border-radius:12px">
          <h2 style="color:#1e1b4b">Welcome to HyveFaculty, ${user.firstName}!</h2>
          <p style="color:#6b7280">Thanks for signing up as <strong>${user.role === 'FACULTY' ? 'Faculty' : 'Student'}</strong>. Please verify your email to activate your account.</p>
          <a href="${verifyUrl}" style="display:inline-block;margin:24px 0;padding:12px 28px;background:#4f46e5;color:#fff;text-decoration:none;border-radius:8px;font-weight:600">
            Verify Email Address
          </a>
          <p style="color:#9ca3af;font-size:13px">This link expires in <strong>24 hours</strong>. If you didn't create this account, ignore this email.</p>
        </div>
      `,
    });
  }

  private async generateAndStoreTokens(user: any) {
    const payload = { userId: user._id.toString(), role: user.role, email: user.email };
    const accessToken  = jwt.sign(payload, env.JWT_ACCESS_SECRET,  { expiresIn: env.JWT_ACCESS_EXPIRES  as any });
    const refreshToken = jwt.sign(payload, env.JWT_REFRESH_SECRET, { expiresIn: env.JWT_REFRESH_EXPIRES as any });
    await redis.set(REFRESH_KEY(user._id.toString()), refreshToken, 'EX', 60 * 60 * 24 * 7);
    return { accessToken, refreshToken };
  }

  private sanitizeUser(user: any) {
    return {
      id:              user._id,
      email:           user.email,
      firstName:       user.firstName,
      lastName:        user.lastName,
      role:            user.role,
      avatarUrl:       user.avatarUrl      ?? null,
      isActive:        user.isActive,
      isEmailVerified: user.isEmailVerified ?? false,
      createdAt:       user.createdAt,
    };
  }
}