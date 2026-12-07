
import { Resend } from "resend";

const resend = new Resend(process.env.RESEND_API_KEY);

type SendEmailParams = {
  to: string;
  subject: string;
  text: string;
};

export async function sendEmail({
  to,
  subject,
  text,
}: SendEmailParams) {
  if (!process.env.RESEND_API_KEY) {
    throw new Error("RESEND_API_KEY is not configured.");
  }

  const { data, error } = await resend.emails.send({
    from: process.env.EMAIL_FROM || "Veri-Mark <onboarding@resend.dev>",
    to,
    subject,
    text,
  });

  if (error) {
    console.error("Email sending failed:", error);
    throw new Error(error.message);
  }

  return data;
}
