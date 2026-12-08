
import { Heading, Text } from "@react-email/components";

import { EmailLayout } from "../components/EmailLayout";
import { EmailButton } from "../components/EmailButton";
import { emailTheme } from "../components/theme";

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
      <Heading
        style={{
          color: emailTheme.text,
          fontSize: "23px",
          lineHeight: "30px",
        }}
      >
        Welcome to VeriMark{name ? `, ${name}` : ""}!
      </Heading>

      <Text style={{ color: emailTheme.muted, fontSize: "14px", lineHeight: "23px" }}>
        Your account is ready. We're happy to have you with us.
      </Text>

      <Text style={{ color: emailTheme.text, fontSize: "14px", lineHeight: "23px" }}>
        You can now access your VeriMark dashboard and start
        managing your product verification activities.
      </Text>

      <EmailButton href={dashboardUrl}>
        Go to dashboard
      </EmailButton>

      <Text style={{ color: emailTheme.muted, fontSize: "12px", lineHeight: "20px", marginTop: "24px" }}>
        Thank you for choosing VeriMark.
      </Text>
    </EmailLayout>
  );
}
