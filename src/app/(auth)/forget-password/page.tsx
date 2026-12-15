
"use client";

import { useState } from "react";
import Link from "next/link";
import {
  Mail,
  ShieldCheck,
  CheckCircle2,
  ArrowRight,
  LoaderCircle,
} from "lucide-react";
import AuthLayout from "@/components/auth/auth-layout";
import { authClient } from "@/lib/auth-client";

const inputClass =
  "w-full rounded-xl border border-[#E9D7C2] bg-white px-4 py-3.5 text-sm text-[#40233D] outline-none transition placeholder:text-[#B6A5AD] focus:border-[#FF5146] focus:ring-2 focus:ring-[#FF5146]/10";

export default function ForgetPasswordPage() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sent, setSent] = useState(false);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setLoading(true);

    const { error } = await authClient.requestPasswordReset({
      email,
      redirectTo: "/reset-password",
    });

    setLoading(false);

    if (error?.status === 429) {
      setError("Too many requests. Please wait a few minutes and try again.");
      return;
    }

    setSent(true);
  }

  return (
    <AuthLayout
      footer={
        <>
          Remembered your password?{" "}
          <Link
            href="/sign-in"
            className="font-bold text-[#FF5146] transition hover:text-[#40233D]"
          >
            Sign in
          </Link>
        </>
      }
    >
      {sent ? (
        <div className="space-y-6">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#40233D] text-[#FBE9CF]">
            <CheckCircle2 size={27} />
          </div>

          <div>
            <p className="mb-2 text-[10px] font-bold uppercase tracking-[0.2em] text-[#FF5146]">
              Password recovery
            </p>

            <h1 className="text-2xl font-bold tracking-tight text-[#40233D]">
              Check your email.
            </h1>

            <p className="mt-3 text-sm leading-6 text-[#806D7A]">
              If an account exists for{" "}
              <span className="break-all font-bold text-[#40233D]">
                {email}
              </span>
              , we've sent a link to reset your password.
            </p>
          </div>

          <div className="rounded-xl border border-[#E9D7C2] bg-[#FBE9CF]/60 p-4">
            <div className="flex items-start gap-3">
              <Mail
                size={19}
                className="mt-0.5 shrink-0 text-[#40233D]"
              />
              <p className="text-xs leading-5 text-[#806D7A]">
                Check your inbox and spam folder. Follow the link in the email
                to choose a new password.
              </p>
            </div>
          </div>

          <Link
            href="/sign-in"
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#FF5146] py-3.5 text-sm font-bold text-white transition hover:bg-[#E9433B]"
          >
            Back to sign in
            <ArrowRight size={17} />
          </Link>
        </div>
      ) : (
        <>
          <div className="mb-7">
            <div className="mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#40233D] text-[#FBE9CF]">
              <Mail size={25} />
            </div>

            <p className="mb-2 text-[10px] font-bold uppercase tracking-[0.2em] text-[#FF5146]">
              Account recovery
            </p>

            <h1 className="text-2xl font-bold tracking-tight text-[#40233D]">
              Reset your password.
            </h1>

            <p className="mt-2 text-sm leading-6 text-[#806D7A]">
              Forgot your password? Enter your email and we'll send you a link
              to create a new one.
            </p>
          </div>

          <div className="mb-6 flex items-start gap-3 rounded-xl border border-[#E9D7C2] bg-[#FBE9CF]/60 p-4">
            <ShieldCheck
              size={19}
              className="mt-0.5 shrink-0 text-[#40233D]"
            />
            <p className="text-xs leading-5 text-[#806D7A]">
              We'll only send a reset link if an account exists for the email
              address provided.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label
                htmlFor="email"
                className="mb-2 block text-xs font-bold text-[#40233D]"
              >
                Email address
              </label>

              <input
                id="email"
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@example.com"
                className={inputClass}
              />
            </div>

            {error && (
              <p
                role="alert"
                className="rounded-lg bg-[#FF5146]/10 p-3 text-sm text-[#C43D35]"
              >
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={loading}
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#FF5146] py-3.5 text-sm font-bold text-white transition hover:bg-[#E9433B] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? (
                <>
                  <LoaderCircle size={17} className="animate-spin" />
                  Sending reset link...
                </>
              ) : (
                <>
                  Send reset link
                  <ArrowRight size={17} />
                </>
              )}
            </button>
          </form>
        </>
      )}
    </AuthLayout>
  );
}
