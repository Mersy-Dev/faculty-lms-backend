import { Types } from "mongoose";
import { ClassSession, IClassSession } from "../../models/ClassSession.model";

export class ScheduleRepository {
  async findMany(opts: {
    page: number;
    limit: number;
    courseId?: string;
    courseIds?: string[];
    from?: string;
    to?: string;
    status?: string;
  }) {
    const filter: Record<string, any> = {};

        if (opts.courseId) {
      filter.courseId = new Types.ObjectId(opts.courseId);
    } else if (opts.courseIds && opts.courseIds.length > 0) {
      filter.courseId = {
        $in: opts.courseIds.map((id) => new Types.ObjectId(id)),
      };
    }

    if (opts.status) filter.status = opts.status;

    if (opts.from || opts.to) {
      filter.startTime = {};
      if (opts.from) filter.startTime.$gte = new Date(opts.from);
      if (opts.to) filter.startTime.$lte = new Date(opts.to);
    }

    const skip = (opts.page - 1) * opts.limit;
    const total = await ClassSession.countDocuments(filter);
    const sessions = await ClassSession.find(filter)
      .populate("courseId", "title code semester")
      .sort({ startTime: 1 })
      .skip(skip)
      .limit(opts.limit)
      .lean();

    return {
      sessions,
      total,
      page: opts.page,
      limit: opts.limit,
      totalPages: Math.ceil(total / opts.limit),
    };
  }

  // ─────────────────────────────────────────────
  // FIND ONE — full populate (students + faculty)
  // ─────────────────────────────────────────────
  findById(id: string) {
    return ClassSession.findById(id).populate({
      path: "courseId",
      select: "title code semester facultyId enrolledStudents",
      populate: [
        { path: "facultyId", select: "firstName lastName email" },
        { path: "enrolledStudents", select: "firstName lastName email" },
      ],
    });
  }

  findByIdLean(id: string) {
    return ClassSession.findById(id).lean();
  }

  // ─────────────────────────────────────────────
  // UPCOMING sessions — student dashboard widget
  // ─────────────────────────────────────────────
  findUpcomingForCourses(courseIds: string[], limit = 5) {
    return ClassSession.find({
      courseId: { $in: courseIds.map((id) => new Types.ObjectId(id)) },
      startTime: { $gte: new Date() },
      status: "SCHEDULED",
    })
      .populate("courseId", "title code")
      .sort({ startTime: 1 })
      .limit(limit)
      .lean();
  }

  // ─────────────────────────────────────────────
  // SESSIONS DUE FOR REMINDER — used by cron job
  // Returns sessions starting within `before` that
  // haven't had reminders sent yet
  // ─────────────────────────────────────────────
  findDueForReminder(before: Date) {
    return ClassSession.find({
      startTime: { $lte: before },
      reminderSent: false,
      status: "SCHEDULED",
    }).populate({
      path: "courseId",
      select: "title code enrolledStudents",
      populate: {
        path: "enrolledStudents",
        select: "firstName lastName email",
      },
    });
  }

  // ─────────────────────────────────────────────
  // CREATE
  // ─────────────────────────────────────────────
  create(data: Partial<IClassSession>) {
    return ClassSession.create(data);
  }

  // ─────────────────────────────────────────────
  // UPDATE
  // ─────────────────────────────────────────────
  update(id: string, data: Partial<IClassSession>) {
    return ClassSession.findByIdAndUpdate(
      id,
      { $set: data },
      { new: true, runValidators: true },
    ).populate("courseId", "title code semester");
  }

  // ─────────────────────────────────────────────
  // CANCEL
  // ─────────────────────────────────────────────
  cancel(id: string) {
    return ClassSession.findByIdAndUpdate(
      id,
      { status: "CANCELLED" },
      { new: true },
    );
  }

  // ─────────────────────────────────────────────
  // MARK REMINDER SENT — called by cron + manual notify
  // ─────────────────────────────────────────────
  markReminderSent(id: string) {
    return ClassSession.findByIdAndUpdate(id, { reminderSent: true });
  }

  // ─────────────────────────────────────────────
  // DELETE
  // ─────────────────────────────────────────────
  delete(id: string) {
    return ClassSession.findByIdAndDelete(id);
  }

  // ─────────────────────────────────────────────
  // HELPERS
  // ─────────────────────────────────────────────
  countByCourse(courseId: string) {
    return ClassSession.countDocuments({ courseId, status: "SCHEDULED" });
  }

  exists(id: string) {
    return ClassSession.exists({ _id: id });
  }
}
