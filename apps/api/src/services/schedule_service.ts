import crypto from "crypto";
import { prisma } from "../config/prisma.js";
import { emailQueue } from "../queues/email_queue.js";
import { env } from "../config/env.js";

type ScheduleInput = {
  senderId: string;
  subject: string;
  body: string;
  startTime: Date;
  delayBetweenSeconds: number;
  hourlyLimit?: number;
  recipients: string[];
};

const build_recipient_rows = (scheduleId: string, startTime: Date, delayBetweenSeconds: number, recipients: string[]) => {
  return recipients.map((recipientEmail, index) => {
    const scheduledAt = new Date(startTime.getTime() + index * delayBetweenSeconds * 1000);
    const recipientId = crypto.randomUUID();
    return {
      id: recipientId,
      scheduleId,
      recipientEmail,
      scheduledAt,
      jobId: recipientId
    };
  });
};

export const create_schedule = async (input: ScheduleInput) => {
  const normalizedRecipients = Array.from(new Set(input.recipients.map((email) => email.trim()).filter(Boolean)));
  const hourlyLimit = input.hourlyLimit ?? env.defaultHourlyLimit;

  const schedule = await prisma.emailSchedule.create({
    data: {
      senderId: input.senderId,
      subject: input.subject,
      body: input.body,
      startTime: input.startTime,
      delayBetweenSeconds: input.delayBetweenSeconds,
      hourlyLimit
    }
  });

  const recipientRows = build_recipient_rows(
    schedule.id,
    input.startTime,
    input.delayBetweenSeconds,
    normalizedRecipients
  );

  if (recipientRows.length > 0) {
    await prisma.emailRecipient.createMany({
      data: recipientRows
    });

    const now = Date.now();
    await Promise.all(
      recipientRows.map((recipient) => {
        const delayMs = Math.max(0, recipient.scheduledAt.getTime() - now);
        return emailQueue.add(
          "send-email",
          { recipientId: recipient.id },
          {
            jobId: recipient.id,
            delay: delayMs
          }
        );
      })
    );
  }

  return {
    scheduleId: schedule.id,
    queuedCount: recipientRows.length
  };
};
