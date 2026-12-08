
import { Heading, Text } from "@react-email/components";

import { EmailLayout } from "../components/EmailLayout";
import { emailTheme } from "../components/theme";

type OtpEmailProps = {
  otp: string;
  purpose?: string;
  expirationMinutes?: number;
};

export default function OtpEmail({
  otp,
  purpose = "verify your email address",
  expirationMinutes = 10,
}: OtpEmailProps) {
  return (
    <EmailLayout preview="Your VeriMark verification code.">
      <Text style={{ color: emailTheme.muted, fontSize: "11px" }}>
        SECURITY VERIFICATION
      </Text>

      <Heading style={{ color: emailTheme.text, fontSize: "23px" }}>
        Your verification code
      </Heading>

      <Text style={{ color: emailTheme.muted, fontSize: "14px", lineHeight: "23px" }}>
        Use the code below to {purpose}.
      </Text>

      <SectionCode otp={otp} />

      <Text style={{ color: emailTheme.muted, fontSize: "12px", lineHeight: "20px", marginTop: "22px" }}>
        This code expires in {expirationMinutes} minutes.
        Never share this code with anyone.
      </Text>

      <Text style={{ color: emailTheme.muted, fontSize: "12px" }}>
        If you didn't request this code, you can ignore this email.
      </Text>
    </EmailLayout>
  );
}

function SectionCode({ otp }: { otp: string }) {
  return (
    <div
      style={{
        backgroundColor: "#EEF2FF",
        borderRadius: "8px",
        padding: "18px",
        textAlign: "center",
        margin: "24px 0",
      }}
    >
      <span
        style={{
          color: emailTheme.primary,
          fontSize: "30px",
          fontWeight: "700",
          letterSpacing: "8px",
        }}
      >
        {otp}
      </span>
    </div>
  );
}
