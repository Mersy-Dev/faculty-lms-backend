import { CourseRepository } from "./courses.repository";
import { UserRepository } from "../users/users.repository";
import {
  CreateCourseDto,
  UpdateCourseDto,
  EnrollStudentsDto,
  ModuleDto,
  UpdateModuleDto,
  TopicDto,
  UpdateTopicDto,
  CreateSessionDto,
  UpdateSessionDto,
  CreateAssessmentDto,
  UpdateAssessmentDto,
  GetCoursesQueryDto,
} from "./courses.schema";

import { NotificationService } from "../notifications/notifications.service";
import { User } from "../../models/User.model";
import { Types } from "mongoose";

const notifService = new NotificationService();

const courseRepo = new CourseRepository();
const userRepo = new UserRepository();

export class CourseService {
  // ─────────────────────────────────────────────
  // COURSES — CRUD
  // ─────────────────────────────────────────────

  async getCourses(
    query: GetCoursesQueryDto,
    requesterId: string,
    requesterRole: string,
  ) {
    if (requesterRole === "STUDENT") {
      const courses = await courseRepo.findByStudentId(requesterId);
      return {
        courses,
        total: courses.length,
        page: 1,
        limit: courses.length,
        totalPages: 1,
      };
    }

    if (requesterRole === "FACULTY") {
      // Explicit filter passed — show all courses in that context, no ownership scope
      if (query.trackId || query.programmeId) {
        return courseRepo.findMany({ ...query });
      }

      // No filter — scope to faculty's own programme if they have one,
      // otherwise fall back to only courses they own
      const facultyUser = await User.findById(requesterId)
        .select("programmeId trackId")
        .lean();

      if (facultyUser?.programmeId) {
        return courseRepo.findMany({
          ...query,
          programmeId: facultyUser.programmeId.toString(),
        });
      }

      // Unassigned faculty — only show courses they personally own
      return courseRepo.findMany({ ...query, facultyId: requesterId });
    }

    return courseRepo.findMany({ ...query });
  }

  async getCourseById(
    courseId: string,
    requesterId: string,
    requesterRole: string,
  ) {
    const course = await courseRepo.findById(courseId);
    if (!course) throw new Error("Course not found");

    if (requesterRole === "STUDENT") {
      const enrolled = (course.enrolledStudents as any[]).some(
        (s: any) =>
          s._id?.toString() === requesterId || s.toString() === requesterId,
      );
      if (!enrolled) throw new Error("You are not enrolled in this course");
    }

    await this.assertReadAccess(course, requesterId, requesterRole);

    return course;
  }

  async createCourse(dto: CreateCourseDto, facultyId: string) {
    const existing = await courseRepo.findByCode(dto.code);
    if (existing)
      throw new Error(`Course code "${dto.code}" is already in use`);

    const course = await courseRepo.create({ ...dto, facultyId } as any);

    // Fire-and-forget: notify faculty creator + all admins
    this.notifyOnCourseCreated(
      course._id.toString(),
      (course as any).title,
      facultyId,
    ).catch(() => {});

    return course;
  }

  async updateCourse(
    courseId: string,
    dto: UpdateCourseDto,
    requesterId: string,
    requesterRole: string,
  ) {
    await this.assertOwnerOrAdmin(courseId, requesterId, requesterRole);
    const updated = await courseRepo.update(courseId, dto as any);
    if (!updated) throw new Error("Course not found");
    return updated;
  }

  async archiveCourse(
    courseId: string,
    requesterId: string,
    requesterRole: string,
  ) {
    await this.assertOwnerOrAdmin(courseId, requesterId, requesterRole);
    const updated = await courseRepo.archive(courseId);
    if (!updated) throw new Error("Course not found");
    return { message: "Course archived successfully", course: updated };
  }

  async restoreCourse(
    courseId: string,
    requesterId: string,
    requesterRole: string,
  ) {
    await this.assertOwnerOrAdmin(courseId, requesterId, requesterRole);
    const updated = await courseRepo.restore(courseId);
    if (!updated) throw new Error("Course not found");
    return { message: "Course restored successfully", course: updated };
  }

  async deleteCourse(courseId: string) {
    const course = await courseRepo.findByIdLean(courseId);
    if (!course) throw new Error("Course not found");
    await courseRepo.delete(courseId);
    return { message: "Course permanently deleted" };
  }

  // ─────────────────────────────────────────────
  // ENROLLMENT
  // ─────────────────────────────────────────────

  async enrollStudents(
    courseId: string,
    dto: EnrollStudentsDto,
    requesterId: string,
    requesterRole: string,
  ) {
    await this.assertOwnerOrAdmin(courseId, requesterId, requesterRole);

    const course = await courseRepo.findByIdLean(courseId);
    if (!course) throw new Error("Course not found");

    if (course.maxEnrollment) {
      const current = (course.enrolledStudents ?? []).length;
      if (current + dto.studentIds.length > course.maxEnrollment) {
        throw new Error(
          `Enrollment cap of ${course.maxEnrollment} would be exceeded ` +
            `(currently ${current} enrolled)`,
        );
      }
    }

    const users = await userRepo.findManyByIds(dto.studentIds);
    const validUsers = (users as any[]).filter(
      (u) => u.role === "STUDENT" && u.isActive,
    );
    const validIds = validUsers.map((u) => u._id.toString());

    if (validIds.length === 0) {
      throw new Error("None of the provided IDs belong to active students");
    }

    await courseRepo.enrollStudents(courseId, validIds);

    // ── Stamp programmeId (and trackId) on the student if not already set ──
    if (course.programmeId) {
      await User.updateMany(
        {
          _id: { $in: validIds.map((id) => new Types.ObjectId(id)) },
          role: "STUDENT",
          programmeId: { $exists: false }, // only update unassigned students
        },
        {
          $set: {
            programmeId: course.programmeId,
            ...(course.trackId ? { trackId: course.trackId } : {}),
          },
        },
      );
    }

    return {
      message: `${validIds.length} student(s) enrolled`,
      skippedInvalid: dto.studentIds.length - validIds.length,
      enrolledCount: validIds.length,
    };
  }

  async removeStudent(
    courseId: string,
    studentId: string,
    requesterId: string,
    requesterRole: string,
  ) {
    await this.assertOwnerOrAdmin(courseId, requesterId, requesterRole);
    const updated = await courseRepo.removeStudent(courseId, studentId);
    if (!updated) throw new Error("Course not found");
    return { message: "Student removed from course" };
  }

  async getEnrolledStudents(
    courseId: string,
    requesterId: string,
    requesterRole: string,
  ) {
    const course = await courseRepo.findById(courseId);
    if (!course) throw new Error("Course not found");
    if (
      requesterRole === "FACULTY" &&
      course.facultyId.toString() !== requesterId
    ) {
      throw new Error("Access denied");
    }
    return course.enrolledStudents;
  }

  // ─────────────────────────────────────────────
  // MODULES
  // ─────────────────────────────────────────────

  async getModules(
    courseId: string,
    requesterId: string,
    requesterRole: string,
  ) {
    const course = await courseRepo.findById(courseId);
    if (!course) throw new Error("Course not found");
    await this.assertReadAccess(course, requesterId, requesterRole);
    return course.modules.sort((a, b) => a.orderIndex - b.orderIndex);
  }

  async addModule(
    courseId: string,
    dto: ModuleDto,
    requesterId: string,
    requesterRole: string,
  ) {
    await this.assertOwnerOrAdmin(courseId, requesterId, requesterRole);
    const updated = await courseRepo.pushModule(courseId, dto);
    if (!updated) throw new Error("Course not found");
    return updated.modules[updated.modules.length - 1];
  }

  async updateModule(
    courseId: string,
    moduleId: string,
    dto: UpdateModuleDto,
    requesterId: string,
    requesterRole: string,
  ) {
    await this.assertOwnerOrAdmin(courseId, requesterId, requesterRole);
    const updated = await courseRepo.updateModule(courseId, moduleId, dto);
    if (!updated) throw new Error("Course or module not found");
    return updated.modules.find((m) => m._id.toString() === moduleId);
  }

  async removeModule(
    courseId: string,
    moduleId: string,
    requesterId: string,
    requesterRole: string,
  ) {
    await this.assertOwnerOrAdmin(courseId, requesterId, requesterRole);
    const updated = await courseRepo.pullModule(courseId, moduleId);
    if (!updated) throw new Error("Course not found");
    return {
      message: "Module removed",
      remainingModules: updated.modules.length,
    };
  }

  async reorderModules(
    courseId: string,
    orderedIds: string[],
    requesterId: string,
    requesterRole: string,
  ) {
    await this.assertOwnerOrAdmin(courseId, requesterId, requesterRole);
    const course = await courseRepo.findByIdLean(courseId);
    if (!course) throw new Error("Course not found");

    const existingIds = course.modules.map((m) => m._id.toString());
    if (!orderedIds.every((id) => existingIds.includes(id))) {
      throw new Error("One or more module IDs do not belong to this course");
    }

    const updated = await courseRepo.reorderModules(courseId, orderedIds);
    return updated!.modules.sort((a, b) => a.orderIndex - b.orderIndex);
  }

  // ─────────────────────────────────────────────
  // TOPICS (inside a module)
  // ─────────────────────────────────────────────

  async addTopic(
    courseId: string,
    moduleId: string,
    dto: TopicDto,
    requesterId: string,
    requesterRole: string,
  ) {
    await this.assertOwnerOrAdmin(courseId, requesterId, requesterRole);
    const updated = await courseRepo.pushTopic(courseId, moduleId, dto);
    if (!updated) throw new Error("Course or module not found");
    const mod = updated.modules.find((m) => m._id.toString() === moduleId);
    return mod?.topics[mod.topics.length - 1];
  }

  async updateTopic(
    courseId: string,
    moduleId: string,
    topicId: string,
    dto: UpdateTopicDto,
    requesterId: string,
    requesterRole: string,
  ) {
    await this.assertOwnerOrAdmin(courseId, requesterId, requesterRole);
    const updated = await courseRepo.updateTopic(
      courseId,
      moduleId,
      topicId,
      dto,
    );
    if (!updated) throw new Error("Course, module or topic not found");
    const mod = updated.modules.find((m) => m._id.toString() === moduleId);
    return mod?.topics.find((t) => t._id.toString() === topicId);
  }

  async removeTopic(
    courseId: string,
    moduleId: string,
    topicId: string,
    requesterId: string,
    requesterRole: string,
  ) {
    await this.assertOwnerOrAdmin(courseId, requesterId, requesterRole);
    const updated = await courseRepo.pullTopic(courseId, moduleId, topicId);
    if (!updated) throw new Error("Course or module not found");
    const mod = updated.modules.find((m) => m._id.toString() === moduleId);
    return {
      message: "Topic removed",
      remainingTopics: mod?.topics.length ?? 0,
    };
  }

  // ─────────────────────────────────────────────
  // SESSIONS
  // ─────────────────────────────────────────────

  async getSessions(
    courseId: string,
    requesterId: string,
    requesterRole: string,
  ) {
    const course = await courseRepo.findById(courseId);
    if (!course) throw new Error("Course not found");
    await this.assertReadAccess(course, requesterId, requesterRole);
    return course.sessions.sort(
      (a, b) =>
        new Date(a.scheduledAt).getTime() - new Date(b.scheduledAt).getTime(),
    );
  }

  async addSession(
    courseId: string,
    dto: CreateSessionDto,
    requesterId: string,
    requesterRole: string,
  ) {
    await this.assertOwnerOrAdmin(courseId, requesterId, requesterRole);
    // Default facilitator to course owner if not specified differently
    const session = { ...dto, facultyId: dto.facultyId ?? requesterId };
    const updated = await courseRepo.pushSession(courseId, session);
    if (!updated) throw new Error("Course not found");
    return updated.sessions[updated.sessions.length - 1];
  }

  async updateSession(
    courseId: string,
    sessionId: string,
    dto: UpdateSessionDto,
    requesterId: string,
    requesterRole: string,
  ) {
    await this.assertOwnerOrAdmin(courseId, requesterId, requesterRole);
    const updated = await courseRepo.updateSession(courseId, sessionId, dto);
    if (!updated) throw new Error("Course or session not found");
    return updated.sessions.find((s) => s._id.toString() === sessionId);
  }

  async removeSession(
    courseId: string,
    sessionId: string,
    requesterId: string,
    requesterRole: string,
  ) {
    await this.assertOwnerOrAdmin(courseId, requesterId, requesterRole);
    const updated = await courseRepo.pullSession(courseId, sessionId);
    if (!updated) throw new Error("Course not found");
    return { message: "Session removed" };
  }

  // ─────────────────────────────────────────────
  // ASSESSMENTS
  // ─────────────────────────────────────────────

  async getAssessments(
    courseId: string,
    requesterId: string,
    requesterRole: string,
  ) {
    const course = await courseRepo.findById(courseId);
    if (!course) throw new Error("Course not found");
    await this.assertReadAccess(course, requesterId, requesterRole);

    // Validate total weight doesn't mislead — just surface a warning
    const totalWeight = course.assessments.reduce(
      (sum, a) => sum + a.weightPercent,
      0,
    );
    return { assessments: course.assessments, totalWeight };
  }

  async addAssessment(
    courseId: string,
    dto: CreateAssessmentDto,
    requesterId: string,
    requesterRole: string,
  ) {
    await this.assertOwnerOrAdmin(courseId, requesterId, requesterRole);

    // Guard: total weight can't exceed 100%
    const course = await courseRepo.findByIdLean(courseId);
    if (!course) throw new Error("Course not found");
    const currentWeight = course.assessments.reduce(
      (sum, a) => sum + a.weightPercent,
      0,
    );
    if (currentWeight + dto.weightPercent > 100) {
      throw new Error(
        `Adding this assessment would exceed 100% total weight ` +
          `(current: ${currentWeight}%, adding: ${dto.weightPercent}%)`,
      );
    }

    const updated = await courseRepo.pushAssessment(courseId, dto);
    if (!updated) throw new Error("Course not found");
    return updated.assessments[updated.assessments.length - 1];
  }

  async updateAssessment(
    courseId: string,
    assessmentId: string,
    dto: UpdateAssessmentDto,
    requesterId: string,
    requesterRole: string,
  ) {
    await this.assertOwnerOrAdmin(courseId, requesterId, requesterRole);
    const updated = await courseRepo.updateAssessment(
      courseId,
      assessmentId,
      dto,
    );
    if (!updated) throw new Error("Course or assessment not found");
    return updated.assessments.find((a) => a._id.toString() === assessmentId);
  }

  async removeAssessment(
    courseId: string,
    assessmentId: string,
    requesterId: string,
    requesterRole: string,
  ) {
    await this.assertOwnerOrAdmin(courseId, requesterId, requesterRole);
    const updated = await courseRepo.pullAssessment(courseId, assessmentId);
    if (!updated) throw new Error("Course not found");
    return { message: "Assessment removed" };
  }

  private async notifyOnCourseCreated(
    courseId: string,
    title: string,
    facultyId: string,
  ) {
    const admins = await User.find({ role: "ADMIN", isActive: true })
      .select("_id")
      .lean();

    const recipients = [
      // Faculty creator
      { _id: facultyId },
      // All admins (deduplicate in case faculty is also admin)
      ...admins.filter((a) => a._id.toString() !== facultyId),
    ];

    await notifService.createBulk(
      recipients.map((r) => ({
        userId: r._id,
        type: "CLASS" as const,
        title: "New Course Created",
        message: `The course "${title}" has been successfully created.`,
        referenceId: courseId as any,
      })),
    );
  }

  // ─────────────────────────────────────────────
  // GUARDS
  // ─────────────────────────────────────────────

  private async assertOwnerOrAdmin(
    courseId: string,
    requesterId: string,
    requesterRole: string,
  ) {
    if (requesterRole === "ADMIN") return;

    const course = await courseRepo.findByIdLean(courseId);
    if (!course) throw new Error("Course not found");

    const isOwner = course.facultyId.toString() === requesterId;
    const isCo = (course.coFacultyIds ?? []).some(
      (id: any) => id.toString() === requesterId,
    );

    if (isOwner || isCo) return; // ← existing check, passes for course owners

    // Allow any faculty in the same programme to enroll students
    const requester = await User.findById(requesterId)
      .select("programmeId role")
      .lean();
    if (
      requester?.role === "FACULTY" &&
      requester?.programmeId &&
      course.programmeId?.toString() === requester.programmeId.toString()
    )
      return;

    throw new Error("You do not have permission to modify this course");
  }

  private async assertReadAccess(
    course: any,
    requesterId: string,
    requesterRole: string,
  ) {
    if (requesterRole === "ADMIN") return;

    if (requesterRole === "FACULTY") {
      const isOwner =
        (course.facultyId as any)._id?.toString() === requesterId ||
        course.facultyId?.toString() === requesterId;

      const isCo = (course.coFacultyIds ?? []).some(
        (f: any) =>
          f._id?.toString() === requesterId || f.toString() === requesterId,
      );

      if (isOwner || isCo) return;

      // course.programmeId is populated → extract _id safely
      // replace the programme check at the bottom of assertOwnerOrAdmin
      const courseProgrammeId =
        (course.programmeId as any)?._id?.toString() ??
        course.programmeId?.toString();

      const requester = await User.findById(requesterId)
        .select("programmeId role")
        .lean();

      if (
        requester?.role === "FACULTY" &&
        requester?.programmeId &&
        courseProgrammeId === requester.programmeId.toString()
      )
        return;

      throw new Error("You do not have permission to modify this course");
    }

    if (requesterRole === "STUDENT") {
      const enrolled = (course.enrolledStudents ?? []).some(
        (s: any) =>
          s._id?.toString() === requesterId || s.toString() === requesterId,
      );
      if (!enrolled) throw new Error("You are not enrolled in this course");
    }
  }
}
