import type { Request, Response } from "express";
import { z } from "zod";
import { prisma } from "../config/prisma.js";
import { create_schedule } from "../services/schedule_service.js";
import { env } from "../config/env.js";

const scheduleSchema = z.object({
  senderId: z.string().min(1),
  subject: z.string().min(1),
  body: z.string().min(1),
  startTime: z.string().datetime(),
  delayBetweenSeconds: z.coerce.number().int().min(0),
  hourlyLimit: z.coerce.number().int().min(1).optional(),
  recipients: z.array(z.string().email()).min(1)
});

const statusSchema = z.enum(["scheduled", "sent", "failed"]);

export const schedule_emails = async (req: Request, res: Response) => {
  const payload = scheduleSchema.parse(req.body);
  const sender = await prisma.sender.findUnique({
    where: { id: payload.senderId }
  });

  if (!sender) {
    res.status(404).json({ error: "Sender not found" });
    return;
  }

  const result = await create_schedule({
    senderId: payload.senderId,
    subject: payload.subject,
    body: payload.body,
    startTime: new Date(payload.startTime),
    delayBetweenSeconds: payload.delayBetweenSeconds,
    hourlyLimit: payload.hourlyLimit,
    recipients: payload.recipients
  });

  res.status(201).json(result);
};

export const list_emails = async (req: Request, res: Response) => {
  const statusParam = typeof req.query.status === "string" ? req.query.status : undefined;
  const status = statusParam ? statusSchema.parse(statusParam) : undefined;

  const whereClause =
    status === "scheduled"
      ? { status: "SCHEDULED" as const }
      : status === "sent"
      ? { status: "SENT" as const }
      : status === "failed"
      ? { status: "FAILED" as const }
      : undefined;

  const recipients = await prisma.emailRecipient.findMany({
    where: whereClause,
    include: {
      schedule: {
        select: {
          subject: true,
          startTime: true,
          senderId: true
        }
      }
    },
    orderBy: { scheduledAt: "asc" }
  });

  res.json(
    recipients.map((recipient) => ({
      id: recipient.id,
      scheduleId: recipient.scheduleId,
      email: recipient.recipientEmail,
      subject: recipient.schedule.subject,
      status: recipient.status.toLowerCase(),
      scheduledAt: recipient.scheduledAt,
      sentAt: recipient.sentAt,
      failedAt: recipient.failedAt,
      lastError: recipient.lastError
    }))
  );
};

export const get_schedule = async (req: Request, res: Response) => {
  const scheduleId = req.params.scheduleId;
  const schedule = await prisma.emailSchedule.findUnique({
    where: { id: scheduleId }
  });

  if (!schedule) {
    res.status(404).json({ error: "Schedule not found" });
    return;
  }

  const [scheduledCount, sentCount, failedCount] = await Promise.all([
    prisma.emailRecipient.count({ where: { scheduleId, status: "SCHEDULED" } }),
    prisma.emailRecipient.count({ where: { scheduleId, status: "SENT" } }),
    prisma.emailRecipient.count({ where: { scheduleId, status: "FAILED" } })
  ]);

  res.json({
    id: schedule.id,
    senderId: schedule.senderId,
    subject: schedule.subject,
    body: schedule.body,
    startTime: schedule.startTime,
    delayBetweenSeconds: schedule.delayBetweenSeconds,
    hourlyLimit: schedule.hourlyLimit ?? env.defaultHourlyLimit,
    counts: {
      scheduled: scheduledCount,
      sent: sentCount,
      failed: failedCount
    }
  });
};
