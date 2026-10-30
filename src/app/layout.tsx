import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });

export const metadata: Metadata = {
  title: "VeriMark",
  description: "Verify the authenticity of what you buy in minutes",
};

export const viewport: Viewport = {
  themeColor: "#2B5CFF",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={inter.variable}>
      <body className="bg-neutral-200 font-sans antialiased">{children}</body>
    </html>
  );
}