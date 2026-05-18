import { AssignmentRepository } from './assignments.repository';
import { CreateAssignmentDto, UpdateAssignmentDto, GetAssignmentsQueryDto } from './assignments.schema';
import { NotificationService } from '../notifications/notifications.service';
import { CourseRepository } from '../courses/courses.repository';

const assignmentRepo  = new AssignmentRepository();
const notifService    = new NotificationService();
const courseRepo      = new CourseRepository();

export class AssignmentService {

  // ─────────────────────────────────────────────
  // LIST
  // ─────────────────────────────────────────────
  async getAssignments(query: GetAssignmentsQueryDto, userId: string, role: string) {
    const upcoming = query.upcoming === 'true';
    return assignmentRepo.findMany({
      page:     query.page,
      limit:    query.limit,
      courseId: query.courseId,
      scope:    query.scope,
      topicId:  query.topicId,
      moduleId: query.moduleId,
      upcoming,
    });
  }

  // ─────────────────────────────────────────────
  // GET ONE
  // ─────────────────────────────────────────────
  async getAssignmentById(id: string) {
    const assignment = await assignmentRepo.findById(id);
    if (!assignment) throw new Error('Assignment not found');
    return assignment;
  }

  // ─────────────────────────────────────────────
  // CREATE — faculty only
  // Notifies all enrolled students of the course
  // ─────────────────────────────────────────────
  async createAssignment(dto: CreateAssignmentDto, facultyId: string) {
    const assignment = await assignmentRepo.create({
      ...(dto as any),
      createdBy: facultyId as any,
      dueDate:   new Date(dto.dueDate),
    });

    // Fire-and-forget: notify enrolled students
    this.notifyStudentsOfNewAssignment(
      dto.courseId,
      assignment._id.toString(),
      assignment.title,
      new Date(dto.dueDate),
    ).catch(() => {}); // never let notification failure break the response

    return assignment;
  }

  // ─────────────────────────────────────────────
  // UPDATE — only creator or admin
  // ─────────────────────────────────────────────
  async updateAssignment(id: string, dto: UpdateAssignmentDto, userId: string, role: string) {
    const assignment = await assignmentRepo.findByIdRaw(id);
    if (!assignment) throw new Error('Assignment not found');

    if (role !== 'ADMIN' && assignment.createdBy.toString() !== userId) {
      throw new Error('You do not have permission to update this assignment');
    }

    const updateData: any = { ...dto };
    if (dto.dueDate) updateData.dueDate = new Date(dto.dueDate);

    return assignmentRepo.update(id, updateData);
  }

  // ─────────────────────────────────────────────
  // DELETE — only creator or admin
  // ─────────────────────────────────────────────
  async deleteAssignment(id: string, userId: string, role: string) {
    const assignment = await assignmentRepo.findByIdRaw(id);
    if (!assignment) throw new Error('Assignment not found');

    if (role !== 'ADMIN' && assignment.createdBy.toString() !== userId) {
      throw new Error('You do not have permission to delete this assignment');
    }

    await assignmentRepo.delete(id);
    return { message: 'Assignment deleted successfully' };
  }

  // ─────────────────────────────────────────────
  // OVERDUE CHECKER — call this from a cron job
  // Finds assignments past due with no notification sent yet,
  // notifies each individually-assigned student or all enrolled students
  // ─────────────────────────────────────────────
  async checkOverdueAssignments() {
    const { Assignment } = await import('../../models/Assignment.model');

    const overdue = await Assignment.find({
      dueDate:           { $lt: new Date() },
      overdueNotifiedAt: { $exists: false }, // only fire once
    }).lean();

    for (const assignment of overdue) {
      const course = await courseRepo.findById(assignment.courseId.toString());
      if (!course) continue;

      const students: any[] =
        assignment.targetType === 'INDIVIDUAL' && assignment.assignedTo?.length
          ? (course.enrolledStudents as any[]).filter((s: any) =>
              assignment.assignedTo!.some(
                (id) => id.toString() === s._id.toString(),
              ),
            )
          : (course.enrolledStudents as any[]);

      if (students.length === 0) continue;

      await notifService.createBulk(
        students.map((s) => ({
          userId:      s._id,
          type:        'ASSIGNMENT' as const,
          title:       'Assignment Overdue',
          message:     `"${assignment.title}" was due and has not been submitted.`,
          referenceId: assignment._id as any,
        })),
      );

      // Mark as notified so the cron doesn't fire again
      await Assignment.findByIdAndUpdate(assignment._id, {
        overdueNotifiedAt: new Date(),
      });
    }

    return { processed: overdue.length };
  }

  // ─────────────────────────────────────────────
  // PRIVATE HELPER
  // ─────────────────────────────────────────────
  private async notifyStudentsOfNewAssignment(
    courseId:     string,
    assignmentId: string,
    title:        string,
    dueDate:      Date,
  ) {
    const course = await courseRepo.findById(courseId);
    if (!course) return;

    const students = course.enrolledStudents as any[];
    if (students.length === 0) return;

    const dueDateStr = dueDate.toLocaleDateString('en-GB', {
      weekday: 'long', year: 'numeric', month: 'long', day: 'numeric',
    });

    await notifService.createBulk(
      students.map((s) => ({
        userId:      s._id,
        type:        'ASSIGNMENT' as const,
        title:       'New Assignment Posted',
        message:     `"${title}" has been posted. Due: ${dueDateStr}.`,
        referenceId: assignmentId as any,
      })),
    );
  }
}