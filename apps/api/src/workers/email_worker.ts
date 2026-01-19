import { Job, Worker } from "bullmq";
import { prisma } from "../config/prisma.js";
import { redisConnection } from "../config/redis.js";
import { emailQueueName } from "../queues/email_queue.js";
import { get_transporter } from "../config/mailer.js";
import { check_rate_limit } from "../services/rate_limit_service.js";
import { env } from "../config/env.js";
import { get_hour_key, get_next_hour_reschedule_time } from "../utils/time.js";

type EmailJob = {
  recipientId: string;
};

const process_email_job = async (job: Job<EmailJob>) => {
  const recipient = await prisma.emailRecipient.findUnique({
    where: { id: job.data.recipientId },
    include: {
      schedule: {
        include: {
          sender: true
        }
      }
    }
  });

  if (!recipient) {
    return;
  }

  if (recipient.status === "SENT" || recipient.status === "FAILED") {
    return;
  }

  const now = new Date();
  const hourKey = get_hour_key(now);
  const rateKey = `rate:${recipient.schedule.senderId}:${hourKey}`;
  const hourlyLimit = recipient.schedule.hourlyLimit ?? env.defaultHourlyLimit;
  const rateResult = await check_rate_limit(rateKey, hourlyLimit);

  if (!rateResult.allowed) {
    const rescheduleAt = get_next_hour_reschedule_time(recipient.scheduledAt, now);
    await prisma.emailRecipient.update({
      where: { id: recipient.id },
      data: { scheduledAt: rescheduleAt }
    });
    await job.moveToDelayed(rescheduleAt.getTime());
    return;
  }

  try {
    const transporter = get_transporter(recipient.schedule.sender);
    await transporter.sendMail({
      from: `${recipient.schedule.sender.name} <${recipient.schedule.sender.email}>`,
      to: recipient.recipientEmail,
      subject: recipient.schedule.subject,
      text: recipient.schedule.body
    });

    await prisma.emailRecipient.update({
      where: { id: recipient.id },
      data: {
        status: "SENT",
        sentAt: new Date(),
        lastError: null,
        failedAt: null
      }
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown error";
    await prisma.emailRecipient.update({
      where: { id: recipient.id },
      data: {
        status: "FAILED",
        failedAt: new Date(),
        lastError: message
      }
    });
    throw error;
  }
};

export const start_worker = () => {
  const worker = new Worker(emailQueueName, process_email_job, {
    connection: redisConnection,
    concurrency: env.workerConcurrency,
    limiter: {
      max: 1,
      duration: env.minDelayBetweenSendsMs
    }
  });

  worker.on("failed", (job, error) => {
    console.error(`Job ${job?.id ?? "unknown"} failed: ${error.message}`);
  });

  worker.on("error", (error) => {
    console.error("Worker error:", error);
  });

  return worker;
};
