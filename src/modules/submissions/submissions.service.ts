// import { Submission } from '../../models/Submission.model';
// import { NotificationService } from '../../services/notification.service';

// const notifService = new NotificationService();

// export class SubmissionService {

//   async submit(assignmentId: string, studentId: string, body: any, file?: Express.Multer.File) {
//     const existing = await Submission.findOne({ assignmentId, studentId });
//     if (existing) throw new Error('Already submitted');

//     let contentType: string;
//     let fileUrl, urlLink, textContent;

//     if (file) {
//       contentType = 'FILE';
//       fileUrl = `/uploads/${file.filename}`;
//     } else if (body.urlLink) {
//       contentType = 'URL';
//       urlLink = body.urlLink;
//     } else if (body.textContent) {
//       contentType = 'TEXT';
//       textContent = body.textContent;
//     } else {
//       throw new Error('Submission must include file, URL, or text');
//     }

//     const submission = await Submission.create({
//       assignmentId, studentId, contentType, fileUrl, urlLink, textContent,
//     });

//     return submission;
//   }

//   async grade(submissionId: string, score: number, feedback: string) {
//     const sub = await Submission.findByIdAndUpdate(
//       submissionId,
//       { score, feedback, status: 'GRADED' },
//       { new: true }
//     ).populate('studentId', 'firstName email');

//     // Trigger in-app notification for student
//     if (sub) {
//       await notifService.create({
//         userId:  (sub.studentId as any)._id,
//         type:    'GRADE',
//         title:   'Assignment Graded',
//         message: `Your submission received a score of ${score}`,
//         referenceId: sub.assignmentId,
//       });
//     }
//     return sub;
//   }
// }

import { SubmissionRepository } from './submissions.repository';
import { AssignmentRepository } from '../assignments/assignments.repository';
import { CreateSubmissionDto, GradeSubmissionDto, GetSubmissionsQueryDto } from './submissions.schema';

const submissionRepo  = new SubmissionRepository();
const assignmentRepo  = new AssignmentRepository();

export class SubmissionService {

  // ─────────────────────────────────────────────
  // LIST
  // ─────────────────────────────────────────────
  async getSubmissions(query: GetSubmissionsQueryDto) {
    return submissionRepo.findMany({
      page:         query.page,
      limit:        query.limit,
      assignmentId: query.assignmentId,
      studentId:    query.studentId,
      status:       query.status,
    });
  }

  // ─────────────────────────────────────────────
  // GET ONE
  // ─────────────────────────────────────────────
  async getSubmissionById(id: string) {
    const submission = await submissionRepo.findById(id);
    if (!submission) throw new Error('Submission not found');
    return submission;
  }

  // ─────────────────────────────────────────────
  // SUBMIT — student submits once per assignment
  // ─────────────────────────────────────────────
  async createSubmission(dto: CreateSubmissionDto, studentId: string) {
    const assignment = await assignmentRepo.findById(dto.assignmentId);
    if (!assignment) throw new Error('Assignment not found');

    const existing = await submissionRepo.findByAssignmentAndStudent(dto.assignmentId, studentId);
    if (existing) throw new Error('You have already submitted this assignment');

    const isLate   = new Date() > new Date(assignment.dueDate);
    const status   = isLate ? 'LATE' : 'PENDING';

    return submissionRepo.create({
      ...dto as any,
      studentId:   studentId as any,
      status,
      submittedAt: new Date(),
    });
  }

  // ─────────────────────────────────────────────
  // GRADE — faculty grades a submission
  // ─────────────────────────────────────────────
  async gradeSubmission(id: string, dto: GradeSubmissionDto, facultyId: string, role: string) {
    const submission = await submissionRepo.findByIdRaw(id);
    if (!submission) throw new Error('Submission not found');

    if (role !== 'ADMIN' && role !== 'FACULTY') {
      throw new Error('Only faculty or admin can grade submissions');
    }

    return submissionRepo.update(id, {
      score:    dto.score,
      feedback: dto.feedback,
      status:   'GRADED',
    } as any);
  }

  // ─────────────────────────────────────────────
  // DELETE — student withdraws or admin removes
  // ─────────────────────────────────────────────
  async deleteSubmission(id: string, userId: string, role: string) {
    const submission = await submissionRepo.findByIdRaw(id);
    if (!submission) throw new Error('Submission not found');

    if (role !== 'ADMIN' && submission.studentId.toString() !== userId) {
      throw new Error('You do not have permission to delete this submission');
    }

    await submissionRepo.delete(id);
    return { message: 'Submission deleted successfully' };
  }
}