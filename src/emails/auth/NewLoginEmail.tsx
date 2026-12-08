
import { Heading, Text } from "@react-email/components";

import { EmailLayout } from "../components/EmailLayout";
import { emailTheme } from "../components/theme";

type NewLoginEmailProps = {
  date: string;
  device?: string;
  location?: string;
  securityUrl?: string;
};

export default function NewLoginEmail({
  date,
  device = "Unknown device",
  location = "Unknown location",
  securityUrl,
}: NewLoginEmailProps) {
  return (
    <EmailLayout preview="A new sign-in was detected on your VeriMark account.">
      <Text style={{ color: emailTheme.muted, fontSize: "11px" }}>
        ACCOUNT SECURITY
      </Text>

      <Heading style={{ color: emailTheme.text, fontSize: "23px" }}>
        New login detected
      </Heading>

      <Text style={{ color: emailTheme.muted, fontSize: "14px", lineHeight: "23px" }}>
        We detected a new sign-in to your VeriMark account.
      </Text>

      <div
        style={{
          backgroundColor: emailTheme.background,
          padding: "18px",
          borderRadius: "8px",
          margin: "20px 0",
        }}
      >
        <Text style={{ color: emailTheme.muted, fontSize: "12px" }}>
          Date and time
        </Text>
        <Text style={{ color: emailTheme.text, fontSize: "14px" }}>
          {date}
        </Text>

        <Text style={{ color: emailTheme.muted, fontSize: "12px" }}>
          Device
        </Text>
        <Text style={{ color: emailTheme.text, fontSize: "14px" }}>
          {device}
        </Text>

        <Text style={{ color: emailTheme.muted, fontSize: "12px" }}>
          Location
        </Text>
        <Text style={{ color: emailTheme.text, fontSize: "14px" }}>
          {location}
        </Text>
      </div>

      <Text style={{ color: emailTheme.text, fontSize: "14px", lineHeight: "23px" }}>
        If this was you, no action is needed. If you don't
        recognize this activity, secure your account immediately.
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
