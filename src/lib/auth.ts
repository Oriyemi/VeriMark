
import { betterAuth } from "better-auth";
import { Pool } from "pg";
import { createElement } from "react";
import { render } from "@react-email/render";

import {
  magicLink,
  emailOTP,
} from "better-auth/plugins";

import { createAuthMiddleware } from "better-auth/api";

import { sendEmail } from "@/lib/email";

import VerifyEmail from "@/emails/auth/VerifyEmail";
import ResetPassword from "@/emails/auth/ResetPassword";
import WelcomeEmail from "@/emails/auth/WelcomeEmail";
import MagicLinkEmail from "@/emails/auth/MagicLinkEmail";
import OtpEmail from "@/emails/auth/OtpEmail";
import NewLoginEmail from "@/emails/auth/NewLoginEmail";
import PasswordChange from "@/emails/auth/PasswordChange";

const appUrl = process.env.BETTER_AUTH_URL;

if (!appUrl) {
  throw new Error("BETTER_AUTH_URL is missing");
}

async function renderEmail(
  component: React.ReactElement
) {
  return await render(component);
}

export const auth = betterAuth({
  appName: "Veri-Mark",

  database: new Pool({
    connectionString: process.env.DATABASE_URL,
    max: 5,
  }),

  emailAndPassword: {
    enabled: true,
    requireEmailVerification: true,

    sendResetPassword: async ({ user, url }) => {
      const html = await renderEmail(
        createElement(ResetPassword, { url })
      );

      await sendEmail({
        to: user.email,
        subject: "Reset your VeriMark password",
        html,
        text: `Reset your VeriMark password using this link: ${url}`,
      });
    },

    onPasswordReset: async ({ user }) => {
      const date = new Date().toLocaleString("en-NG", {
        dateStyle: "medium",
        timeStyle: "short",
        timeZone: "Africa/Lagos",
      });

      const html = await renderEmail(
        createElement(PasswordChange, { date })
      );

      await sendEmail({
        to: user.email,
        subject: "Your VeriMark password has been changed",
        html,
        text: `Your VeriMark password was changed on ${date}. If this wasn't you, contact support.`,
      });
    },
  },

  emailVerification: {
    sendOnSignUp: true,
    sendOnSignIn: true,

    sendVerificationEmail: async ({ user, url }) => {
      const html = await renderEmail(
        createElement(VerifyEmail, { url })
      );

      await sendEmail({
        to: user.email,
        subject: "Verify your VeriMark email address",
        html,
        text: `Welcome to VeriMark! Verify your email here: ${url}`,
      });
    },

    afterEmailVerification: async (user) => {
      const html = await renderEmail(
        createElement(WelcomeEmail, {
          name: user.name,
          dashboardUrl: appUrl,
        })
      );

      await sendEmail({
        to: user.email,
        subject: "Welcome to VeriMark!",
        html,
        text: `Welcome to VeriMark, ${user.name}! Your email is verified. Visit ${appUrl} to continue.`,
      });
    },
  },

  plugins: [
    // Passwordless sign-in through email links
    magicLink({
      sendMagicLink: async ({ email, url }) => {
        const html = await renderEmail(
          createElement(MagicLinkEmail, { url })
        );

        await sendEmail({
          to: email,
          subject: "Your VeriMark sign-in link",
          html,
          text: `Use this link to sign in to VeriMark: ${url}`,
        });
      },
    }),

    // One-time password authentication
    emailOTP({
      async sendVerificationOTP({ email, otp, type }) {
        const purpose =
          type === "sign-in"
            ? "sign in to your VeriMark account"
            : type === "email-verification"
              ? "verify your email address"
              : "reset your VeriMark password";

        const subject =
          type === "sign-in"
            ? "Your VeriMark sign-in code"
            : type === "email-verification"
              ? "Verify your VeriMark email"
              : "Your VeriMark password reset code";

        const html = await renderEmail(
          createElement(OtpEmail, {
            otp,
            purpose,
            expirationMinutes: 5,
          })
        );

        await sendEmail({
          to: email,
          subject,
          html,
          text: `Your VeriMark verification code is ${otp}. Use it to ${purpose}.`,
        });
      },
    }),
  ],

  // Send a notification after a successful new sign-in
  hooks: {
    after: createAuthMiddleware(async (ctx) => {
      const loginPaths = [
        "/sign-in/email",
        "/sign-in/social",
        "/sign-in/email-otp",
        "/magic-link/verify",
      ];

      if (!loginPaths.includes(ctx.path)) {
        return;
      }

      const session = ctx.context.newSession;

      if (!session) {
        return;
      }

      const user = session.user;

      const date = new Date().toLocaleString("en-NG", {
        dateStyle: "medium",
        timeStyle: "short",
        timeZone: "Africa/Lagos",
      });

      try {
        const html = await renderEmail(
          createElement(NewLoginEmail, {
            date,
          })
        );

        await sendEmail({
          to: user.email,
          subject: "New login to your VeriMark account",
          html,
          text: `A new login to your VeriMark account was detected on ${date}. If this wasn't you, secure your account.`,
        });
      } catch (error) {
        console.error(
          "New login notification failed:",
          error
        );
      }
    }),
  },
});
