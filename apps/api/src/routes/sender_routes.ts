import { Router } from "express";
import { async_handler } from "../utils/async_handler.js";
import { create_sender, list_senders } from "../controllers/sender_controller.js";

export const senderRoutes = Router();

senderRoutes.post("/senders", async_handler(create_sender));
senderRoutes.get("/senders", async_handler(list_senders));
