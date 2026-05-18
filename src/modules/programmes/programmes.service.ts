import { ProgrammeRepository } from './programmes.repository';
import { User } from '../../models/User.model';
import { Course } from '../../models/Course.model';
import { Track } from '../../models/Track.model';
import {
  CreateProgrammeDto,
  UpdateProgrammeDto,
  GetProgrammesQueryDto,
  AssignProgrammeDto,
} from './programmes.schema';
import { Types } from 'mongoose';
import { NotificationService } from '../notifications/notifications.service';

const notifService = new NotificationService();

const programmeRepo = new ProgrammeRepository();

export class ProgrammeService {

  // ─────────────────────────────────────────────
  // LIST
  // ─────────────────────────────────────────────
  async getProgrammes(query: GetProgrammesQueryDto) {
    const active = query.active !== undefined ? query.active === 'true' : undefined;
    return programmeRepo.findMany({ page: query.page, limit: query.limit, active, search: query.search });
  }

  // ─────────────────────────────────────────────
  // GET ONE — includes tracks and course count
  // ─────────────────────────────────────────────
  async getProgrammeById(id: string) {
    const programme = await programmeRepo.findById(id);
    if (!programme) throw new Error('Programme not found');

    const [tracks, courseCount, studentCount] = await Promise.all([
      Track.find({ programmeId: id, isActive: true }).sort({ orderIndex: 1 }).lean(),
      Course.countDocuments({ programmeId: id, isArchived: false }),
      User.countDocuments({ programmeId: id, role: 'STUDENT', isActive: true }),
    ]);

    return { ...programme, tracks, courseCount, studentCount };
  }

  // ─────────────────────────────────────────────
  // STUDENTS (optionally by level or track)
  // ─────────────────────────────────────────────
  async getProgrammeStudents(id: string, level?: number, trackId?: string) {
    const programme = await programmeRepo.findById(id);
    if (!programme) throw new Error('Programme not found');

    const filter: Record<string, any> = { programmeId: id, role: 'STUDENT', isActive: true };
    if (level)   filter.level   = level;
    if (trackId) filter.trackId = trackId;

    return User.find(filter)
      .select('firstName lastName email avatarUrl level trackId')
      .populate('trackId', 'name code')
      .lean();
  }

  // ─────────────────────────────────────────────
  // FACULTY
  // ─────────────────────────────────────────────
  async getProgrammeFaculty(id: string) {
    const programme = await programmeRepo.findById(id);
    if (!programme) throw new Error('Programme not found');
    return User.find({ programmeId: id, role: 'FACULTY', isActive: true })
      .select('firstName lastName email avatarUrl trackId')
      .populate('trackId', 'name code')
      .lean();
  }

  // ─────────────────────────────────────────────
  // CREATE — admin only
  // ─────────────────────────────────────────────
  async createProgramme(dto: CreateProgrammeDto) {
  const existing = await programmeRepo.findByCode(dto.code);
  if (existing) throw new Error(`Programme with code "${dto.code}" already exists`);

  const programme = await programmeRepo.create(dto as any);

  // Fire-and-forget: notify all admins and all faculty
  this.notifyOnProgrammeCreated(
    programme._id.toString(),
    (programme as any).name,
  ).catch(() => {});

  return programme;
}

  // ─────────────────────────────────────────────
  // UPDATE — admin only
  // ─────────────────────────────────────────────
  async updateProgramme(id: string, dto: UpdateProgrammeDto) {
    const programme = await programmeRepo.findById(id);
    if (!programme) throw new Error('Programme not found');
    if (dto.code && dto.code !== programme.code) {
      const conflict = await programmeRepo.findByCode(dto.code);
      if (conflict) throw new Error(`Programme code "${dto.code}" is already taken`);
    }
    return programmeRepo.update(id, dto as any);
  }

  // ─────────────────────────────────────────────
  // DEACTIVATE / ACTIVATE
  // ─────────────────────────────────────────────
  async deactivateProgramme(id: string) {
    const programme = await programmeRepo.findById(id);
    if (!programme) throw new Error('Programme not found');
    return programmeRepo.setActive(id, false);
  }

  async activateProgramme(id: string) {
    const programme = await programmeRepo.findById(id);
    if (!programme) throw new Error('Programme not found');
    return programmeRepo.setActive(id, true);
  }

  // ─────────────────────────────────────────────
  // DELETE — guard courses, users, and tracks
  // ─────────────────────────────────────────────
  async deleteProgramme(id: string) {
    const programme = await programmeRepo.findById(id);
    if (!programme) throw new Error('Programme not found');

    const [courseCount, userCount, trackCount] = await Promise.all([
      Course.countDocuments({ programmeId: id }),
      User.countDocuments({ programmeId: id }),
      Track.countDocuments({ programmeId: id }),
    ]);

    if (courseCount > 0 || userCount > 0 || trackCount > 0) {
      throw new Error(
        `Cannot delete: programme has ${trackCount} track(s), ` +
        `${courseCount} course(s), and ${userCount} member(s). Deactivate it instead.`,
      );
    }

    await programmeRepo.delete(id);
    return { message: 'Programme deleted successfully' };
  }

  // ─────────────────────────────────────────────
  // ASSIGN USER TO PROGRAMME
  // Optionally assigns to a specific track too.
  // Students are auto-enrolled into active courses on their track.
  // ─────────────────────────────────────────────
  async assignUserToProgramme(userId: string, dto: AssignProgrammeDto) {
    const [user, programme] = await Promise.all([
      User.findById(userId),
      programmeRepo.findById(dto.programmeId),
    ]);

    if (!user)      throw new Error('User not found');
    if (!programme) throw new Error('Programme not found');

    if (user.role === 'STUDENT' && !dto.level) {
      throw new Error('Level is required when assigning a student to a programme');
    }

    // Validate track belongs to this programme
    if (dto.trackId) {
      const track = await Track.findOne({ _id: dto.trackId, programmeId: dto.programmeId });
      if (!track) throw new Error('Track does not belong to this programme');
    }

    user.programmeId = new Types.ObjectId(dto.programmeId) as any;
    if (dto.trackId) user.trackId = new Types.ObjectId(dto.trackId) as any;
    if (user.role === 'STUDENT' && dto.level) user.level = dto.level;
    await user.save();

    // Auto-enrol student into active courses on their track
    if (user.role === 'STUDENT') {
      const courseFilter: Record<string, any> = {
        programmeId:      new Types.ObjectId(dto.programmeId),
        isArchived:       false,
        enrolledStudents: { $ne: user._id },
      };
      if (dto.trackId) courseFilter.trackId = new Types.ObjectId(dto.trackId);

      await Course.updateMany(courseFilter, { $addToSet: { enrolledStudents: user._id } });
    }

    return {
      message: 'User assigned to programme successfully',
      user: {
        id:          user._id,
        role:        user.role,
        programmeId: dto.programmeId,
        trackId:     dto.trackId,
        level:       user.level,
      },
    };
  }

  // ─────────────────────────────────────────────
  // PROMOTE STUDENT — move to next level
  // ─────────────────────────────────────────────
  async promoteStudent(userId: string) {
    const user = await User.findById(userId);
    if (!user)                   throw new Error('User not found');
    if (user.role !== 'STUDENT') throw new Error('Only students can be promoted');
    if (!user.programmeId)       throw new Error('Student is not assigned to a programme');
    if (!user.level)             throw new Error('Student does not have a level assigned');

    const programme = await programmeRepo.findById(user.programmeId.toString());
    if (!programme) throw new Error('Programme not found');

    if (user.level >= programme.totalLevels) {
      throw new Error(`Student is already at the final level (Level ${programme.totalLevels})`);
    }

    const oldLevel = user.level;
    const newLevel = user.level + 1;
    user.level     = newLevel;
    await user.save();

    // Remove from old-level courses, enrol in new-level courses (within same track)
    const trackFilter = user.trackId ? { trackId: user.trackId } : {};

    await Course.updateMany(
      { programmeId: user.programmeId, ...trackFilter },
      { $pull: { enrolledStudents: user._id } },
    );

    await Course.updateMany(
      {
        programmeId:      user.programmeId,
        ...trackFilter,
        isArchived:       false,
        enrolledStudents: { $ne: user._id },
      },
      { $addToSet: { enrolledStudents: user._id } },
    );

    return {
      message:   `Student promoted from Level ${oldLevel} to Level ${newLevel}`,
      prevLevel: oldLevel,
      newLevel,
    };
  }

  private async notifyOnProgrammeCreated(programmeId: string, name: string) {
  const recipients = await User.find({
    role:     { $in: ['ADMIN', 'FACULTY'] },
    isActive: true,
  }).select('_id').lean();

  if (recipients.length === 0) return;

  await notifService.createBulk(
    recipients.map((r) => ({
      userId:      r._id,
      type:        'CLASS' as const,
      title:       'New Programme Created',
      message:     `The programme "${name}" has been created and is now active.`,
      referenceId: programmeId as any,
    })),
  );
}


}

