import { Types } from "mongoose";
import { Course } from "../../models/Course.model";
import { GetCoursesQueryDto } from "./courses.schema";

export class CourseRepository {
  // ─────────────────────────────────────────────
  // READ
  // ─────────────────────────────────────────────

  // In courses.repository.ts — add inside the READ section

  async findEnrolledCourseIds(studentId: string): Promise<string[]> {
    const courses = await Course.find(
      { enrolledStudents: studentId, isArchived: false },
      { _id: 1 }, // project only _id
    ).lean();
    return courses.map((c) => c._id.toString());
  }

  async findFacultyCourseIds(facultyId: string): Promise<string[]> {
    const courses = await Course.find(
      {
        $or: [{ facultyId }, { coFacultyIds: facultyId }],
        isArchived: false,
      },
      { _id: 1 },
    ).lean();
    return courses.map((c) => c._id.toString());
  }

  async findMany(query: GetCoursesQueryDto & { facultyId?: string }) {
    const filter: Record<string, any> = {};

    if (query.programmeId) filter.programmeId = query.programmeId;
    if (query.trackId) filter.trackId = query.trackId;
    if (query.facultyId) filter.facultyId = query.facultyId;
    if (query.semester) filter.semester = query.semester;
    if (query.tag) filter.tags = query.tag;

    if (query.status === "ARCHIVED") filter.isArchived = true;
    else if (query.status === "ACTIVE") filter.isArchived = false;

    if (query.search) {
      filter.$or = [
        { title: { $regex: query.search, $options: "i" } },
        { code: { $regex: query.search, $options: "i" } },
      ];
    }

    const skip = (query.page - 1) * query.limit;
    const total = await Course.countDocuments(filter);
    const courses = await Course.find(filter)
      .populate("facultyId", "firstName lastName email avatarUrl")
      .populate("coFacultyIds", "firstName lastName email avatarUrl")
      .populate("trackId", "name code")
      .populate("programmeId", "name code")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(query.limit)
      .lean();

    return {
      courses,
      total,
      page: query.page,
      limit: query.limit,
      totalPages: Math.ceil(total / query.limit),
    };
  }

  findById(id: string) {
    return Course.findById(id)
      .populate("facultyId", "firstName lastName email avatarUrl")
      .populate("coFacultyIds", "firstName lastName email avatarUrl")
      .populate("enrolledStudents", "firstName lastName email avatarUrl level")
      .populate("trackId", "name code")
      .populate("programmeId", "name code");
  }

  findByIdLean(id: string) {
    return Course.findById(id).lean();
  }

  findByCode(code: string) {
    return Course.findOne({ code }).lean();
  }

  findByStudentId(studentId: string) {
    return Course.find({ enrolledStudents: studentId, isArchived: false })
      .populate("facultyId", "firstName lastName email")
      .populate("trackId", "name code")
      .populate("programmeId", "name code")
      .lean();
  }

  // ─────────────────────────────────────────────
  // WRITE
  // ─────────────────────────────────────────────

  create(data: Partial<typeof Course.prototype>) {
    return Course.create(data);
  }

  update(id: string, data: Record<string, any>) {
    return Course.findByIdAndUpdate(
      id,
      { $set: data },
      { new: true, runValidators: true },
    );
  }

  archive(id: string) {
    return Course.findByIdAndUpdate(
      id,
      { $set: { isArchived: true } },
      { new: true },
    );
  }

  restore(id: string) {
    return Course.findByIdAndUpdate(
      id,
      { $set: { isArchived: false } },
      { new: true },
    );
  }

  delete(id: string) {
    return Course.findByIdAndDelete(id);
  }

  // ─────────────────────────────────────────────
  // ENROLLMENT
  // ─────────────────────────────────────────────

  enrollStudents(courseId: string, studentIds: string[]) {
    return Course.findByIdAndUpdate(
      courseId,
      {
        $addToSet: {
          enrolledStudents: {
            $each: studentIds.map((id) => new Types.ObjectId(id)),
          },
        },
      },
      { new: true },
    );
  }

  removeStudent(courseId: string, studentId: string) {
    return Course.findByIdAndUpdate(
      courseId,
      { $pull: { enrolledStudents: new Types.ObjectId(studentId) } },
      { new: true },
    );
  }

  // ─────────────────────────────────────────────
  // MODULES
  // ─────────────────────────────────────────────

  pushModule(courseId: string, module: Record<string, any>) {
    return Course.findByIdAndUpdate(
      courseId,
      { $push: { modules: module } },
      { new: true, runValidators: true },
    );
  }

  updateModule(courseId: string, moduleId: string, data: Record<string, any>) {
    const setFields: Record<string, any> = {};
    for (const [k, v] of Object.entries(data)) {
      setFields[`modules.$.${k}`] = v;
    }
    return Course.findOneAndUpdate(
      { _id: courseId, "modules._id": new Types.ObjectId(moduleId) },
      { $set: setFields },
      { new: true },
    );
  }

  pullModule(courseId: string, moduleId: string) {
    return Course.findByIdAndUpdate(
      courseId,
      { $pull: { modules: { _id: new Types.ObjectId(moduleId) } } },
      { new: true },
    );
  }

  async reorderModules(courseId: string, orderedIds: string[]) {
    const course = await Course.findById(courseId);
    if (!course) return null;
    orderedIds.forEach((id, idx) => {
      const mod = course.modules.find((m) => m._id.toString() === id);
      if (mod) mod.orderIndex = idx;
    });
    return course.save();
  }

  // ─────────────────────────────────────────────
  // TOPICS (inside a module)
  // ─────────────────────────────────────────────

  pushTopic(courseId: string, moduleId: string, topic: Record<string, any>) {
    return Course.findOneAndUpdate(
      { _id: courseId, "modules._id": new Types.ObjectId(moduleId) },
      { $push: { "modules.$.topics": topic } },
      { new: true, runValidators: true },
    );
  }

  updateTopic(
    courseId: string,
    moduleId: string,
    topicId: string,
    data: Record<string, any>,
  ) {
    const setFields: Record<string, any> = {};
    for (const [k, v] of Object.entries(data)) {
      setFields[`modules.$[mod].topics.$[top].${k}`] = v;
    }
    return Course.findByIdAndUpdate(
      courseId,
      { $set: setFields },
      {
        new: true,
        arrayFilters: [
          { "mod._id": new Types.ObjectId(moduleId) },
          { "top._id": new Types.ObjectId(topicId) },
        ],
      },
    );
  }

  pullTopic(courseId: string, moduleId: string, topicId: string) {
    return Course.findOneAndUpdate(
      { _id: courseId, "modules._id": new Types.ObjectId(moduleId) },
      { $pull: { "modules.$.topics": { _id: new Types.ObjectId(topicId) } } },
      { new: true },
    );
  }

  // ─────────────────────────────────────────────
  // SESSIONS
  // ─────────────────────────────────────────────

  pushSession(courseId: string, session: Record<string, any>) {
    return Course.findByIdAndUpdate(
      courseId,
      { $push: { sessions: session } },
      { new: true, runValidators: true },
    );
  }

  updateSession(
    courseId: string,
    sessionId: string,
    data: Record<string, any>,
  ) {
    const setFields: Record<string, any> = {};
    for (const [k, v] of Object.entries(data)) {
      setFields[`sessions.$.${k}`] = v;
    }
    return Course.findOneAndUpdate(
      { _id: courseId, "sessions._id": new Types.ObjectId(sessionId) },
      { $set: setFields },
      { new: true },
    );
  }

  pullSession(courseId: string, sessionId: string) {
    return Course.findByIdAndUpdate(
      courseId,
      { $pull: { sessions: { _id: new Types.ObjectId(sessionId) } } },
      { new: true },
    );
  }

  // ─────────────────────────────────────────────
  // ASSESSMENTS
  // ─────────────────────────────────────────────

  pushAssessment(courseId: string, assessment: Record<string, any>) {
    return Course.findByIdAndUpdate(
      courseId,
      { $push: { assessments: assessment } },
      { new: true, runValidators: true },
    );
  }

  updateAssessment(
    courseId: string,
    assessmentId: string,
    data: Record<string, any>,
  ) {
    const setFields: Record<string, any> = {};
    for (const [k, v] of Object.entries(data)) {
      setFields[`assessments.$.${k}`] = v;
    }
    return Course.findOneAndUpdate(
      { _id: courseId, "assessments._id": new Types.ObjectId(assessmentId) },
      { $set: setFields },
      { new: true },
    );
  }

  pullAssessment(courseId: string, assessmentId: string) {
    return Course.findByIdAndUpdate(
      courseId,
      { $pull: { assessments: { _id: new Types.ObjectId(assessmentId) } } },
      { new: true },
    );
  }
}
