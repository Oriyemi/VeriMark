
import { Heading, Text } from "@react-email/components";

import { EmailLayout } from "../components/EmailLayout";
import { EmailButton } from "../components/EmailButton";
import { emailTheme } from "../components/theme";

type CompanyInvitationEmailProps = {
  contactName: string;
  companyName: string;
  invitationUrl: string;
};

export default function CompanyInvitationEmail({
  contactName,
  companyName,
  invitationUrl,
}: CompanyInvitationEmailProps) {
  return (
    <EmailLayout
      preview={`Your company, ${companyName}, has been approved on VeriMark.`}
    >
      <Heading
        style={{
          color: emailTheme.text,
          fontSize: "23px",
          lineHeight: "30px",
        }}
      >
        Your company has been approved!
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
        We are pleased to inform you that your company,{" "}
        <strong>{companyName}</strong>, has been approved for registration
        on VeriMark.
      </Text>

      <Text
        style={{
          color: emailTheme.text,
          fontSize: "14px",
          lineHeight: "23px",
        }}
      >
        To get started, use the secure invitation link below to create
        your company administrator account.
      </Text>

      <EmailButton href={invitationUrl}>
        Set up your company account
      </EmailButton>

      <Text
        style={{
          color: emailTheme.muted,
          fontSize: "12px",
          lineHeight: "20px",
          marginTop: "24px",
        }}
      >
        This invitation link expires after 7 days and can only be used once.
        If you did not submit this company application, please contact
        VeriMark Administration.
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
