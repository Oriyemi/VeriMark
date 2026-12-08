
import {
  Body,
  Container,
  Head,
  Html,
  Preview,
  Section,
  Text,
} from "@react-email/components";

import type { ReactNode } from "react";
import { emailTheme, emailFont } from "./theme";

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
            maxWidth: "480px",
            margin: "0 auto",
          }}
        >
          <Section
            style={{
              textAlign: "center",
              padding: "8px 0 28px",
            }}
          >
            <table
              align="center"
              cellPadding="0"
              cellSpacing="0"
            >
              <tbody>
                <tr>
                  <td
                    style={{
                      width: "28px",
                      height: "28px",
                      backgroundColor: emailTheme.primary,
                      borderRadius: "7px",
                      color: emailTheme.white,
                      fontSize: "18px",
                      fontWeight: "bold",
                      textAlign: "center",
                    }}
                  >
                    ✓
                  </td>

                  <td
                    style={{
                      paddingLeft: "9px",
                      color: emailTheme.text,
                      fontSize: "17px",
                      fontWeight: "700",
                    }}
                  >
                    VeriMark
                  </td>
                </tr>
              </tbody>
            </table>
          </Section>

          <Section
            style={{
              backgroundColor: emailTheme.white,
              border: `1px solid ${emailTheme.border}`,
              borderRadius: "12px",
              padding: "36px 30px",
            }}
          >
            {children}
          </Section>

          <Section
            style={{
              textAlign: "center",
              padding: "24px 12px",
            }}
          >
            <Text
              style={{
                color: emailTheme.muted,
                fontSize: "12px",
                lineHeight: "20px",
                margin: "0 0 8px",
              }}
            >
              This is an automated email from VeriMark.
              Please do not reply to this message.
            </Text>

            <Text
              style={{
                color: emailTheme.muted,
                fontSize: "12px",
                margin: 0,
              }}
            >
              © {new Date().getFullYear()} VeriMark.
              All rights reserved.
            </Text>
          </Section>
        </Container>
      </Body>
    </Html>
  );
}
