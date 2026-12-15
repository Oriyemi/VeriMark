
import {
  Heading,
  Text,
  Section,
} from "@react-email/components";

import { EmailLayout } from "../components/EmailLayout";
import {
  emailTheme,
  emailFont,
  emailDisplayFont,
} from "../components/theme";

type CompanyRejectionEmailProps = {
  contactName: string;
  companyName: string;
};

export default function CompanyRejectionEmail({
  contactName,
  companyName,
}: CompanyRejectionEmailProps) {
  return (
    <EmailLayout
      preview={`An update regarding the ${companyName} company application.`}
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
        Application update
      </Text>

      <Heading
        style={{
          color: emailTheme.text,
          fontFamily: emailDisplayFont,
          fontSize: "29px",
          fontWeight: "bold",
          lineHeight: "38px",
          letterSpacing: "-0.7px",
          margin: "0 0 20px",
        }}
      >
        An update on your application.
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
          margin: "0 0 20px",
        }}
      >
        Thank you for taking the time to submit{" "}
        <strong>{companyName}</strong> for verification on VeriMark.
        We appreciate your interest in joining our platform.
      </Text>

      {/* Decision notice */}
      <Section
        style={{
          backgroundColor: "#FFF0E8",
          border: "1px solid #F3D5C9",
          borderRadius: "11px",
          padding: "18px 20px",
          margin: "0 0 23px",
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
          Application decision
        </Text>

        <Text
          style={{
            color: emailTheme.text,
            fontFamily: emailDisplayFont,
            fontSize: "19px",
            fontWeight: "bold",
            lineHeight: "26px",
            margin: "0 0 8px",
          }}
        >
          Application not approved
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
          After reviewing your submission, we regret to inform you
          that your company application has not been approved.
        </Text>
      </Section>

      <Text
        style={{
          color: emailTheme.text,
          fontFamily: emailFont,
          fontSize: "14px",
          lineHeight: "24px",
          margin: "0 0 18px",
        }}
      >
        If you require further clarification about this decision,
        please contact VeriMark Administration.
      </Text>

      <Text
        style={{
          color: emailTheme.text,
          fontFamily: emailFont,
          fontSize: "14px",
          lineHeight: "24px",
          margin: "0 0 4px",
        }}
      >
        Thank you for considering VeriMark.
      </Text>

      <Text
        style={{
          color: emailTheme.primary,
          fontFamily: emailFont,
          fontSize: "13px",
          fontWeight: "700",
          lineHeight: "22px",
          margin: "0 0 0",
        }}
      >
        VeriMark Administration
      </Text>
    </EmailLayout>
  );
}
