import { Queue } from "bullmq";
import { redisConnection } from "../config/redis.js";

export const emailQueueName = "email-send";

export const emailQueue = new Queue(emailQueueName, {
  connection: redisConnection,
  defaultJobOptions: {
    removeOnComplete: 1000,
    removeOnFail: 1000
  }
});
