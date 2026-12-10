import { createElement, type ReactElement } from "react";
import { render } from "@react-email/render";
import { Resend } from "resend";
import NewLoginEmail from "@/emails/auth/NewLoginEmail";
import PasswordChangeEmail from "@/emails/auth/PasswordChange";
import ResetPasswordEmail from "@/emails/auth/ResetPassword";
import VerifyEmail from "@/emails/auth/VerifyEmail";
import WelcomeEmail from "@/emails/auth/WelcomeEmail";

// How email works in this app:
//
//   src/emails/**     the templates. What each email looks like and says.
//   src/lib/email.ts  this file. One send function per email. Each one picks
//                     the template, sets the subject and fills in the links.
//   callers           src/lib/auth.ts. It calls a send function and never
//                     touches Resend or a template.
//
// To add an email: add a template under src/emails, then add a send function
// at the bottom of this file.
//
// Needs RESEND_API_KEY, EMAIL_FROM and BETTER_AUTH_URL in .env.local and in
// the Vercel environment variables. EMAIL_FROM must use a domain verified in
// Resend, for example: VeriMark <no-reply@yourdomain.com>

let client: Resend | undefined;

function getClient() {
  if (!process.env.RESEND_API_KEY) {
    throw new Error("RESEND_API_KEY is not set");
  }
  client ??= new Resend(process.env.RESEND_API_KEY);
  return client;
}

// Turns an app path such as "/dashboard" into a full link. Emails are opened
// outside the app, so every link in them has to be absolute.
function appUrl(path: string) {
  if (!process.env.BETTER_AUTH_URL) {
    throw new Error("BETTER_AUTH_URL is not set");
  }
  return new URL(path, process.env.BETTER_AUTH_URL).toString();
}

// "10 Dec 2026, 14:05 UTC". Used for the date shown in security emails.
function formatDate(date: Date) {
  const formatted = new Intl.DateTimeFormat("en-GB", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "UTC",
  }).format(date);
  return `${formatted} UTC`;
}

// Every send function below goes through here. It renders the template twice,
// once as HTML and once as plain text, and sends both. Inboxes that block HTML
// show the text version, and having one lowers the chance of landing in spam.
// Returns the Resend email id. Throws if Resend rejects the email.
async function send(to: string, subject: string, template: ReactElement) {
  const from = process.env.EMAIL_FROM;
  if (!from) {
    throw new Error("EMAIL_FROM is not set");
  }

  const [html, text] = await Promise.all([
    render(template),
    render(template, { plainText: true }),
  ]);

  const { data, error } = await getClient().emails.send({ from, to, subject, html, text });
  if (error) {
    throw new Error(`Resend: ${error.message}`);
  }
  return data.id;
}

// ---------------------------------------------------------------------------
// Account emails. All five are wired up in src/lib/auth.ts.
// ---------------------------------------------------------------------------

// "Confirm your email address". `verifyUrl` comes from Better Auth.
export function sendVerifyEmail(to: string, props: { name: string; verifyUrl: string }) {
  return send(
    to,
    "Confirm your email address",
    createElement(VerifyEmail, { url: props.verifyUrl }),
  );
}

// "Welcome to VeriMark". Sent once, after the email address is confirmed.
export function sendWelcomeEmail(to: string, props: { name: string }) {
  return send(
    to,
    "Welcome to VeriMark",
    createElement(WelcomeEmail, { name: props.name, dashboardUrl: appUrl("/dashboard") }),
  );
}

// "Reset your password". `resetUrl` comes from Better Auth.
export function sendResetPasswordEmail(to: string, props: { name: string; resetUrl: string }) {
  return send(
    to,
    "Reset your VeriMark password",
    createElement(ResetPasswordEmail, { url: props.resetUrl }),
  );
}

// Security notice after a password reset succeeds. The link in the email
// takes the user to "forgot password" in case it wasn't them.
export function sendPasswordChangedEmail(to: string) {
  return send(
    to,
    "Your VeriMark password was changed",
    createElement(PasswordChangeEmail, {
      date: formatDate(new Date()),
      securityUrl: appUrl("/forget-password"),
    }),
  );
}

// Security notice after a sign-in.
export function sendNewLoginEmail(
  to: string,
  props: { time: Date; device?: string; ipAddress?: string },
) {
  return send(
    to,
    "New sign-in to your VeriMark account",
    createElement(NewLoginEmail, {
      date: formatDate(props.time),
      device: props.device,
      location: props.ipAddress ? `IP address ${props.ipAddress}` : undefined,
      securityUrl: appUrl("/forget-password"),
    }),
  );
}