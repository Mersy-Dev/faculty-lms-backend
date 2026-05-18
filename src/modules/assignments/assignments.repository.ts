import { Types } from 'mongoose';
import { Assignment, IAssignment } from '../../models/Assignment.model';

export class AssignmentRepository {

  // ─────────────────────────────────────────────
  // FIND MANY — paginated, optionally filtered
  // ─────────────────────────────────────────────
  async findMany(opts: {
    page:      number;
    limit:     number;
    courseId?: string;
    upcoming?: boolean;
    // ── NEW ──────────────────────────────────
    scope?:    'TOPIC' | 'COURSE';
    topicId?:  string;
    moduleId?: string;
  }) {
    const filter: Record<string, any> = {};

    if (opts.courseId) filter.courseId = new Types.ObjectId(opts.courseId);
    if (opts.upcoming) filter.dueDate  = { $gte: new Date() };

    // ── NEW filters ───────────────────────────
    if (opts.scope)    filter.scope    = opts.scope;
    if (opts.topicId)  filter.topicId  = new Types.ObjectId(opts.topicId);
    if (opts.moduleId) filter.moduleId = new Types.ObjectId(opts.moduleId);
    // ─────────────────────────────────────────

    const skip  = (opts.page - 1) * opts.limit;
    const total = await Assignment.countDocuments(filter);
    const assignments = await Assignment.find(filter)
      .populate('courseId',  'title code')
      .populate('createdBy', 'firstName lastName email')
      .sort({ dueDate: 1 })
      .skip(skip)
      .limit(opts.limit)
      .lean();

    return {
      assignments,
      total,
      page:       opts.page,
      limit:      opts.limit,
      totalPages: Math.ceil(total / opts.limit),
    };
  }

  // ─────────────────────────────────────────────
  // FIND MANY BY COURSE IDs — student dashboard
  // ─────────────────────────────────────────────
  findByCourseIds(courseIds: string[]) {
    return Assignment.find({
      courseId: { $in: courseIds.map((id) => new Types.ObjectId(id)) },
      dueDate:  { $gte: new Date() },
    })
      .populate('courseId', 'title code')
      .sort({ dueDate: 1 })
      .lean();
  }

  // ─────────────────────────────────────────────
  // FIND ONE
  // ─────────────────────────────────────────────
  findById(id: string) {
    return Assignment.findById(id)
      .populate('courseId',   'title code semester')
      .populate('createdBy',  'firstName lastName email')
      .populate('assignedTo', 'firstName lastName email')
      .lean();
  }

  findByIdRaw(id: string) {
    return Assignment.findById(id);
  }

  // ─────────────────────────────────────────────
  // CREATE
  // ─────────────────────────────────────────────
  create(data: Partial<IAssignment>) {
    return Assignment.create(data);
  }

  // ─────────────────────────────────────────────
  // UPDATE
  // ─────────────────────────────────────────────
  update(id: string, data: Partial<IAssignment>) {
    return Assignment.findByIdAndUpdate(
      id,
      { $set: data },
      { new: true, runValidators: true },
    )
      .populate('courseId',  'title code')
      .populate('createdBy', 'firstName lastName email')
      .lean();
  }

  // ─────────────────────────────────────────────
  // DELETE
  // ─────────────────────────────────────────────
  delete(id: string) {
    return Assignment.findByIdAndDelete(id);
  }

  exists(id: string) {
    return Assignment.exists({ _id: id });
  }
}