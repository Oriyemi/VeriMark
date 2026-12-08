
import {
  Heading,
  Hr,
  Text,
} from "@react-email/components";

import { EmailLayout } from "../components/EmailLayout";
import { EmailButton } from "../components/EmailButton";
import { emailTheme } from "../components/theme";

type ResetPasswordProps = {
  url: string;
};

export default function ResetPassword({
  url,
}: ResetPasswordProps) {
  return (
    <EmailLayout preview="Reset your VeriMark account password.">
      <Text style={{ color: emailTheme.muted, fontSize: "11px" }}>
        ACCOUNT SECURITY
      </Text>

      <Heading
        style={{
          color: emailTheme.text,
          fontSize: "23px",
          lineHeight: "30px",
          margin: "0 0 12px",
        }}
      >
        Reset your password
      </Heading>

      <Text style={{ color: emailTheme.muted, fontSize: "14px", lineHeight: "23px" }}>
        We received a request to reset the password associated
        with your VeriMark account.
      </Text>

      <Text style={{ color: emailTheme.text, fontSize: "14px", lineHeight: "23px" }}>
        Click the button below to choose a new password.
      </Text>

      <EmailButton href={url}>
        Reset password
      </EmailButton>

      <Hr style={{ borderColor: emailTheme.border, margin: "28px 0 20px" }} />

      <Text style={{ color: emailTheme.muted, fontSize: "12px", lineHeight: "20px" }}>
        If the button doesn't work, copy and paste this link:
      </Text>

      <Text style={{ fontSize: "12px", wordBreak: "break-all" }}>
        <a href={url} style={{ color: emailTheme.primary }}>
          {url}
        </a>
      </Text>

      <Text style={{ color: emailTheme.muted, fontSize: "12px", lineHeight: "20px" }}>
        If you didn't request a password reset, ignore this email.
        Your password will remain unchanged.
      </Text>
    </EmailLayout>
  );
}
