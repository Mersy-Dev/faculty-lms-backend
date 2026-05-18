import cron from 'node-cron';
import { ScheduleRepository } from '../modules/schedule/schedule.repository';
import { AssignmentService } from '../modules/assignments/assignments.service';
import { enqueueEmail } from './emailJob';
import { EmailService } from '../services/email.service';
import { logger } from '../config/logger';

const scheduleRepo     = new ScheduleRepository();
const emailService     = new EmailService();
const assignmentService = new AssignmentService();

// ─────────────────────────────────────────────
// JOB 1 — Class reminders
// Runs every hour — checks for sessions starting in next 24h
// ─────────────────────────────────────────────
const startClassReminderJob = () => {
  cron.schedule('0 * * * *', async () => {
    logger.info('Running class reminder cron...');
    const deadline = new Date(Date.now() + 24 * 60 * 60 * 1000);
    const sessions = await scheduleRepo.findDueForReminder(deadline);

    for (const session of sessions) {
      const course   = session.courseId as any;
      const students = course.enrolledStudents || [];

      for (const student of students) {
        await enqueueEmail({
          to:      student.email,
          subject: `Reminder: ${session.title}`,
          html:    emailService.buildClassReminderEmail(
            student.firstName,
            session.title,
            session.startTime.toLocaleString(),
            session.location || 'TBD',
          ),
        });
      }
      await scheduleRepo.markReminderSent(session._id.toString());
    }
  });
};

// ─────────────────────────────────────────────
// JOB 2 — Overdue assignment notifications
// Runs every day at midnight — fires once per overdue assignment
// ─────────────────────────────────────────────
const startOverdueAssignmentJob = () => {
  cron.schedule('0 0 * * *', async () => {
    logger.info('Running overdue assignment cron...');
    try {
      const result = await assignmentService.checkOverdueAssignments();
      logger.info(`Overdue assignment cron complete — ${result.processed} processed`);
    } catch (err) {
      logger.error('Overdue assignment cron failed', err);
    }
  });
};

// ─────────────────────────────────────────────
// EXPORT — call this once at app startup
// ─────────────────────────────────────────────
export const startReminderJob = () => {
  startClassReminderJob();
  startOverdueAssignmentJob();
};