"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Eye, EyeOff } from "lucide-react";
import AuthLayout from "@/components/auth/auth-layout";
import { authClient } from "@/lib/auth-client";

function ResetPasswordForm() {
  const params = useSearchParams();
  const token = params.get("token");
  const linkInvalid = !token || params.get("error") === "INVALID_TOKEN";

  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!token) return;
    setError(null);

    if (password.length < 8) {
      setError("Password must be at least 8 characters.");
      return;
    }

    setLoading(true);
    const { error } = await authClient.resetPassword({
      newPassword: password,
      token,
    });
    setLoading(false);

    if (error) {
      setError(
        error.message ??
          "Could not reset your password. The link may have expired.",
      );
      return;
    }

    setDone(true);
  }

  if (linkInvalid) {
    return (
      <div className="space-y-4">
        <h1 className="text-xl font-bold text-[#172033]">Link not valid</h1>
        <p className="text-sm text-[#7B8494]">
          This reset link is invalid or has expired. Request a new one.
        </p>
        <Link
          href="/forget-password"
          className="inline-block text-sm font-semibold text-[#315CF5] underline"
        >
          Request a new link
        </Link>
      </div>
    );
  }

  if (done) {
    return (
      <div className="space-y-4">
        <h1 className="text-xl font-bold text-[#172033]">Password updated</h1>
        <p className="text-sm text-[#7B8494]">
          You can now sign in with your new password.
        </p>
        <Link
          href="/sign-in"
          className="inline-block rounded-md bg-[#315CF5] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#2748D6]"
        >
          Sign in
        </Link>
      </div>
    );
  }

  return (
    <>
      <h1 className="text-xl font-bold text-[#172033]">Choose a new password</h1>
      <p className="mt-1 text-sm text-[#7B8494]">
        Use at least 8 characters.
      </p>

      <form onSubmit={handleSubmit} className="mt-6 space-y-4">
        <div>
          <label
            htmlFor="password"
            className="mb-1 block text-xs font-semibold text-[#172033]"
          >
            New password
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
              className="w-full rounded-md border border-[#E1E5EC] px-3 py-3 pr-11 text-sm text-[#172033] outline-none transition placeholder:text-[#9AA3B2] focus:border-[#315CF5]"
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
          className="w-full rounded-md bg-[#315CF5] py-3 text-sm font-semibold text-white transition hover:bg-[#2748D6] disabled:opacity-60"
        >
          {loading ? "Saving..." : "Update password"}
        </button>
      </form>
    </>
  );
}

export default function ResetPasswordPage() {
  return (
    <AuthLayout
      footer={
        <Link href="/sign-in" className="font-semibold text-[#315CF5]">
          Back to sign in
        </Link>
      }
    >
      <Suspense fallback={null}>
        <ResetPasswordForm />
      </Suspense>
    </AuthLayout>
  );
}