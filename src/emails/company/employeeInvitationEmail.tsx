
import {
  Heading,
  Text,
  Section,
  Hr,
} from "@react-email/components";

import { EmailLayout } from "../components/EmailLayout";
import { EmailButton } from "../components/EmailButton";
import { emailTheme, emailFont, emailDisplayFont } from "../components/theme";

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
  const formattedRole = role === "manager" ? "Manager" : "Employee";

  return (
    <EmailLayout
      preview={`You have been invited to join ${companyName} on VeriMark.`}
    >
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
        Company invitation
      </Text>

      <Heading
        style={{
          color: emailTheme.text,
          fontFamily: emailDisplayFont,
          fontSize: "30px",
          fontWeight: "bold",
          lineHeight: "38px",
          letterSpacing: "-0.8px",
          margin: "0 0 20px",
        }}
      >
        You're invited to join the team.
      </Heading>

      <Text
        style={{
          color: emailTheme.muted,
          fontFamily: emailFont,
          fontSize: "14px",
          lineHeight: "24px",
          margin: "0 0 18px",
        }}
      >
        Hello {contactName},
      </Text>

      <Text
        style={{
          color: emailTheme.text,
          fontFamily: emailFont,
          fontSize: "14px",
          lineHeight: "24px",
          margin: "0 0 22px",
        }}
      >
        You've been invited to become part of{" "}
        <strong>{companyName}</strong> on VeriMark. We're glad to have
        you join the team.
      </Text>

      {/* Invitation details */}
      <Section
        style={{
          backgroundColor: emailTheme.background,
          border: `1px solid ${emailTheme.border}`,
          borderRadius: "11px",
          padding: "18px 20px",
          margin: "0 0 24px",
        }}
      >
        <Text
          style={{
            color: emailTheme.muted,
            fontFamily: emailFont,
            fontSize: "10px",
            fontWeight: "700",
            letterSpacing: "1.5px",
            textTransform: "uppercase",
            margin: "0 0 7px",
          }}
        >
          Your invitation
        </Text>

        <Text
          style={{
            color: emailTheme.text,
            fontFamily: emailDisplayFont,
            fontSize: "20px",
            fontWeight: "bold",
            lineHeight: "27px",
            margin: "0 0 13px",
          }}
        >
          {companyName}
        </Text>

        <Hr
          style={{
            borderColor: emailTheme.border,
            borderWidth: "1px 0 0",
            margin: "0 0 13px",
          }}
        />

        <Text
          style={{
            color: emailTheme.muted,
            fontFamily: emailFont,
            fontSize: "11px",
            margin: "0 0 5px",
          }}
        >
          Assigned role
        </Text>

        <Text
          style={{
            color: emailTheme.primary,
            fontFamily: emailFont,
            fontSize: "13px",
            fontWeight: "700",
            margin: 0,
          }}
        >
          {formattedRole}
        </Text>
      </Section>

      <Text
        style={{
          color: emailTheme.text,
          fontFamily: emailFont,
          fontSize: "14px",
          lineHeight: "24px",
          margin: "0 0 22px",
        }}
      >
        Accept your invitation using the secure link below to join
        the company team.
      </Text>

      <EmailButton href={invitationUrl}>
        Accept company invitation
      </EmailButton>

      {/* Security information */}
      <Section
        style={{
          backgroundColor: "#FFF0E8",
          borderRadius: "10px",
          padding: "15px 17px",
          margin: "25px 0 0",
        }}
      >
        <Text
          style={{
            color: emailTheme.text,
            fontFamily: emailFont,
            fontSize: "11px",
            fontWeight: "700",
            margin: "0 0 7px",
          }}
        >
          A note about your invitation
        </Text>

        <Text
          style={{
            color: emailTheme.muted,
            fontFamily: emailFont,
            fontSize: "11px",
            lineHeight: "19px",
            margin: 0,
          }}
        >
          This invitation expires after 7 days and can only be used
          once. It must be accepted using the email address to which
          it was sent. If you weren't expecting this invitation,
          you can safely ignore this email.
        </Text>
      </Section>

      <Text
        style={{
          color: emailTheme.muted,
          fontFamily: emailFont,
          fontSize: "12px",
          lineHeight: "20px",
          margin: "24px 0 0",
        }}
      >
        We look forward to having you on the team.
      </Text>
    </EmailLayout>
  );
}
