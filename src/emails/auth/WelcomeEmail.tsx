
import {
  Heading,
  Text,
  Section,
} from "@react-email/components";

import { EmailLayout } from "../components/EmailLayout";
import { EmailButton } from "../components/EmailButton";
import {
  emailTheme,
  emailFont,
  emailDisplayFont,
} from "../components/theme";

type WelcomeEmailProps = {
  name?: string;
  dashboardUrl: string;
};

export default function WelcomeEmail({
  name,
  dashboardUrl,
}: WelcomeEmailProps) {
  return (
    <EmailLayout preview="Welcome to VeriMark. Your account is ready.">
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
        Welcome aboard
      </Text>

      <Heading
        style={{
          color: emailTheme.primary,
          fontFamily: emailDisplayFont,
          fontSize: "31px",
          lineHeight: "39px",
          fontWeight: "bold",
          letterSpacing: "-0.7px",
          margin: "0 0 18px",
        }}
      >
        Welcome to VeriMark{name ? `, ${name}` : ""}.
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
        Your account is ready, and we're glad to have you
        with us.
      </Text>

      <Text
        style={{
          color: emailTheme.text,
          fontFamily: emailFont,
          fontSize: "14px",
          lineHeight: "24px",
          margin: "0 0 24px",
        }}
      >
        You can now access your VeriMark dashboard and begin
        managing your product verification activities.
      </Text>

      <Section
        style={{
          backgroundColor: emailTheme.background,
          border: `1px solid ${emailTheme.border}`,
          borderRadius: "11px",
          padding: "19px 20px",
          margin: "0 0 26px",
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
          A more trusted way forward.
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
          Your VeriMark account gives you access to the tools
          and features available to your account.
        </Text>
      </Section>

      <EmailButton href={dashboardUrl}>
        Go to your dashboard
      </EmailButton>

      <Text
        style={{
          color: emailTheme.muted,
          fontFamily: emailFont,
          fontSize: "12px",
          lineHeight: "20px",
          margin: "26px 0 0",
        }}
      >
        Thank you for choosing VeriMark. We look forward to
        being part of your journey.
      </Text>

      <Text
        style={{
          color: emailTheme.primary,
          fontFamily: emailFont,
          fontSize: "12px",
          fontWeight: "700",
          margin: "14px 0 0",
        }}
      >
        VeriMark Administration
      </Text>
    </EmailLayout>
  );
}
