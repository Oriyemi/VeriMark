
import {
  Body,
  Container,
  Head,
  Html,
  Preview,
  Section,
  Text,
  Hr,
} from "@react-email/components";

import type { ReactNode } from "react";
import {
  emailTheme,
  emailFont,
  emailDisplayFont,
  emailBrand,
} from "./theme";

type EmailLayoutProps = {
  preview: string;
  children: ReactNode;
};

export function EmailLayout({
  preview,
  children,
}: EmailLayoutProps) {
  return (
    <Html lang="en">
      <Head />

      <Preview>{preview}</Preview>

      <Body
        style={{
          backgroundColor: emailTheme.background,
          fontFamily: emailFont,
          margin: 0,
          padding: "40px 16px",
        }}
      >
        <Container
          style={{
            maxWidth: "520px",
            width: "100%",
            margin: "0 auto",
          }}
        >
          {/* Brand header */}
          <Section
            style={{
              textAlign: "center",
              padding: "8px 0 30px",
            }}
          >
            <table
              align="center"
              cellPadding="0"
              cellSpacing="0"
              role="presentation"
            >
              <tbody>
                <tr>
                  <td
                    style={{
                      width: "38px",
                      height: "38px",
                      backgroundColor: emailTheme.primary,
                      borderRadius: "11px",
                      color: emailTheme.white,
                      fontSize: "21px",
                      fontWeight: "bold",
                      textAlign: "center",
                      verticalAlign: "middle",
                    }}
                  >
                    V
                  </td>

                  <td
                    style={{
                      paddingLeft: "11px",
                      color: emailTheme.text,
                      fontFamily: emailDisplayFont,
                      fontSize: "25px",
                      fontWeight: "bold",
                      letterSpacing: "-0.8px",
                      verticalAlign: "middle",
                    }}
                  >
                    {emailBrand.name}
                  </td>
                </tr>
              </tbody>
            </table>

            <Text
              style={{
                color: emailTheme.muted,
                fontSize: "10px",
                fontWeight: "bold",
                letterSpacing: "2px",
                textTransform: "uppercase",
                margin: "12px 0 0",
              }}
            >
              {emailBrand.tagline}
            </Text>
          </Section>

          {/* Main email content */}
          <Section
            style={{
              backgroundColor: emailTheme.surface,
              border: `1px solid ${emailTheme.border}`,
              borderRadius: "16px",
              padding: "40px 32px",
            }}
          >
            <Section
              style={{
                width: "42px",
                height: "4px",
                backgroundColor: emailTheme.accent,
                borderRadius: "10px",
                margin: "0 0 25px",
              }}
            />

            {children}
          </Section>

          {/* Footer */}
          <Section
            style={{
              padding: "28px 16px 12px",
              textAlign: "center",
            }}
          >
            <Hr
              style={{
                borderColor: emailTheme.border,
                borderWidth: "1px 0 0",
                margin: "0 0 22px",
              }}
            />

            <Text
              style={{
                color: emailTheme.text,
                fontSize: "12px",
                fontWeight: "bold",
                margin: "0 0 8px",
              }}
            >
              {emailBrand.sender}
            </Text>

            <Text
              style={{
                color: emailTheme.muted,
                fontSize: "11px",
                lineHeight: "19px",
                margin: "0 0 12px",
              }}
            >
              This is an automated message from VeriMark.
              Please do not reply directly to this email.
            </Text>

            <Text
              style={{
                color: emailTheme.subtle,
                fontSize: "10px",
                lineHeight: "17px",
                margin: 0,
              }}
            >
              © {new Date().getFullYear()} {emailBrand.name}.
              All rights reserved.
            </Text>
          </Section>
        </Container>
      </Body>
    </Html>
  );
}
