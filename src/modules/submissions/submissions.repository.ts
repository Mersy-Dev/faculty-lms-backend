import { Types } from 'mongoose';
import { Submission, ISubmission } from '../../models/Submission.model';

export class SubmissionRepository {

  async findMany(opts: {
    page:          number;
    limit:         number;
    assignmentId?: string;
    studentId?:    string;
    status?:       string;
  }) {
    const filter: Record<string, any> = {};

    if (opts.assignmentId) filter.assignmentId = new Types.ObjectId(opts.assignmentId);
    if (opts.studentId)    filter.studentId    = new Types.ObjectId(opts.studentId);
    if (opts.status)       filter.status       = opts.status;

    const skip  = (opts.page - 1) * opts.limit;
    const total = await Submission.countDocuments(filter);
    const submissions = await Submission.find(filter)
      .populate('assignmentId', 'title dueDate maxScore')
      .populate('studentId',    'firstName lastName email')
      .sort({ submittedAt: -1 })
      .skip(skip)
      .limit(opts.limit)
      .lean();

    return {
      submissions,
      total,
      page:       opts.page,
      limit:      opts.limit,
      totalPages: Math.ceil(total / opts.limit),
    };
  }

  findById(id: string) {
    return Submission.findById(id)
      .populate('assignmentId', 'title dueDate maxScore courseId')
      .populate('studentId',    'firstName lastName email')
      .lean();
  }

  findByIdRaw(id: string) {
    return Submission.findById(id);
  }

  findByAssignmentAndStudent(assignmentId: string, studentId: string) {
    return Submission.findOne({
      assignmentId: new Types.ObjectId(assignmentId),
      studentId:    new Types.ObjectId(studentId),
    }).lean();
  }

  create(data: Partial<ISubmission>) {
    return Submission.create(data);
  }

  update(id: string, data: Partial<ISubmission>) {
    return Submission.findByIdAndUpdate(
      id,
      { $set: data },
      { new: true, runValidators: true },
    )
      .populate('assignmentId', 'title dueDate maxScore')
      .populate('studentId',    'firstName lastName email')
      .lean();
  }

  delete(id: string) {
    return Submission.findByIdAndDelete(id);
  }
}