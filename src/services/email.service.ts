import { transporter } from '../config/mail';
import { env } from '../config/env';
import { logger } from '../config/logger';

export interface EmailPayload {
  to:       string | string[];
  subject:  string;
  html:     string;
}

export class EmailService {

   async send(payload: EmailPayload) {
    logger.info(`[EmailService] Sending → to: ${payload.to} | subject: "${payload.subject}"`);
    const info = await transporter.sendMail({
      from:    env.EMAIL_FROM,
      to:      payload.to,
      subject: payload.subject,
      html:    payload.html,
    });
    logger.info(`[EmailService] ✓ Sent — messageId: ${info.messageId}`);
  }

  buildAssignmentEmail(studentName: string, assignmentTitle: string, dueDate: string) {
    return `
      <h2>New Assignment: ${assignmentTitle}</h2>
      <p>Dear ${studentName},</p>
      <p>A new assignment has been posted. Due date: <strong>${dueDate}</strong></p>
      <p>Log in to the portal to view details and submit your work.</p>
    `;
  }

  buildClassReminderEmail(studentName: string, sessionTitle: string, startTime: string, location: string) {
    return `
      <h2>Class Reminder: ${sessionTitle}</h2>
      <p>Dear ${studentName},</p>
      <p>Reminder: your class starts at <strong>${startTime}</strong></p>
      <p>Location: ${location}</p>
    `;
  }
}