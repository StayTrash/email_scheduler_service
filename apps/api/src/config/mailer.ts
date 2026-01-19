import nodemailer from "nodemailer";
import { env } from "./env.js";
import type { Sender } from "@prisma/client";

export const get_transporter = (sender?: Pick<Sender, "smtpUser" | "smtpPass">) => {
  const smtpUser = sender?.smtpUser ?? env.smtpUser;
  const smtpPass = sender?.smtpPass ?? env.smtpPass;

  if (!smtpUser || !smtpPass) {
    throw new Error("Missing SMTP credentials");
  }

  return nodemailer.createTransport({
    host: env.smtpHost,
    port: env.smtpPort,
    secure: env.smtpSecure,
    auth: {
      user: smtpUser,
      pass: smtpPass
    }
  });
};
