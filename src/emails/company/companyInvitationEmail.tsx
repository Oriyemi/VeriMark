
import {
  Heading,
  Text,
  Section,
  Hr,
} from "@react-email/components";

import { EmailLayout } from "../components/EmailLayout";
import { EmailButton } from "../components/EmailButton";
import {
  emailTheme,
  emailFont,
  emailDisplayFont,
} from "../components/theme";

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
        Company approval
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
        Welcome to VeriMark.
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
        We are pleased to let you know that your company,
        {" "}<strong>{companyName}</strong>, has been approved for
        registration on VeriMark. We're delighted to welcome your
        business to the platform.
      </Text>

      {/* Approval notice */}
      <Section
        style={{
          backgroundColor: "#FBE9CF",
          border: `1px solid ${emailTheme.border}`,
          borderRadius: "12px",
          padding: "20px",
          margin: "0 0 24px",
        }}
      >
        <Text
          style={{
            color: emailTheme.accent,
            fontFamily: emailFont,
            fontSize: "10px",
            fontWeight: "700",
            letterSpacing: "1.5px",
            textTransform: "uppercase",
            margin: "0 0 9px",
          }}
        >
          Application status
        </Text>

        <Text
          style={{
            color: emailTheme.primary,
            fontFamily: emailDisplayFont,
            fontSize: "21px",
            fontWeight: "bold",
            lineHeight: "28px",
            margin: "0 0 8px",
          }}
        >
          Your company is approved.
        </Text>

        <Text
          style={{
            color: emailTheme.muted,
            fontFamily: emailFont,
            fontSize: "12px",
            lineHeight: "20px",
            margin: 0,
          }}
        >
          {companyName} is now approved for registration on VeriMark.
          Your next step is to set up your company administrator account.
        </Text>
      </Section>

      <Text
        style={{
          color: emailTheme.text,
          fontFamily: emailFont,
          fontSize: "14px",
          lineHeight: "24px",
          margin: "0 0 20px",
        }}
      >
        Use the secure invitation link below to create your company
        administrator account and get started.
      </Text>

      <EmailButton href={invitationUrl}>
        Set up your company account
      </EmailButton>

      {/* Invitation security */}
      <Section
        style={{
          backgroundColor: "#FFF0E8",
          borderRadius: "10px",
          padding: "16px 18px",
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
          Important invitation details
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
          This invitation link expires after 7 days and can only be
          used once. If you did not submit this company application,
          please contact VeriMark Administration.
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
          margin: 0,
        }}
      >
        Thank you for choosing VeriMark. We look forward to having
        your company on the platform.
      </Text>

      <Text
        style={{
          color: emailTheme.primary,
          fontFamily: emailFont,
          fontSize: "12px",
          fontWeight: "700",
          margin: "12px 0 0",
        }}
      >
        VeriMark Administration
      </Text>
    </EmailLayout>
  );
}
