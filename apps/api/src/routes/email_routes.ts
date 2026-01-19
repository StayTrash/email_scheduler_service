import { Router } from "express";
import { async_handler } from "../utils/async_handler.js";
import { get_schedule, list_emails, schedule_emails } from "../controllers/email_controller.js";

export const emailRoutes = Router();

emailRoutes.post("/emails/schedule", async_handler(schedule_emails));
emailRoutes.get("/emails", async_handler(list_emails));
emailRoutes.get("/emails/schedules/:scheduleId", async_handler(get_schedule));
