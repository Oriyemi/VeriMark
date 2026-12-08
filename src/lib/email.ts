
import { Resend } from "resend";

type SendEmailOptions = {
  to: string;
  subject: string;
  text?: string;
  html?: string;
};

export async function sendEmail({
  to,
  subject,
  text,
  html,
}: SendEmailOptions) {
  const apiKey = process.env.RESEND_API_KEY;

  if (!apiKey) {
    throw new Error("RESEND_API_KEY is missing from environment variables");
  }

  if (!text && !html) {
    throw new Error("An email must contain either text or HTML content");
  }

  const resend = new Resend(apiKey);

  const from =
    process.env.EMAIL_FROM || "Veri-Mark <onboarding@resend.dev>";

  const { data, error } = html
    ? await resend.emails.send({
        from,
        to,
        subject,
        html,
        ...(text ? { text } : {}),
      })
    : await resend.emails.send({
        from,
        to,
        subject,
        text: text!,
      });

  if (error) {
    console.error("Resend email error:", error);
    throw new Error(error.message);
  }

  return data;
}
