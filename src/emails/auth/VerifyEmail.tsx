
import {
  Heading,
  Hr,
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

type VerifyEmailProps = {
  url: string;
};

export default function VerifyEmail({
  url,
}: VerifyEmailProps) {
  return (
    <EmailLayout preview="Verify your email address to get started with VeriMark.">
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
        Account verification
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
        Let's make it official.
      </Heading>

      <Text
        style={{
          color: emailTheme.muted,
          fontFamily: emailFont,
          fontSize: "14px",
          lineHeight: "24px",
          margin: "0 0 16px",
        }}
      >
        Welcome to VeriMark. We're glad to have you on board.
      </Text>

      <Text
        style={{
          color: emailTheme.text,
          fontFamily: emailFont,
          fontSize: "14px",
          lineHeight: "24px",
          margin: "0 0 25px",
        }}
      >
        Before you get started, please confirm that this email
        address belongs to you. Simply use the button below
        to verify your account.
      </Text>

      <EmailButton href={url}>
        Verify my email address
      </EmailButton>

      <Section
        style={{
          backgroundColor: emailTheme.background,
          border: `1px solid ${emailTheme.border}`,
          borderRadius: "10px",
          padding: "17px 18px",
          margin: "26px 0 0",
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
          Having trouble with the button?
        </Text>

        <Text
          style={{
            color: emailTheme.muted,
            fontFamily: emailFont,
            fontSize: "12px",
            lineHeight: "20px",
            margin: "0 0 10px",
          }}
        >
          Copy and paste this link into your browser:
        </Text>

        <Text
          style={{
            fontFamily: emailFont,
            fontSize: "12px",
            lineHeight: "20px",
            margin: 0,
            wordBreak: "break-all" as const,
          }}
        >
          <a
            href={url}
            style={{
              color: emailTheme.primary,
              textDecoration: "underline",
            }}
          >
            {url}
          </a>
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
          margin: "0 0 12px",
        }}
      >
        If you didn't create a VeriMark account, you can safely
        ignore this email. No further action is required.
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
