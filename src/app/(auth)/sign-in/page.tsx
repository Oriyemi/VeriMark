
"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Eye,
  EyeOff,
  LoaderCircle,
  ShieldCheck,
  CircleCheck,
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

export default function SignInPage() {
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const [error, setError] = useState<string | null>(null);
  const [unverified, setUnverified] = useState(false);
  const [resent, setResent] = useState(false);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    setError(null);
    setUnverified(false);
    setResent(false);
    setLoading(true);

    const callbackURL = getCallbackURL();

    const { error } = await authClient.signIn.email({
      email,
      password,
      callbackURL,
    });

    setLoading(false);

    if (error) {
      if (error.status === 403) {
        setUnverified(true);
        setError("Please verify your email before signing in.");
      } else if (error.status === 429) {
        setError("Too many attempts. Please wait a minute and try again.");
      } else {
        setError(error.message ?? "Invalid email or password.");
      }

      return;
    }

    router.push(callbackURL);
    router.refresh();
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
        error.message ?? "Could not resend the email. Please try again later.",
      );
      return;
    }

    setResent(true);
  }

  function goToSignUp(e: React.MouseEvent<HTMLAnchorElement>) {
    const callbackURL = getCallbackURL();

    if (callbackURL !== "/") {
      e.preventDefault();

      window.location.href =
        `/sign-up?callbackURL=${encodeURIComponent(callbackURL)}`;
    }
  }

  return (
    <AuthLayout
      footer={
        <>
          Don't have an account?{" "}
          <Link
            href="/sign-up"
            onClick={goToSignUp}
            className="font-bold text-[#FF5146] transition hover:text-[#40233D]"
          >
            Create one
          </Link>
        </>
      }
    >
      <div className="mb-7">
        <p className="mb-2 text-[10px] font-bold uppercase tracking-[0.2em] text-[#FF5146]">
          Welcome back
        </p>

        <h1 className="text-2xl font-bold tracking-tight text-[#40233D]">
          Sign in to VeriMark.
        </h1>

        <p className="mt-2 text-sm leading-6 text-[#806D7A]">
          Access your account and continue where you left off.
        </p>
      </div>

      <GoogleButton />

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
          <div className="mb-2 flex items-center justify-between">
            <label
              htmlFor="password"
              className="block text-xs font-bold text-[#40233D]"
            >
              Password
            </label>

            <Link
              href="/forget-password"
              className="text-xs font-bold text-[#FF5146] transition hover:text-[#40233D]"
            >
              Forgot password?
            </Link>
          </div>

          <div className="relative">
            <input
              id="password"
              type={showPassword ? "text" : "password"}
              required
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter your password"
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
        </div>

        {error && (
          <p
            role="alert"
            className="rounded-lg bg-[#FF5146]/10 p-3 text-sm text-[#C43D35]"
          >
            {error}
          </p>
        )}

        {unverified && (
          <div className="rounded-xl border border-[#E9D7C2] bg-[#FBE9CF]/60 p-4">
            <div className="flex items-start gap-3">
              <ShieldCheck
                size={19}
                className="mt-0.5 shrink-0 text-[#40233D]"
              />

              <div className="min-w-0">
                <p className="text-sm font-bold text-[#40233D]">
                  Verify your email
                </p>

                <p className="mt-1 text-xs leading-5 text-[#806D7A]">
                  You need to verify your email address before accessing your
                  account.
                </p>

                <button
                  type="button"
                  onClick={handleResend}
                  disabled={resent}
                  className="mt-3 inline-flex items-center gap-2 text-xs font-bold text-[#FF5146] transition hover:text-[#40233D] disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {resent ? (
                    <>
                      <CircleCheck size={15} />
                      Verification email sent
                    </>
                  ) : (
                    "Resend verification email"
                  )}
                </button>
              </div>
            </div>
          </div>
        )}

        <button
          type="submit"
          disabled={loading}
          className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#FF5146] py-3.5 text-sm font-bold text-white transition hover:bg-[#E9433B] disabled:cursor-not-allowed disabled:opacity-60"
        >
          {loading ? (
            <>
              <LoaderCircle size={17} className="animate-spin" />
              Signing in...
            </>
          ) : (
            "Sign in"
          )}
        </button>
      </form>

      <div className="mt-6 flex items-center justify-center gap-2 border-t border-[#E9D7C2] pt-5">
        <ShieldCheck size={15} className="text-[#806D7A]" />
        <p className="text-[11px] text-[#A18D98]">
          Your account is protected by VeriMark.
        </p>
      </div>
    </AuthLayout>
  );
}
