"use client";

import { useState } from "react";
import Link from "next/link";
import { CircleCheck, Eye, EyeOff, LoaderCircle } from "lucide-react";
import AuthLayout from "@/components/auth/auth-layout";
import { GoogleButton } from "@/components/google-button";
import { authClient } from "@/lib/auth-client";

const inputClass =
  "w-full rounded-md border border-[#E1E5EC] px-3 py-3 text-sm text-[#172033] outline-none transition placeholder:text-[#9AA3B2] focus:border-[#315CF5]";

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

    // "/" lets the proxy decide where the user lands after confirming.
    const { error } = await authClient.signUp.email({
      name: email.split("@")[0],
      email,
      password,
      callbackURL: "/",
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

    // Email verification is required, so there is no session yet.
    // Show the "check your email" screen instead of redirecting.
    setSubmitted(true);
  }

  async function handleResend() {
    const { error } = await authClient.sendVerificationEmail({
      email,
      callbackURL: "/",
    });

    if (error) {
      setError(
        error.message || "Could not resend the email. Please try again later.",
      );
      return;
    }

    setError(null);
    setResent(true);
  }

  return (
    <AuthLayout
      footer={
        <>
          Already have an account?{" "}
          <Link href="/sign-in" className="font-semibold text-[#315CF5]">
            Sign in
          </Link>
        </>
      }
    >
      {submitted ? (
        <div className="space-y-4">
          <h1 className="text-xl font-bold text-[#172033]">Check your email</h1>
          <p className="text-sm text-[#7B8494]">
            We sent a verification link to{" "}
            <span className="font-semibold text-[#172033]">{email}</span>. Click
            it to activate your account.
          </p>

          {error && (
            <p role="alert" className="text-sm text-red-600">
              {error}
            </p>
          )}

          <button
            type="button"
            onClick={handleResend}
            disabled={resent}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#315CF5] underline disabled:no-underline disabled:opacity-60"
          >
            {resent && <CircleCheck size={16} aria-hidden="true" />}
            {resent ? "Verification email sent" : "Resend verification email"}
          </button>
        </div>
      ) : (
        <>
          <h1 className="text-xl font-bold text-[#172033]">Create an account</h1>
          <p className="mt-1 text-sm text-[#7B8494]">
            Start verifying products with VeriMark.
          </p>

          <div className="mt-6">
            <GoogleButton />
          </div>

          <div className="my-5 flex items-center gap-3 text-xs text-[#7B8494]">
            <span className="h-px flex-1 bg-[#E9ECF2]" />
            or use email
            <span className="h-px flex-1 bg-[#E9ECF2]" />
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label
                htmlFor="email"
                className="mb-1 block text-xs font-semibold text-[#172033]"
              >
                Email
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
                className="mb-1 block text-xs font-semibold text-[#172033]"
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
                  className={`${inputClass} pr-11`}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  className="absolute inset-y-0 right-0 flex items-center px-3 text-[#7B8494] transition hover:text-[#172033]"
                >
                  {showPassword ? (
                    <EyeOff className="h-5 w-5" />
                  ) : (
                    <Eye className="h-5 w-5" />
                  )}
                </button>
              </div>
            </div>

            {error && (
              <p role="alert" className="text-sm text-red-600">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={loading}
              className="inline-flex w-full items-center justify-center gap-2 rounded-md bg-[#315CF5] py-3 text-sm font-semibold text-white transition hover:bg-[#2748D6] disabled:opacity-60"
            >
              {loading ? (
                <>
                  <LoaderCircle
                    size={16}
                    className="animate-spin"
                    aria-hidden="true"
                  />
                  Signing up...
                </>
              ) : (
                "Sign up"
              )}
            </button>
          </form>
        </>
      )}
    </AuthLayout>
  );
}