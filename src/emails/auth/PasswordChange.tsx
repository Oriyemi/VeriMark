
import { Heading, Text } from "@react-email/components";

import { EmailLayout } from "../components/EmailLayout";
import { emailTheme } from "../components/theme";

type PasswordChangeProps = {
  date: string;
  securityUrl?: string;
};

export default function PasswordChange({
  date,
  securityUrl,
}: PasswordChangeProps) {
  return (
    <EmailLayout preview="Your VeriMark password has been changed.">
      <Text style={{ color: emailTheme.muted, fontSize: "11px" }}>
        ACCOUNT SECURITY
      </Text>

      <Heading style={{ color: emailTheme.text, fontSize: "23px" }}>
        Password changed successfully
      </Heading>

      <Text style={{ color: emailTheme.muted, fontSize: "14px", lineHeight: "23px" }}>
        Your VeriMark account password was successfully changed.
      </Text>

      <div
        style={{
          backgroundColor: "#ECFDF5",
          borderRadius: "8px",
          padding: "16px",
          margin: "22px 0",
        }}
      >
        <Text style={{ color: emailTheme.success, fontSize: "14px", fontWeight: "600", margin: 0 }}>
          Your password has been updated.
        </Text>
      </div>

      <Text style={{ color: emailTheme.text, fontSize: "14px" }}>
        Date and time: {date}
      </Text>

      <Text style={{ color: emailTheme.muted, fontSize: "13px", lineHeight: "22px" }}>
        If you didn't make this change, contact your support
        team and secure your account immediately.
      </Text>

      {securityUrl && (
        <a
          href={securityUrl}
          style={{
            color: emailTheme.primary,
            fontSize: "14px",
            fontWeight: "600",
          }}
        >
          Review account security
        </a>
      )}
    </EmailLayout>
  );
}
