
import {
  Heading,
  Hr,
  Text,
} from "@react-email/components";

import { EmailLayout } from "../components/EmailLayout";
import { EmailButton } from "../components/EmailButton";
import { emailTheme } from "../components/theme";

type VerifyEmailProps = {
  url: string;
};

export default function VerifyEmail({
  url,
}: VerifyEmailProps) {
  return (
    <EmailLayout preview="Verify your email address to get started with VeriMark.">
      <Text style={{ color: emailTheme.muted, fontSize: "11px" }}>
        ACCOUNT VERIFICATION
      </Text>

      <Heading
        style={{
          color: emailTheme.text,
          fontSize: "23px",
          lineHeight: "30px",
          margin: "0 0 12px",
        }}
      >
        Verify your email address
      </Heading>

      <Text style={{ color: emailTheme.muted, fontSize: "14px", lineHeight: "23px" }}>
        Welcome to VeriMark! We're glad to have you on board.
      </Text>

      <Text style={{ color: emailTheme.text, fontSize: "14px", lineHeight: "23px" }}>
        Please confirm that this email address belongs to you
        by clicking the button below.
      </Text>

      <EmailButton href={url}>
        Verify email address
      </EmailButton>

      <Hr style={{ borderColor: emailTheme.border, margin: "28px 0 20px" }} />

      <Text style={{ color: emailTheme.muted, fontSize: "12px", lineHeight: "20px" }}>
        If the button doesn't work, copy this link into your browser:
      </Text>

      <Text style={{ fontSize: "12px", wordBreak: "break-all" }}>
        <a href={url} style={{ color: emailTheme.primary }}>
          {url}
        </a>
      </Text>

      <Text style={{ color: emailTheme.muted, fontSize: "12px", lineHeight: "20px" }}>
        If you didn't create a VeriMark account, you can safely
        ignore this email.
      </Text>
    </EmailLayout>
  );
}
