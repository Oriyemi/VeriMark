
import type { ReactNode } from "react";
import { Button } from "@react-email/components";
import { emailTheme } from "./theme";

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
        backgroundColor: emailTheme.primary,
        color: emailTheme.white,
        borderRadius: "7px",
        padding: "14px 24px",
        fontSize: "14px",
        fontWeight: "600",
        textAlign: "center",
        display: "block",
      }}
    >
      {children}
    </Button>
  );
}
