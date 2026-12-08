
import { Heading, Text } from "@react-email/components";

import { EmailLayout } from "../components/EmailLayout";
import { EmailButton } from "../components/EmailButton";
import { emailTheme } from "../components/theme";

type MagicLinkEmailProps = {
  url: string;
};

export default function MagicLinkEmail({
  url,
}: MagicLinkEmailProps) {
  return (
    <EmailLayout preview="Your secure VeriMark sign-in link.">
      <Text style={{ color: emailTheme.muted, fontSize: "11px" }}>
        SECURE SIGN IN
      </Text>

      <Heading style={{ color: emailTheme.text, fontSize: "23px" }}>
        Sign in to VeriMark
      </Heading>

      <Text style={{ color: emailTheme.muted, fontSize: "14px", lineHeight: "23px" }}>
        You requested a secure sign-in link for your VeriMark account.
        Click below to continue.
      </Text>

      <EmailButton href={url}>
        Sign in to VeriMark
      </EmailButton>

      <Text style={{ color: emailTheme.muted, fontSize: "12px", lineHeight: "20px", marginTop: "24px" }}>
        This link is intended for you. Do not share it with anyone.
        If you didn't request it, ignore this email.
      </Text>

      <Text style={{ fontSize: "12px", wordBreak: "break-all" }}>
        <a href={url} style={{ color: emailTheme.primary }}>
          {url}
        </a>
      </Text>
    </EmailLayout>
  );
}
