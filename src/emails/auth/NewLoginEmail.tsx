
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
        A new sign-in was detected.
      </Heading>

      <Text
        style={{
          color: emailTheme.muted,
          fontFamily: emailFont,
          fontSize: "14px",
          lineHeight: "24px",
          margin: "0 0 23px",
        }}
      >
        We detected a new sign-in to your VeriMark account.
        Here are the details of the activity.
      </Text>

      {/* Login activity */}
      <Section
        style={{
          backgroundColor: emailTheme.background,
          border: `1px solid ${emailTheme.border}`,
          borderRadius: "11px",
          padding: "20px",
          margin: "0 0 24px",
        }}
      >
        <Text
          style={{
            color: emailTheme.primary,
            fontFamily: emailFont,
            fontSize: "10px",
            fontWeight: "700",
            letterSpacing: "1.4px",
            textTransform: "uppercase",
            margin: "0 0 18px",
          }}
        >
          Sign-in activity
        </Text>

        <Text
          style={{
            color: emailTheme.muted,
            fontFamily: emailFont,
            fontSize: "10px",
            fontWeight: "700",
            letterSpacing: "0.8px",
            textTransform: "uppercase",
            margin: "0 0 5px",
          }}
        >
          Date and time
        </Text>

        <Text
          style={{
            color: emailTheme.text,
            fontFamily: emailFont,
            fontSize: "13px",
            lineHeight: "21px",
            margin: "0 0 17px",
          }}
        >
          {date}
        </Text>

        <Hr
          style={{
            borderColor: emailTheme.border,
            borderWidth: "1px 0 0",
            margin: "0 0 17px",
          }}
        />

        <Text
          style={{
            color: emailTheme.muted,
            fontFamily: emailFont,
            fontSize: "10px",
            fontWeight: "700",
            letterSpacing: "0.8px",
            textTransform: "uppercase",
            margin: "0 0 5px",
          }}
        >
          Device
        </Text>

        <Text
          style={{
            color: emailTheme.text,
            fontFamily: emailFont,
            fontSize: "13px",
            lineHeight: "21px",
            margin: "0 0 17px",
          }}
        >
          {device}
        </Text>

        <Hr
          style={{
            borderColor: emailTheme.border,
            borderWidth: "1px 0 0",
            margin: "0 0 17px",
          }}
        />

        <Text
          style={{
            color: emailTheme.muted,
            fontFamily: emailFont,
            fontSize: "10px",
            fontWeight: "700",
            letterSpacing: "0.8px",
            textTransform: "uppercase",
            margin: "0 0 5px",
          }}
        >
          Location
        </Text>

        <Text
          style={{
            color: emailTheme.text,
            fontFamily: emailFont,
            fontSize: "13px",
            lineHeight: "21px",
            margin: 0,
          }}
        >
          {location}
        </Text>
      </Section>

      {/* Security guidance */}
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
            color: emailTheme.primary,
            fontFamily: emailFont,
            fontSize: "12px",
            fontWeight: "700",
            margin: "0 0 7px",
          }}
        >
          Was this you?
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
          If you recognize this activity, no action is needed.
          If you don't recognize it, secure your account
          immediately.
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
        This notification helps you stay informed about
        activity on your VeriMark account.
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
