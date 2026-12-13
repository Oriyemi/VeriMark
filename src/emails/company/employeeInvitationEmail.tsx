import { Heading, Text } from "@react-email/components";

import { EmailLayout } from "../components/EmailLayout";
import { EmailButton } from "../components/EmailButton";
import { emailTheme } from "../components/theme";

type EmployeeInvitationEmailProps = {
  contactName: string;
  companyName: string;
  role: "manager" | "employee";
  invitationUrl: string;
};

export default function EmployeeInvitationEmail({
  contactName,
  companyName,
  role,
  invitationUrl,
}: EmployeeInvitationEmailProps) {
  return (
    <EmailLayout
      preview={`You have been invited to join ${companyName} on VeriMark.`}
    >
      <Heading
        style={{
          color: emailTheme.text,
          fontSize: "23px",
          lineHeight: "30px",
        }}
      >
        You have been invited to join a company!
      </Heading>

      <Text
        style={{
          color: emailTheme.muted,
          fontSize: "14px",
          lineHeight: "23px",
        }}
      >
        Hello {contactName},
      </Text>

      <Text
        style={{
          color: emailTheme.text,
          fontSize: "14px",
          lineHeight: "23px",
        }}
      >
        You have been invited to join <strong>{companyName}</strong> on
        VeriMark as a <strong>{role}</strong>.
      </Text>

      <Text
        style={{
          color: emailTheme.text,
          fontSize: "14px",
          lineHeight: "23px",
        }}
      >
        Accept the invitation using the secure link below to join the
        company team.
      </Text>

      <EmailButton href={invitationUrl}>
        Accept company invitation
      </EmailButton>

      <Text
        style={{
          color: emailTheme.muted,
          fontSize: "12px",
          lineHeight: "20px",
          marginTop: "24px",
        }}
      >
        This invitation expires after 7 days and can only be used once.
        It can only be accepted using the email address to which it was
        sent. If you were not expecting this invitation, you can ignore
        this email.
      </Text>

      <Text
        style={{
          color: emailTheme.muted,
          fontSize: "12px",
          lineHeight: "20px",
        }}
      >
        VeriMark Administration
      </Text>
    </EmailLayout>
  );
}