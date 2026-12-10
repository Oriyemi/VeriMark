"use client";

import { useState } from "react";
import Link from "next/link";
import AuthLayout from "@/components/auth/auth-layout";
import { authClient } from "@/lib/auth-client";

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

    // Same message whether or not the email has an account, so this form
    // can't be used to find out which emails are registered.
    setSent(true);
  }

  return (
    <AuthLayout
      footer={
        <>
          Remembered it?{" "}
          <Link href="/sign-in" className="font-semibold text-[#315CF5]">
            Sign in
          </Link>
        </>
      }
    >
      {sent ? (
        <div className="space-y-4">
          <h1 className="text-xl font-bold text-[#172033]">Check your email</h1>
          <p className="text-sm text-[#7B8494]">
            If an account exists for{" "}
            <span className="font-semibold text-[#172033]">{email}</span>, we
            sent a link to reset your password.
          </p>
        </div>
      ) : (
        <>
          <h1 className="text-xl font-bold text-[#172033]">
            Reset your password
          </h1>
          <p className="mt-1 text-sm text-[#7B8494]">
            Enter your email and we&apos;ll send you a reset link.
          </p>

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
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
                className="w-full rounded-md border border-[#E1E5EC] px-3 py-3 text-sm text-[#172033] outline-none transition placeholder:text-[#9AA3B2] focus:border-[#315CF5]"
              />
            </div>

            {error && (
              <p role="alert" className="text-sm text-red-600">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-md bg-[#315CF5] py-3 text-sm font-semibold text-white transition hover:bg-[#2748D6] disabled:opacity-60"
            >
              {loading ? "Sending..." : "Send reset link"}
            </button>
          </form>
        </>
      )}
    </AuthLayout>
  );
}