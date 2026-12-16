
"use client";

import { useState } from "react";
import Link from "next/link";
import {
  CircleCheck,
  Eye,
  EyeOff,
  LoaderCircle,
  Mail,
  ShieldCheck,
} from "lucide-react";
import AuthLayout from "@/components/auth/auth-layout";
import { GoogleButton } from "@/components/google-button";
import { authClient } from "@/lib/auth-client";

const inputClass =
  "w-full rounded-xl border border-[#E9D7C2] bg-white px-4 py-3.5 text-sm text-[#40233D] outline-none transition placeholder:text-[#B6A5AD] focus:border-[#FF5146] focus:ring-2 focus:ring-[#FF5146]/10";

function getCallbackURL() {
  const params = new URLSearchParams(window.location.search);
  const callbackURL = params.get("callbackURL");

  if (
    callbackURL &&
    callbackURL.startsWith("/") &&
    !callbackURL.startsWith("//") &&
    !callbackURL.includes("\\")
  ) {
    return callbackURL;
  }

  return "/post-auth";
}

export default function SignUpPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const [error, setError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);
  const [resent, setResent] = useState(false);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);

    if (password.length < 8) {
      setError("Password must be at least 8 characters.");
      return;
    }

    setLoading(true);

    const callbackURL = getCallbackURL();

    const { error } = await authClient.signUp.email({
      name: email.split("@")[0],
      email,
      password,
      callbackURL,
    });

    setLoading(false);

    if (error) {
      if (error.status === 422 || error.code === "USER_ALREADY_EXISTS") {
        setError("An account with this email already exists. Try signing in.");
      } else if (error.status === 429) {
        setError("Too many attempts. Please wait a minute and try again.");
      } else if (error.status && error.status >= 500) {
        setError("Something went wrong on our end. Please try again later.");
      } else {
        setError(
          error.message || "Could not create your account. Please try again.",
        );
      }

      return;
    }

    setSubmitted(true);
  }

  async function handleResend() {
    setError(null);

    const callbackURL = getCallbackURL();

    const { error } = await authClient.sendVerificationEmail({
      email,
      callbackURL,
    });

    if (error) {
      setError(
        error.message || "Could not resend the email. Please try again later.",
      );
      return;
    }

    setResent(true);
  }

  function goToSignIn(e: React.MouseEvent<HTMLAnchorElement>) {
    const callbackURL = getCallbackURL();

    if (callbackURL !== "/") {
      e.preventDefault();

      window.location.href =
        `/sign-in?callbackURL=${encodeURIComponent(callbackURL)}`;
    }
  }

  return (
    <AuthLayout
      footer={
        <>
          Already have an account?{" "}
          <Link
            href="/sign-in"
            onClick={goToSignIn}
            className="font-bold text-[#FF5146] transition hover:text-[#40233D]"
          >
            Sign in
          </Link>
        </>
      }
    >
      {submitted ? (
        <div className="space-y-6">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#40233D] text-[#FBE9CF]">
            <Mail size={26} />
          </div>

          <div>
            <p className="mb-2 text-[10px] font-bold uppercase tracking-[0.2em] text-[#FF5146]">
              One more step
            </p>

            <h1 className="text-2xl font-bold tracking-tight text-[#40233D]">
              Check your email.
            </h1>

            <p className="mt-3 text-sm leading-6 text-[#806D7A]">
              We've sent a verification link to{" "}
              <span className="break-all font-bold text-[#40233D]">
                {email}
              </span>
              . Open the email and follow the link to activate your account.
            </p>
          </div>

          <div className="rounded-xl border border-[#E9D7C2] bg-[#FBE9CF]/60 p-4">
            <div className="flex items-start gap-3">
              <ShieldCheck
                size={19}
                className="mt-0.5 shrink-0 text-[#40233D]"
              />
              <p className="text-xs leading-5 text-[#806D7A]">
                Email verification helps protect your VeriMark account and
                ensures that you can securely access your dashboard.
              </p>
            </div>
          </div>

          {error && (
            <p role="alert" className="rounded-lg bg-[#FF5146]/10 p-3 text-sm text-[#C43D35]">
              {error}
            </p>
          )}

          <button
            type="button"
            onClick={handleResend}
            disabled={resent}
            className="inline-flex items-center gap-2 text-sm font-bold text-[#40233D] transition hover:text-[#FF5146] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {resent && <CircleCheck size={17} aria-hidden="true" />}
            {resent ? "Verification email sent" : "Resend verification email"}
          </button>

          <div className="border-t border-[#E9D7C2] pt-5">
            <p className="text-xs leading-5 text-[#806D7A]">
              Didn't receive the email? Check your spam folder or try
              resending the verification link.
            </p>
          </div>
        </div>
      ) : (
        <>
          <div className="mb-7">
            <p className="mb-2 text-[10px] font-bold uppercase tracking-[0.2em] text-[#FF5146]">
              Welcome to VeriMark
            </p>

            <h1 className="text-2xl font-bold tracking-tight text-[#40233D]">
              Create your account.
            </h1>

            <p className="mt-2 text-sm leading-6 text-[#806D7A]">
              Start verifying products and building trust with VeriMark.
            </p>
          </div>

          <div className="space-y-5">
            <GoogleButton />
          </div>

          <div className="my-6 flex items-center gap-3 text-[10px] font-semibold uppercase tracking-[0.15em] text-[#A18D98]">
            <span className="h-px flex-1 bg-[#E9D7C2]" />
            Or continue with email
            <span className="h-px flex-1 bg-[#E9D7C2]" />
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

            <div>
              <label
                htmlFor="password"
                className="mb-2 block text-xs font-bold text-[#40233D]"
              >
                Password
              </label>

              <div className="relative">
                <input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  required
                  minLength={8}
                  autoComplete="new-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="At least 8 characters"
                  className={`${inputClass} pr-12`}
                />

                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  className="absolute inset-y-0 right-0 flex items-center px-4 text-[#A18D98] transition hover:text-[#40233D]"
                >
                  {showPassword ? (
                    <EyeOff size={19} />
                  ) : (
                    <Eye size={19} />
                  )}
                </button>
              </div>

              <p className="mt-2 text-[11px] text-[#A18D98]">
                Use at least 8 characters.
              </p>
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
                  <LoaderCircle
                    size={17}
                    className="animate-spin"
                    aria-hidden="true"
                  />
                  Creating account...
                </>
              ) : (
                "Create account"
              )}
            </button>
          </form>

          <p className="mt-6 text-center text-[11px] leading-5 text-[#A18D98]">
            By creating an account, you agree to use VeriMark responsibly and
            provide accurate account information.
          </p>
        </>
      )}
    </AuthLayout>
  );
}
