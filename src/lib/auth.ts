
import { betterAuth } from "better-auth";
import { Pool } from "pg";
import { sendEmail } from "@/lib/email";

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
      await sendEmail({
        to: user.email,
        subject: "Reset your Veri-Mark password",
        text: `You requested a password reset. Click this link to reset your password: ${url}`,
      });
    },
  },

  emailVerification: {
    sendOnSignUp: true,
    sendOnSignIn: true,

    sendVerificationEmail: async ({ user, url }) => {
      await sendEmail({
        to: user.email,
        subject: "Verify your Veri-Mark email address",
        text: `Welcome to Veri-Mark! Please verify your email address by clicking this link: ${url}`,
      });
    },
  },
});
