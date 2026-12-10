
import Link from "next/link";
import type { ReactNode } from "react";

interface AuthLayoutProps {
  children: ReactNode;
  footer: ReactNode;
}

export default function AuthLayout({
  children,
  footer,
}: AuthLayoutProps) {
  return (
    <main className="min-h-screen bg-[#F4F6FA] flex flex-col items-center justify-center px-5 py-12">
      {/* Logo */}
      <Link href="/" className="flex items-center gap-2 mb-7">
        <span className="flex h-7 w-7 items-center justify-center rounded-md bg-[#315CF5] text-white">
          <svg
            width="17"
            height="17"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="3"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="m5 12 4 4L19 6" />
          </svg>
        </span>
        <span className="text-sm font-bold tracking-tight text-[#172033]">
          VeriMark
        </span>
      </Link>

      {/* Form card */}
      <section className="w-full max-w-[420px] rounded-xl border border-[#E9ECF2] bg-white p-7 shadow-sm sm:p-8">
        {children}
      </section>

      {/* Footer */}
      <div className="mt-6 text-center text-xs text-[#7B8494]">
        {footer}
      </div>
    </main>
  );
}

export function GoogleButton({
  onClick,
  loading,
}: {
  onClick: () => void;
  loading: boolean;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={loading}
      className="flex w-full items-center justify-center gap-3 rounded-md border border-[#E1E5EC] bg-white px-4 py-3 text-sm font-medium text-[#273247] transition hover:bg-[#F8FAFC] disabled:opacity-50"
    >
      <svg width="18" height="18" viewBox="0 0 48 48">
        <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5Z"/>
        <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.76 7.18l7.73 6C44.42 38.08 46.98 31.93 46.98 24.55Z"/>
        <path fill="#FBBC05" d="M10.53 28.59A14.4 14.4 0 0 1 9.75 24c0-1.59.27-3.12.76-4.59l-7.98-6.19A23.9 23.9 0 0 0 0 24c0 3.88.93 7.56 2.56 10.78l7.97-6.19Z"/>
        <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.91-5.8l-7.73-6c-2.14 1.45-4.88 2.3-8.18 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.97 6.19C6.51 42.62 14.62 48 24 48Z"/>
      </svg>
      {loading ? "Please wait..." : "Continue with Google"}
    </button>
  );
}
