
"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  Eye,
  EyeOff,
  ShieldCheck,
  LoaderCircle,
  LockKeyhole,
} from "lucide-react";
import { authClient } from "@/lib/auth-client";

const inputClass =
  "w-full rounded-xl border border-[#E9D7C2] bg-white px-4 py-3.5 text-sm text-[#40233D] outline-none transition placeholder:text-[#B6A5AD] focus:border-[#FF5146] focus:ring-2 focus:ring-[#FF5146]/10";

export default function AdminSignInPage() {
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setLoading(true);

    try {
      const result = await authClient.signIn.email({
        email,
        password,
        callbackURL: "/admin",
      });

      if (result.error) {
        setError("Unable to sign in. Check your details and try again.");
        return;
      }

      router.push("/admin");
      router.refresh();
    } catch {
      setError("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  async function handleGoogleSignIn() {
    setError("");
    setLoading(true);

    try {
      await authClient.signIn.social({
        provider: "google",
        callbackURL: "/admin",
      });
    } catch {
      setError("Google sign-in failed. Please try again.");
      setLoading(false);
    }
  }

  return (
    <main className="relative flex min-h-dvh items-center justify-center overflow-hidden bg-[#FBE9CF] px-5 py-12 font-[Helvetica,Arial,sans-serif]">
      <div className="pointer-events-none absolute -left-32 -top-32 h-80 w-80 rounded-full border border-[#40233D]/10" />
      <div className="pointer-events-none absolute -bottom-40 -right-32 h-96 w-96 rounded-full border border-[#40233D]/10" />

      <div className="relative w-full max-w-[440px]">
        <Link
          href="/sign-in"
          className="mb-8 flex items-center justify-center gap-3"
        >
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#40233D] text-[#FBE9CF]">
            <ShieldCheck size={21} />
          </span>

          <span className="text-lg font-bold tracking-tight text-[#40233D]">
            VeriMark
          </span>
        </Link>

        <section className="rounded-2xl border border-[#E9D7C2] bg-[#FFF9EF] p-6 shadow-[0_12px_40px_rgba(64,35,61,0.07)] sm:p-9">
          <div className="mb-7">
            <div className="mb-4 inline-flex items-center gap-2 rounded-full bg-[#40233D]/[0.06] px-3 py-1.5">
              <span className="h-1.5 w-1.5 rounded-full bg-[#FF5146]" />
              <span className="text-[10px] font-bold uppercase tracking-[0.15em] text-[#40233D]">
                Platform administration
              </span>
            </div>

            <h1 className="text-2xl font-bold tracking-tight text-[#40233D]">
              Admin sign in.
            </h1>

            <p className="mt-2 text-sm leading-6 text-[#806D7A]">
              Sign in with your authorised VeriMark administrator account.
            </p>
          </div>

          <button
            type="button"
            onClick={handleGoogleSignIn}
            disabled={loading}
            className="flex w-full items-center justify-center gap-3 rounded-xl border border-[#E9D7C2] bg-white px-4 py-3.5 text-sm font-semibold text-[#40233D] transition hover:border-[#40233D]/30 hover:bg-[#FBE9CF]/40 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <svg
              width="18"
              height="18"
              viewBox="0 0 48 48"
              aria-hidden="true"
            >
              <path fill="#EA4335" d="M24 9.5c3.54 0 6.711.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.749 9.5 24 9.5Z" />
              <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.76 7.18l7.73 6C44.42 38.08 46.98 31.93 46.98 24.55Z" />
              <path fill="#FBBC05" d="M10.53 28.59A14.4 14.4 0 0 0 9.75 24c0-1.59.27-3.12.76-4.59l-7.98-6.19C.93 17.56 0 20.72 0 24c0 3.88.93 7.56 2.56 10.78l7.97-6.19Z" />
              <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.91-5.8l-7.73-6c-2.14 1.45-4.88 2.3-8.18 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.97 6.19C6.51 42.62 14.62 48 24 48Z" />
            </svg>

            Continue with Google
          </button>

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
                onChange={(event) => setEmail(event.target.value)}
                placeholder="admin@verimark.com"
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
                  autoComplete="current-password"
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  placeholder="Enter your password"
                  className={`${inputClass} pr-12`}
                />

                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="absolute right-0 top-1/2 -translate-y-1/2 px-4 text-[#A18D98] transition hover:text-[#40233D]"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? <EyeOff size={19} /> : <Eye size={19} />}
                </button>
              </div>
            </div>

            {error && (
              <p
                role="alert"
                className="rounded-xl bg-[#FF5146]/10 px-4 py-3 text-sm text-[#C43D35]"
              >
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={loading}
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#FF5146] px-4 py-3.5 text-sm font-bold text-white transition hover:bg-[#E9433B] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? (
                <>
                  <LoaderCircle size={17} className="animate-spin" />
                  Signing in...
                </>
              ) : (
                "Sign in to admin"
              )}
            </button>
          </form>

          <div className="mt-7 border-t border-[#E9D7C2] pt-5">
            <div className="flex items-start gap-3">
              <LockKeyhole
                size={17}
                className="mt-0.5 shrink-0 text-[#40233D]"
              />

              <p className="text-[11px] leading-5 text-[#806D7A]">
                Access is restricted to authorised VeriMark administrators.
                There is no public administrator registration.
              </p>
            </div>
          </div>
        </section>

        <p className="mt-6 text-center text-[10px] font-semibold uppercase tracking-[0.18em] text-[#A18D98]">
          VeriMark platform administration
        </p>
      </div>
    </main>
  );
}
