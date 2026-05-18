import bcrypt from 'bcryptjs';
import { UserRepository } from './users.repository';
import {
  UpdateProfileDto,
  UpdateUserByAdminDto,
  GetUsersQueryDto,
  ChangePasswordDto,
  UpdateNotificationsDto,
} from './users.schema';
import { Course } from '../../models/Course.model';
import { User }   from '../../models/User.model';
import { Types }  from 'mongoose';

const userRepo = new UserRepository();

export class UserService {

  // ─────────────────────────────────────────────
  // GET PROFILE — own profile (populates programme + track)
  // ─────────────────────────────────────────────
  async getProfile(userId: string) {
    const user = await User.findById(userId)
      .populate('programmeId', 'name code')
      .populate('trackId',     'name code')
      .lean();

    if (!user) throw new Error('User not found');
    return this.sanitizeWithRelations(user);
  }

  // ─────────────────────────────────────────────
  // GET ANY USER BY ID (populates programme + track)
  // ─────────────────────────────────────────────
  async getUserById(targetId: string) {
    const user = await User.findById(targetId)
      .populate('programmeId', 'name code')
      .populate('trackId',     'name code')
      .lean();

    if (!user) throw new Error('User not found');
    return this.sanitizeWithRelations(user);
  }

  // ─────────────────────────────────────────────
  // UPDATE OWN PROFILE
  // ─────────────────────────────────────────────
  async updateProfile(userId: string, dto: UpdateProfileDto) {
    const updated = await userRepo.updateById(userId, dto as any);
    if (!updated) throw new Error('User not found');
    return this.sanitize(updated);
  }

  // ─────────────────────────────────────────────
  // UPLOAD AVATAR
  // ─────────────────────────────────────────────
  async uploadAvatar(userId: string, file: Express.Multer.File) {
    const avatarUrl = `/uploads/${file.filename}`;
    const updated   = await userRepo.updateById(userId, { avatarUrl } as any);
    if (!updated) throw new Error('User not found');
    return this.sanitize(updated);
  }

  // ─────────────────────────────────────────────
  // LIST ALL USERS — admin (paginated)
  // ─────────────────────────────────────────────
  async getUsers(query: GetUsersQueryDto) {
    const active = query.active !== undefined ? query.active === 'true' : undefined;
    const result = await userRepo.findMany({
      page:   query.page,
      limit:  query.limit,
      role:   query.role,
      search: query.search,
      active,
    });
    return { ...result, users: result.users.map(this.sanitize) };
  }

  // ─────────────────────────────────────────────
  // LIST STUDENTS — faculty + admin
  // ─────────────────────────────────────────────
  async getStudents(
    query: GetUsersQueryDto,
    requesterId?: string,
    requesterRole?: string,
  ) {
    if (requesterRole === 'FACULTY' && requesterId) {
      const faculty = await User.findById(requesterId).select('programmeId').lean();
      if (faculty?.programmeId) {
        const result = await userRepo.findStudents({
          page:        query.page,
          limit:       query.limit,
          search:      query.search,
          programmeId: faculty.programmeId.toString(),
        });
        return { ...result, users: result.users.map(this.sanitize) };
      }
    }

    const result = await userRepo.findStudents({
      page:   query.page,
      limit:  query.limit,
      search: query.search,
    });
    return { ...result, users: result.users.map(this.sanitize) };
  }

  // ─────────────────────────────────────────────
  // GET STUDENTS BY FACULTY
  // ─────────────────────────────────────────────
  async getStudentsByFaculty(facultyId: string) {
    const faculty = await User.findById(facultyId)
      .select('programmeId trackId')
      .lean();

    console.log('📌 faculty from DB:', faculty);

    if (!faculty?.programmeId) {
      // Unassigned faculty — fall back to courses they own
      const courses = await Course.find({
        facultyId: new Types.ObjectId(facultyId),
      })
        .select('enrolledStudents')
        .lean();

      const studentIdSet = new Set<string>();
      for (const course of courses) {
        for (const id of course.enrolledStudents ?? []) {
          studentIdSet.add(id.toString());
        }
      }
      if (studentIdSet.size === 0) return { users: [], total: 0 };

      const students = await User.find({
        _id:      { $in: Array.from(studentIdSet).map((id) => new Types.ObjectId(id)) },
        role:     'STUDENT',
        isActive: true,
      }).lean();

      return {
        users:  students.map(({ passwordHash, __v, ...s }: any) => s),
        total:  students.length,
      };
    }

    // Faculty has a programme — return all students in it
    const students = await User.find({
      role:        'STUDENT',
      isActive:    true,
      programmeId: new Types.ObjectId(faculty.programmeId.toString()),
    }).lean();

    return {
      users:  students.map(({ passwordHash, __v, ...s }: any) => s),
      total:  students.length,
    };
  }

  // ─────────────────────────────────────────────
  // LIST FACULTY — admin
  // ─────────────────────────────────────────────
  async getFaculty(query: GetUsersQueryDto) {
    const result = await userRepo.findFaculty({
      page:   query.page,
      limit:  query.limit,
      search: query.search,
    });
    return { ...result, users: result.users.map(this.sanitize) };
  }

  // ─────────────────────────────────────────────
  // UPDATE USER — admin full update
  // ─────────────────────────────────────────────
  async updateUserByAdmin(targetId: string, dto: UpdateUserByAdminDto) {
    const updated = await userRepo.updateById(targetId, dto as any);
    if (!updated) throw new Error('User not found');
    return this.sanitize(updated);
  }

  // ─────────────────────────────────────────────
  // DEACTIVATE / REACTIVATE
  // ─────────────────────────────────────────────
  async deactivateUser(targetId: string) {
    const updated = await userRepo.setActiveStatus(targetId, false);
    if (!updated) throw new Error('User not found');
    return { message: 'User deactivated successfully', user: this.sanitize(updated) };
  }

  async reactivateUser(targetId: string) {
    const updated = await userRepo.setActiveStatus(targetId, true);
    if (!updated) throw new Error('User not found');
    return { message: 'User reactivated successfully', user: this.sanitize(updated) };
  }

  // ─────────────────────────────────────────────
  // HARD DELETE — admin only
  // ─────────────────────────────────────────────
  async deleteUser(targetId: string, requesterId: string) {
    if (targetId === requesterId) {
      throw new Error('You cannot delete your own account');
    }
    const user = await userRepo.findById(targetId);
    if (!user) throw new Error('User not found');
    await userRepo.deleteById(targetId);
    return { message: 'User permanently deleted' };
  }

  // ─────────────────────────────────────────────
  // STATS — dashboard counts
  // ─────────────────────────────────────────────
  async getStats() {
    const [students, faculty, admins] = await Promise.all([
      userRepo.countByRole('STUDENT'),
      userRepo.countByRole('FACULTY'),
      userRepo.countByRole('ADMIN'),
    ]);
    return { students, faculty, admins, total: students + faculty + admins };
  }

  // ─────────────────────────────────────────────
  // CHANGE PASSWORD
  // ─────────────────────────────────────────────
  async changePassword(
    userId: string,
    dto: ChangePasswordDto,
    meta: { ip?: string; userAgent?: string },
  ) {
    const user = await User.findById(userId).select('+passwordHash +loginHistory');
    if (!user) throw new Error('User not found');

    const valid = await bcrypt.compare(dto.currentPassword, user.passwordHash);
    if (!valid) throw new Error('Current password is incorrect');

    const same = await bcrypt.compare(dto.newPassword, user.passwordHash);
    if (same) throw new Error('New password must differ from your current password');

    user.passwordHash = await bcrypt.hash(dto.newPassword, 12);

    user.loginHistory.unshift({
      ip:        meta.ip,
      userAgent: meta.userAgent,
      status:    'success',
      timestamp: new Date(),
    } as any);
    if (user.loginHistory.length > 20) user.loginHistory.splice(20);

    await user.save();
    return { message: 'Password updated successfully' };
  }

  // ─────────────────────────────────────────────
  // UPDATE NOTIFICATION PREFERENCES
  // ─────────────────────────────────────────────
  async updateNotifications(userId: string, dto: UpdateNotificationsDto) {
    const updated = await User.findByIdAndUpdate(
      userId,
      {
        $set: {
          'notificationPreferences.emailUpdates':   dto.emailUpdates,
          'notificationPreferences.emailSecurity':  dto.emailSecurity,
          'notificationPreferences.emailActivity':  dto.emailActivity,
          'notificationPreferences.emailMarketing': dto.emailMarketing,
        },
      },
      { new: true, select: 'notificationPreferences' },
    );
    if (!updated) throw new Error('User not found');
    return updated.notificationPreferences;
  }

  // ─────────────────────────────────────────────
  // GET SECURITY INFO
  // ─────────────────────────────────────────────
  async getSecurityInfo(userId: string) {
    const user = await User.findById(userId)
      .select('twoFactorEnabled sessions loginHistory')
      .lean();
    if (!user) throw new Error('User not found');

    return {
      twoFactorEnabled:   user.twoFactorEnabled,
      activeSessionCount: user.sessions.length,
      sessions:           user.sessions,
      loginHistory:       (user.loginHistory ?? []).slice(0, 10),
    };
  }

  // ─────────────────────────────────────────────
  // REVOKE SESSION
  // ─────────────────────────────────────────────
  async revokeSession(userId: string, sessionId: string) {
    await User.findByIdAndUpdate(userId, {
      $pull: { sessions: { _id: new Types.ObjectId(sessionId) } },
    });
    return { message: 'Session revoked' };
  }

  // ─────────────────────────────────────────────
  // DELETE OWN ACCOUNT
  // ─────────────────────────────────────────────
  async deleteOwnAccount(userId: string, confirm: string) {
    if (confirm !== 'DELETE') {
      throw new Error('Send { confirm: "DELETE" } to confirm account deletion');
    }
    const user = await User.findById(userId);
    if (!user) throw new Error('User not found');
    await User.findByIdAndDelete(userId);
    return { message: 'Account deleted successfully' };
  }

  // ─────────────────────────────────────────────
  // HELPERS
  // ─────────────────────────────────────────────

  // Used for list endpoints — no population needed, just strip sensitive fields
  private sanitize(user: any) {
    const { passwordHash, __v, loginHistory, ...safe } = user.toObject
      ? user.toObject()
      : user;
    return safe;
  }

  // Used for getProfile + getUserById — reshapes populated programme/track
  // into clean { _id, name, code } objects on `programme` and `track` keys
  private sanitizeWithRelations(user: any) {
    const {
      passwordHash, __v, loginHistory,
      programmeId, trackId,
      ...safe
    } = user;

    return {
      ...safe,
      programme: programmeId && typeof programmeId === 'object' && 'name' in programmeId
        ? {
            _id:  programmeId._id?.toString(),
            name: programmeId.name,
            code: programmeId.code,
          }
        : undefined,
      track: trackId && typeof trackId === 'object' && 'name' in trackId
        ? {
            _id:  trackId._id?.toString(),
            name: trackId.name,
            code: trackId.code,
          }
        : undefined,
    };
  }
}