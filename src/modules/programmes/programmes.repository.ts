import { Types } from 'mongoose';
import { Programme, IProgramme } from '../../models/Programme.model';
import { Course } from '../../models/Course.model';
import { User } from '../../models/User.model';

export class ProgrammeRepository {

  // ─────────────────────────────────────────────
  // FIND MANY
  // ─────────────────────────────────────────────
  async findMany(opts: {
    page:    number;
    limit:   number;
    active?: boolean;
    search?: string;
  }) {
    const filter: Record<string, any> = {};

    if (opts.active !== undefined) filter.isActive = opts.active;
    if (opts.search) {
      const regex = new RegExp(opts.search, 'i');
      filter.$or = [{ name: regex }, { code: regex }];
    }

    const skip  = (opts.page - 1) * opts.limit;
    const total = await Programme.countDocuments(filter);
    const programmes = await Programme.find(filter)
      .sort({ name: 1 })
      .skip(skip)
      .limit(opts.limit)
      .lean();

    return { programmes, total, page: opts.page, limit: opts.limit, totalPages: Math.ceil(total / opts.limit) };
  }

  // ─────────────────────────────────────────────
  // FIND ONE
  // ─────────────────────────────────────────────
  findById(id: string) {
    return Programme.findById(id).lean();
  }

  findByCode(code: string) {
    return Programme.findOne({ code: code.toUpperCase() }).lean();
  }

  // ─────────────────────────────────────────────
  // GET LEVELS SUMMARY — courses per level with counts
  // ─────────────────────────────────────────────
  async getLevelsSummary(programmeId: string) {
    return Course.aggregate([
      { $match: { programmeId: new Types.ObjectId(programmeId), isArchived: false } },
      {
        $group: {
          _id:            '$level',
          courseCount:    { $sum: 1 },
          studentCount:   { $sum: { $size: '$enrolledStudents' } },
          courses: {
            $push: { _id: '$_id', code: '$code', title: '$title', semester: '$semester' },
          },
        },
      },
      { $sort: { _id: 1 } },
      { $project: { level: '$_id', courseCount: 1, studentCount: 1, courses: 1, _id: 0 } },
    ]);
  }

  // ─────────────────────────────────────────────
  // GET STUDENTS IN PROGRAMME (optionally by level)
  // ─────────────────────────────────────────────
  getStudents(programmeId: string, level?: number) {
    const filter: Record<string, any> = {
      programmeId: new Types.ObjectId(programmeId),
      role:        'STUDENT',
      isActive:    true,
    };
    if (level) filter.level = level;

    return User.find(filter)
      .select('firstName lastName email level avatarUrl')
      .sort({ level: 1, lastName: 1 })
      .lean();
  }

  // ─────────────────────────────────────────────
  // GET FACULTY IN PROGRAMME
  // ─────────────────────────────────────────────
  getFaculty(programmeId: string) {
    return User.find({
      programmeId: new Types.ObjectId(programmeId),
      role:        'FACULTY',
      isActive:    true,
    })
      .select('firstName lastName email avatarUrl')
      .sort({ lastName: 1 })
      .lean();
  }

  // ─────────────────────────────────────────────
  // CREATE / UPDATE / DELETE
  // ─────────────────────────────────────────────
  create(data: Partial<IProgramme>) {
    return Programme.create(data);
  }

  update(id: string, data: Partial<IProgramme>) {
    return Programme.findByIdAndUpdate(id, { $set: data }, { new: true, runValidators: true }).lean();
  }

  setActive(id: string, isActive: boolean) {
    return Programme.findByIdAndUpdate(id, { isActive }, { new: true }).lean();
  }

  delete(id: string) {
    return Programme.findByIdAndDelete(id);
  }

  exists(id: string) {
    return Programme.exists({ _id: id });
  }
}