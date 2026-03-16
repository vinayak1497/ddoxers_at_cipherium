import nodemailer from "nodemailer";
import { env } from "@/lib/env";

export async function sendMockPhishingEmail(input: {
  to: string;
  simulationName: string;
}): Promise<void> {
  if (!env.SMTP_HOST || !env.SMTP_PORT || !env.SMTP_USER || !env.SMTP_PASS || !env.SMTP_FROM) {
    return;
  }

  const transporter = nodemailer.createTransport({
    host: env.SMTP_HOST,
    port: env.SMTP_PORT,
    secure: env.SMTP_PORT === 465,
    auth: {
      user: env.SMTP_USER,
      pass: env.SMTP_PASS,
    },
  });

  await transporter.sendMail({
    from: env.SMTP_FROM,
    to: input.to,
    subject: `[GuardianAI Simulation] ${input.simulationName}`,
    text: `This is a scheduled mock-phishing simulation: ${input.simulationName}`,
  });
}
