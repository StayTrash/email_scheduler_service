import type { Request, Response } from "express";
import { z } from "zod";
import { prisma } from "../config/prisma.js";

const senderSchema = z.object({
  name: z.string().min(1),
  email: z.string().email(),
  smtpUser: z.string().min(1),
  smtpPass: z.string().min(1)
});

export const create_sender = async (req: Request, res: Response) => {
  const payload = senderSchema.parse(req.body);
  const sender = await prisma.sender.create({
    data: payload
  });

  res.status(201).json(sender);
};

export const list_senders = async (_req: Request, res: Response) => {
  const senders = await prisma.sender.findMany({
    orderBy: { createdAt: "desc" }
  });

  res.json(senders);
};
