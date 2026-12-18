
import type { Metadata, Viewport } from "next";
import { Fraunces } from "next/font/google";
import "./globals.css";

// Fallback only: used wherever APOC Revelations IT isn't available
const fallbackDisplay = Fraunces({
  subsets: ["latin"],
  style: ["italic"],
  weight: ["900"],
  variable: "--font-fallback-display",
  display: "swap",
});

export const metadata: Metadata = {
  title: "VeriMark",
  description: "Verify the authenticity of what you buy in minutes",
};

export const viewport: Viewport = {
  themeColor: "#40233D",
  width: "device-width",
  initialScale: 1,
  userScalable: true,
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={fallbackDisplay.variable}>
      <body className="bg-plum font-sans text-cream antialiased">
        {children}
      </body>
    </html>
  );
}
