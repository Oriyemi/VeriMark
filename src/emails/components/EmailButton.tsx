
import type { ReactNode } from "react";
import { Button } from "@react-email/components";
import { emailTheme, emailFont } from "./theme";

type EmailButtonProps = {
  href: string;
  children: ReactNode;
};

export function EmailButton({
  href,
  children,
}: EmailButtonProps) {
  return (
    <Button
      href={href}
      style={{
        backgroundColor: emailTheme.accent,
        color: emailTheme.white,
        borderRadius: "9px",
        padding: "15px 28px",
        fontFamily: emailFont,
        fontSize: "13px",
        fontWeight: "700",
        letterSpacing: "0.3px",
        textAlign: "center",
        textDecoration: "none",
        display: "block",
        lineHeight: "20px",
      }}
    >
      {children}
    </Button>
  );
}
