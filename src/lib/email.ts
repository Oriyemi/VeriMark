
import { createElement, type ReactElement } from "react";
import { render } from "@react-email/render";
import { Resend } from "resend";
import EmployeeInvitationEmail from "@/emails/company/employeeInvitationEmail";
import NewLoginEmail from "@/emails/auth/NewLoginEmail";
import PasswordChangeEmail from "@/emails/auth/PasswordChange";
import ResetPasswordEmail from "@/emails/auth/ResetPassword";
import VerifyEmail from "@/emails/auth/VerifyEmail";
import WelcomeEmail from "@/emails/auth/WelcomeEmail";

import CompanyInvitationEmail from "@/emails/company/companyInvitationEmail";
import CompanyRejectionEmail from "@/emails/company/companyRejectionEmail";
import CompanyDocumentsRequestEmail from "@/emails/company/companyDocumentsRequestEmail";

// How email works in this app:
//
//   src/emails/**     Email templates.
//   src/lib/email.ts  Email sending functions.
//   callers           Application and authentication logic.
//
// Requires RESEND_API_KEY, EMAIL_FROM and BETTER_AUTH_URL.

let client: Resend | undefined;

function getClient() {
  if (!process.env.RESEND_API_KEY) {
    throw new Error("RESEND_API_KEY is not set");
  }

  client ??= new Resend(process.env.RESEND_API_KEY);
  return client;
}

// Turns an app path into a full URL.
function appUrl(path: string) {
  if (!process.env.BETTER_AUTH_URL) {
    throw new Error("BETTER_AUTH_URL is not set");
  }

  return new URL(path, process.env.BETTER_AUTH_URL).toString();
}

// Formats dates used in security emails.
function formatDate(date: Date) {
  const formatted = new Intl.DateTimeFormat("en-GB", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "UTC",
  }).format(date);

  return `${formatted} UTC`;
}

// Renders and sends emails through Resend.
async function send(
  to: string,
  subject: string,
  template: ReactElement
) {
  const from = process.env.EMAIL_FROM;

  if (!from) {
    throw new Error("EMAIL_FROM is not set");
  }

  const [html, text] = await Promise.all([
    render(template),
    render(template, { plainText: true }),
  ]);

  const { data, error } = await getClient().emails.send({
    from,
    to,
    subject,
    html,
    text,
  });

  if (error) {
    throw new Error(`Resend: ${error.message}`);
  }

  return data.id;
}

// ---------------------------------------------------------------------------
// Account emails
// ---------------------------------------------------------------------------

export function sendVerifyEmail(
  to: string,
  props: { name: string; verifyUrl: string }
) {
  return send(
    to,
    "Confirm your email address",
    createElement(VerifyEmail, { url: props.verifyUrl })
  );
}

export function sendWelcomeEmail(
  to: string,
  props: { name: string }
) {
  return send(
    to,
    "Welcome to VeriMark",
    createElement(WelcomeEmail, {
      name: props.name,
      dashboardUrl: appUrl("/company/dashboard"),
    })
  );
}

export function sendResetPasswordEmail(
  to: string,
  props: { name: string; resetUrl: string }
) {
  return send(
    to,
    "Reset your VeriMark password",
    createElement(ResetPasswordEmail, { url: props.resetUrl })
  );
}

export function sendPasswordChangedEmail(to: string) {
  return send(
    to,
    "Your VeriMark password was changed",
    createElement(PasswordChangeEmail, {
      date: formatDate(new Date()),
      securityUrl: appUrl("/forget-password"),
    })
  );
}

export function sendNewLoginEmail(
  to: string,
  props: { time: Date; device?: string; ipAddress?: string }
) {
  return send(
    to,
    "New sign-in to your VeriMark account",
    createElement(NewLoginEmail, {
      date: formatDate(props.time),
      device: props.device,
      location: props.ipAddress
        ? `IP address ${props.ipAddress}`
        : undefined,
      securityUrl: appUrl("/forget-password"),
    })
  );
}

// ---------------------------------------------------------------------------
// Company invitation email
// ---------------------------------------------------------------------------

export function sendCompanyInvitationEmail(
  to: string,
  props: {
    contactName: string;
    companyName: string;
    invitationUrl: string;
  }
) {
  return send(
    to,
    `Your ${props.companyName} company account invitation`,
    createElement(CompanyInvitationEmail, {
      contactName: props.contactName,
      companyName: props.companyName,
      invitationUrl: props.invitationUrl,
    })
  );
}

// ---------------------------------------------------------------------------
// Company rejection email
// ---------------------------------------------------------------------------

export function sendCompanyRejectionEmail(
  to: string,
  props: {
    contactName: string;
    companyName: string;
  }
) {
  return send(
    to,
    "Update on your VeriMark company application",
    createElement(CompanyRejectionEmail, props)
  );
}

// ---------------------------------------------------------------------------
// Additional documents request email
// ---------------------------------------------------------------------------

export function sendCompanyDocumentsRequestEmail(
  to: string,
  props: {
    contactName: string;
    companyName: string;
    applicationReference: string;
    documents: {
      name: string;
      reason: string;
      instructions?: string;
    }[];
  }
) {
  return send(
    to,
    "Additional documents required for your VeriMark application",
    createElement(CompanyDocumentsRequestEmail, props)
  );
}
export function sendEmployeeInvitationEmail(
  to: string,
  props: {
    contactName: string;
    companyName: string;
    role: "manager" | "employee";
    invitationUrl: string;
  }
) {
  return send(
    to,
    `Your invitation to join ${props.companyName} on VeriMark`,
    createElement(EmployeeInvitationEmail, {
      contactName: props.contactName,
      companyName: props.companyName,
      role: props.role,
      invitationUrl: props.invitationUrl,
    })
  );
}