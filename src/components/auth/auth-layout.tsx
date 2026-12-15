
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
    <main className="relative flex min-h-dvh flex-col items-center justify-center overflow-hidden bg-[#FBE9CF] px-5 py-12 font-[Helvetica,Arial,sans-serif]">
      {/* Background decoration */}
      <div className="pointer-events-none absolute -left-32 -top-32 h-80 w-80 rounded-full border border-[#40233D]/10" />
      <div className="pointer-events-none absolute -bottom-40 -right-32 h-96 w-96 rounded-full border border-[#40233D]/10" />

      {/* Brand */}
      <Link
        href="/"
        className="relative mb-8 flex items-center gap-3"
      >
        <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#40233D] text-[#FBE9CF]">
          <svg
            width="21"
            height="21"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="m5 12 4 4L19 6" />
          </svg>
        </span>

        <span className="text-lg font-bold tracking-tight text-[#40233D]">
          VeriMark
        </span>
      </Link>

      {/* Form card */}
      <section className="relative w-full max-w-[440px] rounded-2xl border border-[#E9D7C2] bg-[#FFF9EF] p-6 shadow-[0_12px_40px_rgba(64,35,61,0.07)] sm:p-9">
        {children}
      </section>

      {/* Footer */}
      <div className="relative mt-7 max-w-[440px] text-center text-xs leading-6 text-[#806D7A]">
        {footer}
      </div>

      {/* Brand footer */}
      <p className="relative mt-8 text-[10px] font-semibold tracking-[0.2em] text-[#A18D98]">
        AUTHENTICITY YOU CAN TRUST
      </p>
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
      className="flex w-full items-center justify-center gap-3 rounded-xl border border-[#E9D7C2] bg-white px-4 py-3.5 text-sm font-semibold text-[#40233D] transition hover:border-[#40233D]/30 hover:bg-[#FBE9CF]/40 disabled:cursor-not-allowed disabled:opacity-50"
    >
      <svg width="18" height="18" viewBox="0 0 48 48">
        <path
          fill="#EA4335"
          d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5Z"
        />
        <path
          fill="#4285F4"
          d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.76 7.18l7.73 6C44.42 38.08 46.98 31.93 46.98 24.55Z"
        />
        <path
          fill="#FBBC05"
          d="M10.53 28.59A14.4 14.4 0 0 1 9.75 24c0-1.59.27-3.12.76-4.59l-7.98-6.19A23.9 23.9 0 0 0 0 24c0 3.88.93 7.56 2.56 10.78l7.97-6.19Z"
        />
        <path
          fill="#34A853"
          d="M24 48c6.48 0 11.93-2.13 15.91-5.8l-7.73-6c-2.14 1.45-4.88 2.3-8.18 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.97 6.19C6.51 42.62 14.62 48 24 48Z"
        />
      </svg>

      {loading ? "Please wait..." : "Continue with Google"}
    </button>
  );
}
