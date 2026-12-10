"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Eye, EyeOff } from "lucide-react";
import AuthLayout from "@/components/auth/auth-layout";
import { GoogleButton } from "@/components/google-button";
import { authClient } from "@/lib/auth-client";

const inputClass =
  "w-full rounded-md border border-[#E1E5EC] px-3 py-3 text-sm text-[#172033] outline-none transition placeholder:text-[#9AA3B2] focus:border-[#315CF5]";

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

    // "/" lets the proxy decide: desktop goes to the dashboard, mobile follows
    // the mobile flow.
    const { error } = await authClient.signIn.email({
      email,
      password,
      callbackURL: "/",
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

    router.push("/");
  }

  async function handleResend() {
    const { error } = await authClient.sendVerificationEmail({
      email,
      callbackURL: "/",
    });

    // 429 means the resend limit in src/lib/auth.ts was hit
    if (error) {
      setError(
        error.message ?? "Could not resend the email. Please try again later.",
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
          Don&apos;t have an account?{" "}
          <Link href="/sign-up" className="font-semibold text-[#315CF5]">
            Create one
          </Link>
        </>
      }
    >
      <h1 className="text-xl font-bold text-[#172033]">Welcome back</h1>
      <p className="mt-1 text-sm text-[#7B8494]">
        Sign in to your VeriMark account.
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
          <div className="mb-1 flex items-center justify-between">
            <label
              htmlFor="password"
              className="block text-xs font-semibold text-[#172033]"
            >
              Password
            </label>
            <Link
              href="/forget-password"
              className="text-xs font-semibold text-[#315CF5]"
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
              placeholder="Password"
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

        {unverified && (
          <button
            type="button"
            onClick={handleResend}
            disabled={resent}
            className="text-sm font-semibold text-[#315CF5] underline disabled:no-underline disabled:opacity-60"
          >
            {resent ? "Verification email sent" : "Resend verification email"}
          </button>
        )}

        <button
          type="submit"
          disabled={loading}
          className="w-full rounded-md bg-[#315CF5] py-3 text-sm font-semibold text-white transition hover:bg-[#2748D6] disabled:opacity-60"
        >
          {loading ? "Signing in..." : "Sign in"}
        </button>
      </form>
    </AuthLayout>
  );
}