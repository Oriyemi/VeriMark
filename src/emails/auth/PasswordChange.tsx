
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
          fontSize: "29px",
          lineHeight: "38px",
          fontWeight: "bold",
          letterSpacing: "-0.6px",
          margin: "0 0 18px",
        }}
      >
        Your password has changed.
      </Heading>

      <Text
        style={{
          color: emailTheme.muted,
          fontFamily: emailFont,
          fontSize: "14px",
          lineHeight: "24px",
          margin: "0 0 22px",
        }}
      >
        The password associated with your VeriMark account
        was successfully updated.
      </Text>

      {/* Confirmation */}
      <Section
        style={{
          backgroundColor: emailTheme.background,
          border: `1px solid ${emailTheme.border}`,
          borderLeft: `4px solid ${emailTheme.primary}`,
          borderRadius: "10px",
          padding: "17px 18px",
          margin: "0 0 24px",
        }}
      >
        <Text
          style={{
            color: emailTheme.primary,
            fontFamily: emailFont,
            fontSize: "13px",
            fontWeight: "700",
            margin: "0 0 5px",
          }}
        >
          Password updated successfully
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
          Your new password is now active for your account.
        </Text>
      </Section>

      {/* Activity details */}
      <Text
        style={{
          color: emailTheme.muted,
          fontFamily: emailFont,
          fontSize: "10px",
          fontWeight: "700",
          letterSpacing: "1.2px",
          textTransform: "uppercase",
          margin: "0 0 7px",
        }}
      >
        Change details
      </Text>

      <Text
        style={{
          color: emailTheme.text,
          fontFamily: emailFont,
          fontSize: "13px",
          lineHeight: "22px",
          margin: "0 0 22px",
        }}
      >
        Date and time: <strong>{date}</strong>
      </Text>

      {/* Security warning */}
      <Section
        style={{
          backgroundColor: "#FFF0E8",
          borderRadius: "10px",
          padding: "17px 18px",
          margin: "0 0 24px",
        }}
      >
        <Text
          style={{
            color: emailTheme.accent,
            fontFamily: emailFont,
            fontSize: "12px",
            fontWeight: "700",
            margin: "0 0 7px",
          }}
        >
          Wasn't you?
        </Text>

        <Text
          style={{
            color: emailTheme.muted,
            fontFamily: emailFont,
            fontSize: "12px",
            lineHeight: "21px",
            margin: 0,
          }}
        >
          If you didn't make this change, take action immediately
          to secure your account. Review your account security
          and contact VeriMark support.
        </Text>
      </Section>

      {securityUrl && (
        <EmailButton href={securityUrl}>
          Review account security
        </EmailButton>
      )}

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
          margin: "0 0 10px",
        }}
      >
        Keeping your account secure helps protect your VeriMark
        activity.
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
