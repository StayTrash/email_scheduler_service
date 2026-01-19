import { Router } from "express";
import { emailRoutes } from "./email_routes.js";
import { senderRoutes } from "./sender_routes.js";

export const apiRoutes = Router();

apiRoutes.use(emailRoutes);
apiRoutes.use(senderRoutes);
