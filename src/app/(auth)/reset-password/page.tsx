
"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  Eye,
  EyeOff,
  KeyRound,
  ShieldCheck,
  CheckCircle2,
  AlertCircle,
  LoaderCircle,
  ArrowRight,
} from "lucide-react";
import AuthLayout from "@/components/auth/auth-layout";
import { authClient } from "@/lib/auth-client";

const inputClass =
  "w-full rounded-xl border border-[#E9D7C2] bg-white px-4 py-3.5 text-sm text-[#40233D] outline-none transition placeholder:text-[#B6A5AD] focus:border-[#FF5146] focus:ring-2 focus:ring-[#FF5146]/10";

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
      <div className="space-y-6">
        <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#FF5146]/10 text-[#FF5146]">
          <AlertCircle size={27} />
        </div>

        <div>
          <p className="mb-2 text-[10px] font-bold uppercase tracking-[0.2em] text-[#FF5146]">
            Password recovery
          </p>

          <h1 className="text-2xl font-bold tracking-tight text-[#40233D]">
            Link not valid.
          </h1>

          <p className="mt-3 text-sm leading-6 text-[#806D7A]">
            This password reset link is invalid or has expired. Request a new
            link to continue.
          </p>
        </div>

        <Link
          href="/forget-password"
          className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#FF5146] px-5 py-3.5 text-sm font-bold text-white transition hover:bg-[#E9433B]"
        >
          Request a new link
          <ArrowRight size={17} />
        </Link>
      </div>
    );
  }

  if (done) {
    return (
      <div className="space-y-6">
        <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#40233D] text-[#FBE9CF]">
          <CheckCircle2 size={27} />
        </div>

        <div>
          <p className="mb-2 text-[10px] font-bold uppercase tracking-[0.2em] text-[#FF5146]">
            All set
          </p>

          <h1 className="text-2xl font-bold tracking-tight text-[#40233D]">
            Password updated.
          </h1>

          <p className="mt-3 text-sm leading-6 text-[#806D7A]">
            Your password has been successfully changed. You can now sign in
            using your new password.
          </p>
        </div>

        <Link
          href="/sign-in"
          className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#FF5146] px-5 py-3.5 text-sm font-bold text-white transition hover:bg-[#E9433B]"
        >
          Sign in to VeriMark
          <ArrowRight size={17} />
        </Link>
      </div>
    );
  }

  return (
    <>
      <div className="mb-7">
        <div className="mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#40233D] text-[#FBE9CF]">
          <KeyRound size={25} />
        </div>

        <p className="mb-2 text-[10px] font-bold uppercase tracking-[0.2em] text-[#FF5146]">
          Password recovery
        </p>

        <h1 className="text-2xl font-bold tracking-tight text-[#40233D]">
          Choose a new password.
        </h1>

        <p className="mt-2 text-sm leading-6 text-[#806D7A]">
          Create a new password for your VeriMark account.
        </p>
      </div>

      <div className="mb-6 flex items-start gap-3 rounded-xl border border-[#E9D7C2] bg-[#FBE9CF]/60 p-4">
        <ShieldCheck size={18} className="mt-0.5 shrink-0 text-[#40233D]" />
        <p className="text-xs leading-5 text-[#806D7A]">
          Choose a password with at least 8 characters to keep your account
          secure.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-5">
        <div>
          <label
            htmlFor="password"
            className="mb-2 block text-xs font-bold text-[#40233D]"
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
            Minimum 8 characters.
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
              <LoaderCircle size={17} className="animate-spin" />
              Updating password...
            </>
          ) : (
            <>
              Update password
              <ArrowRight size={17} />
            </>
          )}
        </button>
      </form>
    </>
  );
}

export default function ResetPasswordPage() {
  return (
    <AuthLayout
      footer={
        <Link
          href="/sign-in"
          className="font-bold text-[#FF5146] transition hover:text-[#40233D]"
        >
          Back to sign in
        </Link>
      }
    >
      <Suspense
        fallback={
          <div className="flex justify-center py-12">
            <LoaderCircle className="animate-spin text-[#FF5146]" size={26} />
          </div>
        }
      >
        <ResetPasswordForm />
      </Suspense>
    </AuthLayout>
  );
}
