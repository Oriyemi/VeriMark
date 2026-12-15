
import {
  Heading,
  Hr,
  Text,
  Section,
} from "@react-email/components";

import { EmailLayout } from "../components/EmailLayout";
import { EmailButton } from "../components/EmailButton";
import {
  emailTheme,
  emailFont,
  emailDisplayFont,
} from "../components/theme";

type ResetPasswordProps = {
  url: string;
};

export default function ResetPassword({
  url,
}: ResetPasswordProps) {
  return (
    <EmailLayout preview="Reset your VeriMark account password.">
      <Text
        style={{
          color: emailTheme.accent,
          fontFamily: emailFont,
          fontSize: "10px",
          fontWeight: "700",
          letterSpacing: "2px",
          textTransform: "uppercase",
          margin: "0 0 16px",
        }}
      >
        Account security
      </Text>

      <Heading
        style={{
          color: emailTheme.primary,
          fontFamily: emailDisplayFont,
          fontSize: "30px",
          lineHeight: "38px",
          fontWeight: "bold",
          letterSpacing: "-0.6px",
          margin: "0 0 18px",
        }}
      >
        A fresh start for your password.
      </Heading>

      <Text
        style={{
          color: emailTheme.muted,
          fontFamily: emailFont,
          fontSize: "14px",
          lineHeight: "24px",
          margin: "0 0 17px",
        }}
      >
        We received a request to reset the password associated
        with your VeriMark account.
      </Text>

      <Text
        style={{
          color: emailTheme.text,
          fontFamily: emailFont,
          fontSize: "14px",
          lineHeight: "24px",
          margin: "0 0 25px",
        }}
      >
        If you made this request, use the button below to
        choose a new password and regain access to your account.
      </Text>

      <EmailButton href={url}>
        Reset my password
      </EmailButton>

      <Section
        style={{
          backgroundColor: emailTheme.background,
          border: `1px solid ${emailTheme.border}`,
          borderRadius: "10px",
          padding: "17px 18px",
          margin: "26px 0 0",
        }}
      >
        <Text
          style={{
            color: emailTheme.primary,
            fontFamily: emailFont,
            fontSize: "12px",
            fontWeight: "700",
            margin: "0 0 7px",
          }}
        >
          Button not working?
        </Text>

        <Text
          style={{
            color: emailTheme.muted,
            fontFamily: emailFont,
            fontSize: "12px",
            lineHeight: "20px",
            margin: "0 0 10px",
          }}
        >
          Copy and paste this link into your browser:
        </Text>

        <Text
          style={{
            fontFamily: emailFont,
            fontSize: "12px",
            lineHeight: "20px",
            margin: 0,
            wordBreak: "break-all" as const,
          }}
        >
          <a
            href={url}
            style={{
              color: emailTheme.primary,
              textDecoration: "underline",
            }}
          >
            {url}
          </a>
        </Text>
      </Section>

      <Hr
        style={{
          borderColor: emailTheme.border,
          borderWidth: "1px 0 0",
          margin: "25px 0 18px",
        }}
      />

      <Text
        style={{
          color: emailTheme.muted,
          fontFamily: emailFont,
          fontSize: "12px",
          lineHeight: "20px",
          margin: "0 0 12px",
        }}
      >
        Didn't request a password reset? You can safely ignore
        this email. Your existing password will remain unchanged.
      </Text>

      <Text
        style={{
          color: emailTheme.primary,
          fontFamily: emailFont,
          fontSize: "12px",
          fontWeight: "700",
          margin: 0,
        }}
      >
        VeriMark Administration
      </Text>
    </EmailLayout>
  );
}
