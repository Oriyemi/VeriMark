
"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Eye, EyeOff, ShieldCheck } from "lucide-react";
import { authClient } from "@/lib/auth-client";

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
    <main className="flex min-h-screen items-center justify-center bg-[#F4F6FA] px-5 py-12">
      <div className="w-full max-w-[420px]">
        <Link href="/sign-in" className="mb-8 flex items-center justify-center gap-2">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#315CF5] text-white">
            <ShieldCheck size={19} />
          </span>
          <span className="text-lg font-bold tracking-tight text-[#172033]">
            VeriMark
          </span>
        </Link>

        <section className="rounded-xl border border-[#E9ECF2] bg-white p-7 shadow-sm sm:p-8">
          <div className="mb-7">
            <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-[#315CF5]">
              Platform administration
            </p>

            <h1 className="text-2xl font-bold text-[#172033]">
              Admin sign in
            </h1>

            <p className="mt-2 text-sm leading-6 text-[#7B8494]">
              Sign in with your authorised VeriMark administrator account.
            </p>
          </div>

          <button
            type="button"
            onClick={handleGoogleSignIn}
            disabled={loading}
            className="flex w-full items-center justify-center gap-3 rounded-md border border-[#E1E5EC] bg-white px-4 py-3 text-sm font-medium text-[#273247] transition hover:bg-[#F8FAFC] disabled:opacity-50"
          >
            <svg width="18" height="18" viewBox="0 0 48 48" aria-hidden="true">
              <path fill="#EA4335" d="M24 9.5c3.54 0 6.711.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.749 9.5 24 9.5Z"/>
              <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.76 7.18l7.73 6C44.42 38.08 46.98 31.93 46.98 24.55Z"/>
              <path fill="#FBBC05" d="M10.53 28.59A14.4 14.4 0 0 0 9.75 24c0-1.59.27-3.12.76-4.59l-7.98-6.19C.93 17.56 0 20.72 0 24c0 3.88.93 7.56 2.56 10.78l7.97-6.19Z"/>
              <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.91-5.8l-7.73-6c-2.14 1.45-4.88 2.3-8.18 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.97 6.19C6.51 42.62 14.62 48 24 48Z"/>
            </svg>
            Continue with Google
          </button>

          <div className="my-6 flex items-center gap-3">
            <div className="h-px flex-1 bg-[#E9ECF2]" />
            <span className="text-xs text-[#9AA2B1]">OR</span>
            <div className="h-px flex-1 bg-[#E9ECF2]" />
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label
                htmlFor="email"
                className="mb-2 block text-sm font-medium text-[#273247]"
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
                className="w-full rounded-md border border-[#E1E5EC] px-4 py-3 text-sm text-[#172033] outline-none transition placeholder:text-[#A0A8B6] focus:border-[#315CF5] focus:ring-2 focus:ring-[#315CF5]/10"
              />
            </div>

            <div>
              <label
                htmlFor="password"
                className="mb-2 block text-sm font-medium text-[#273247]"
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
                  className="w-full rounded-md border border-[#E1E5EC] px-4 py-3 pr-12 text-sm text-[#172033] outline-none transition placeholder:text-[#A0A8B6] focus:border-[#315CF5] focus:ring-2 focus:ring-[#315CF5]/10"
                />

                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[#7B8494] hover:text-[#273247]"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            {error && (
              <p className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-600">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-md bg-[#315CF5] px-4 py-3 text-sm font-semibold text-white transition hover:bg-[#2449D8] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? "Signing in..." : "Sign in to admin"}
            </button>
          </form>

          <p className="mt-6 text-center text-xs leading-5 text-[#7B8494]">
            Access is restricted to authorised VeriMark administrators.
            There is no public administrator registration.
          </p>
        </section>

        <p className="mt-6 text-center text-xs text-[#9AA2B1]">
          VeriMark platform administration
        </p>
      </div>
    </main>
  );
}
