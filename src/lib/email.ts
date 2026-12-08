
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
  const from = process.env.RESEND_FROM;

  if (!apiKey) {
    throw new Error("RESEND_API_KEY is missing");
  }

  if (!from) {
    throw new Error("RESEND_FROM is missing");
  }

  if (!text && !html) {
    throw new Error(
      "An email must contain text or HTML content"
    );
  }

  const resend = new Resend(apiKey);

  // HTML email
  if (html) {
    const { data, error } = await resend.emails.send({
      from,
      to,
      subject,
      html,
      ...(text ? { text } : {}),
    });

    if (error) {
      console.error("Resend email error:", error);
      throw new Error(error.message);
    }

    return data;
  }

  // Plain-text email
  const { data, error } = await resend.emails.send({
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
