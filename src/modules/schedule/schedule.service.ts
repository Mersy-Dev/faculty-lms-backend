import { ScheduleRepository } from './schedule.repository';
import { CourseRepository } from '../courses/courses.repository';
import { NotificationService } from '../../services/notification.service';
import { enqueueEmail } from '../../jobs/emailJob';
import {
  CreateSessionDto,
  UpdateSessionDto,
  GetSessionsQueryDto,
  NotifyStudentsDto,
} from './schedule.schema';

const scheduleRepo = new ScheduleRepository();
const courseRepo   = new CourseRepository();
const notifService = new NotificationService();

export class ScheduleService {

  // ─────────────────────────────────────────────
  // GET SESSIONS
  //  Faculty → sessions across all their courses (or filtered by courseId)
  //  Student → sessions for all enrolled courses
  //  Admin   → all sessions (optionally filtered by courseId)
  // ─────────────────────────────────────────────
  async getSessions(query: GetSessionsQueryDto, requesterId: string, requesterRole: string) {
    // Student: scope to enrolled courses
    if (requesterRole === 'STUDENT') {
      const courseIds = await courseRepo.findEnrolledCourseIds(requesterId);
      return scheduleRepo.findMany({
        page:      query.page,
        limit:     query.limit,
        courseIds: query.courseId ? [query.courseId] : courseIds,
        from:      query.from,
        to:        query.to,
        status:    query.status,
      });
    }

    // Faculty without specific courseId → get all their own courses
    if (requesterRole === 'FACULTY' && !query.courseId) {
      const courseIds = await courseRepo.findFacultyCourseIds(requesterId);
      return scheduleRepo.findMany({
        page:      query.page,
        limit:     query.limit,
        courseIds,
        from:      query.from,
        to:        query.to,
        status:    query.status,
      });
    }

    // Admin or faculty with a specific courseId
    return scheduleRepo.findMany({ ...query });
  }

  // ─────────────────────────────────────────────
  // GET UPCOMING — student dashboard widget
  // ─────────────────────────────────────────────
  async getUpcomingSessions(studentId: string, limit = 5) {
    const courseIds = await courseRepo.findEnrolledCourseIds(studentId);
    if (courseIds.length === 0) return [];
    return scheduleRepo.findUpcomingForCourses(courseIds, limit);
  }

  // ─────────────────────────────────────────────
  // GET ONE SESSION
  // ─────────────────────────────────────────────
  async getSessionById(sessionId: string, requesterId: string, requesterRole: string) {
    const session = await scheduleRepo.findById(sessionId);
    if (!session) throw new Error('Class session not found');

    const course = session.courseId as any;

    if (requesterRole === 'FACULTY' && course.facultyId._id.toString() !== requesterId) {
      throw new Error('Access denied');
    }

    if (requesterRole === 'STUDENT') {
      const isEnrolled = (course.enrolledStudents as any[]).some(
        (s: any) => s._id.toString() === requesterId,
      );
      if (!isEnrolled) throw new Error('You are not enrolled in this course');
    }

    return session;
  }

  // ─────────────────────────────────────────────
  // CREATE SESSION
  // ─────────────────────────────────────────────
  async createSession(dto: CreateSessionDto, requesterId: string, requesterRole: string) {
    await this.assertCourseOwnerOrAdmin(dto.courseId, requesterId, requesterRole);

    const session = await scheduleRepo.create({
      courseId:  dto.courseId as any,
      topicId:   dto.topicId  as any,
      title:     dto.title,
      startTime: new Date(dto.startTime),
      endTime:   new Date(dto.endTime),
      location:  dto.location,
      notes:     dto.notes,
    });

    // In-app notification to all enrolled students
    await this.notifyEnrolledStudents(dto.courseId, session._id.toString(), {
      type:    'CLASS',
      title:   'New Class Scheduled',
      message: `A new class "${session.title}" has been scheduled.`,
    });

    return session;
  }

  // ─────────────────────────────────────────────
  // UPDATE SESSION
  // ─────────────────────────────────────────────
  async updateSession(
    sessionId: string,
    dto: UpdateSessionDto,
    requesterId: string,
    requesterRole: string,
  ) {
    const session = await scheduleRepo.findByIdLean(sessionId);
    if (!session) throw new Error('Class session not found');

    await this.assertCourseOwnerOrAdmin(session.courseId.toString(), requesterId, requesterRole);

    const update: any = { ...dto };
    if (dto.startTime) update.startTime = new Date(dto.startTime);
    if (dto.endTime)   update.endTime   = new Date(dto.endTime);

    const updated = await scheduleRepo.update(sessionId, update);

    // If rescheduled (time changed), notify students
    if (dto.startTime || dto.endTime) {
      await this.notifyEnrolledStudents(session.courseId.toString(), sessionId, {
        type:    'CLASS',
        title:   'Class Rescheduled',
        message: `The class "${session.title}" has been rescheduled.`,
      });
    }

    return updated;
  }

  // ─────────────────────────────────────────────
  // CANCEL SESSION
  // ─────────────────────────────────────────────
  async cancelSession(sessionId: string, requesterId: string, requesterRole: string) {
    const session = await scheduleRepo.findByIdLean(sessionId);
    if (!session) throw new Error('Class session not found');
    if (session.status === 'CANCELLED') throw new Error('Session is already cancelled');

    await this.assertCourseOwnerOrAdmin(session.courseId.toString(), requesterId, requesterRole);

    const updated = await scheduleRepo.cancel(sessionId);

    // Notify enrolled students of cancellation
    await this.notifyEnrolledStudents(session.courseId.toString(), sessionId, {
      type:    'CLASS',
      title:   'Class Cancelled',
      message: `The class "${session.title}" scheduled has been cancelled.`,
    });

    return { message: 'Session cancelled successfully', session: updated };
  }

  // ─────────────────────────────────────────────
  // DELETE SESSION
  // ─────────────────────────────────────────────
  async deleteSession(sessionId: string, requesterId: string, requesterRole: string) {
    const session = await scheduleRepo.findByIdLean(sessionId);
    if (!session) throw new Error('Class session not found');

    await this.assertCourseOwnerOrAdmin(session.courseId.toString(), requesterId, requesterRole);

    await scheduleRepo.delete(sessionId);
    return { message: 'Session deleted successfully' };
  }

  // ─────────────────────────────────────────────
  // MANUALLY SEND REMINDER
  // POST /schedule/:id/notify
  // ─────────────────────────────────────────────
  async sendReminder(
    sessionId: string,
    dto: NotifyStudentsDto,
    requesterId: string,
    requesterRole: string,
  ) {
    const session = await scheduleRepo.findById(sessionId);
    if (!session) throw new Error('Class session not found');
    if (session.status === 'CANCELLED') {
      throw new Error('Cannot send reminders for a cancelled session');
    }

    const course   = session.courseId as any;
    const students = course.enrolledStudents as any[];

    await this.assertCourseOwnerOrAdmin(course._id.toString(), requesterId, requesterRole);

    if (students.length === 0) {
      return { message: 'No students enrolled in this course', sent: 0 };
    }

    const customMsg = dto.message ?? `Reminder: your class "${session.title}" is coming up.`;
    const startStr  = new Date(session.startTime).toLocaleString('en-GB', {
      weekday: 'long', year: 'numeric', month: 'long',
      day: 'numeric', hour: '2-digit', minute: '2-digit',
    });

    // Queue one email per student + in-app notification
    for (const student of students) {
      await enqueueEmail({
        to:      student.email,
        subject: `Class Reminder: ${session.title}`,
        html: `
          <div style="font-family:sans-serif;max-width:600px;margin:0 auto">
            <h2 style="color:#3fb950">Class Reminder</h2>
            <p>Hi <strong>${student.firstName}</strong>,</p>
            <p>${customMsg}</p>
            <table style="border-collapse:collapse;width:100%;margin-top:16px">
              <tr>
                <td style="padding:10px 14px;background:#f3f4f6;font-weight:600;width:130px">Session</td>
                <td style="padding:10px 14px;border-bottom:1px solid #e5e7eb">${session.title}</td>
              </tr>
              <tr>
                <td style="padding:10px 14px;background:#f3f4f6;font-weight:600">Course</td>
                <td style="padding:10px 14px;border-bottom:1px solid #e5e7eb">${course.title} (${course.code})</td>
              </tr>
              <tr>
                <td style="padding:10px 14px;background:#f3f4f6;font-weight:600">Date &amp; Time</td>
                <td style="padding:10px 14px;border-bottom:1px solid #e5e7eb">${startStr}</td>
              </tr>
              <tr>
                <td style="padding:10px 14px;background:#f3f4f6;font-weight:600">Location</td>
                <td style="padding:10px 14px">${session.location ?? 'TBD'}</td>
              </tr>
            </table>
            ${session.notes ? `<p style="margin-top:16px"><strong>Notes:</strong> ${session.notes}</p>` : ''}
          </div>
        `,
      });

      await notifService.create({
        userId:      student._id,
        type:        'CLASS',
        title:       `Class Reminder: ${session.title}`,
        message:     customMsg,
        referenceId: session._id as any,
      });
    }

    await scheduleRepo.markReminderSent(sessionId);

    return {
      message: `Reminder sent to ${students.length} student(s)`,
      sent:    students.length,
    };
  }

  // ─────────────────────────────────────────────
  // GUARD — course owner or admin
  // ─────────────────────────────────────────────
  private async assertCourseOwnerOrAdmin(
    courseId: string,
    requesterId: string,
    requesterRole: string,
  ) {
    if (requesterRole === 'ADMIN') return;

    const course = await courseRepo.findByIdLean(courseId);
    if (!course) throw new Error('Course not found');

    if (course.facultyId.toString() !== requesterId) {
      throw new Error('You do not have permission to manage sessions for this course');
    }
  }

  // ─────────────────────────────────────────────
  // HELPER — bulk in-app notifications to all enrolled students
  // ─────────────────────────────────────────────
  private async notifyEnrolledStudents(
    courseId: string,
    referenceId: string,
    notif: { type: 'CLASS'; title: string; message: string },
  ) {
    const course = await courseRepo.findById(courseId);
    if (!course) return;

    const students = course.enrolledStudents as any[];
    if (students.length === 0) return;

    await notifService.createBulk(
      students.map((s) => ({
        userId:      s._id,
        type:        notif.type,
        title:       notif.title,
        message:     notif.message,
        referenceId: referenceId as any,
      })),
    );
  }
}