
"use client";

import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { useState } from "react";
import {
  Mail,
  ArrowRight,
  CheckCircle2,
  AlertCircle,
  LogIn,
  UserPlus,
} from "lucide-react";

export default function AcceptInvitationContent() {
  const searchParams = useSearchParams();
  const token = searchParams.get("token");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const callbackURL = `/company/accept-invitation?token=${encodeURIComponent(token ?? "")}`;

  async function handleAcceptInvitation() {
    if (!token) {
      setError("This invitation link is invalid or incomplete.");
      return;
    }

    setLoading(true);
    setError("");

    try {
      const response = await fetch("/api/company/invitations/accept", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ token }),
      });

      const data = await response.json();

      if (!response.ok) {
        setError(data.message || "Unable to accept this invitation.");
        return;
      }

      window.location.href = "/company/dashboard";
    } catch {
      setError("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  if (!token) {
    return (
      <section className="rounded-3xl border border-[#E9D7C2] bg-[#FFF9EF] p-8 shadow-sm sm:p-10">
        <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#40233D] text-[#FBE9CF]">
          <AlertCircle size={25} />
        </div>

        <p className="mt-8 text-xs font-bold uppercase tracking-[0.18em] text-[#FF5146]">
          Invitation unavailable
        </p>

        <h1 className="mt-3 text-3xl font-semibold tracking-tight text-[#40233D]">
          Invalid invitation
        </h1>

        <p className="mt-4 text-sm leading-7 text-[#806D7A]">
          This invitation link is missing its token. Please use the complete
          link sent to your email.
        </p>

        <Link
          href="/"
          className="mt-8 inline-flex items-center gap-2 text-sm font-bold text-[#40233D] transition hover:text-[#FF5146]"
        >
          Return home
          <ArrowRight size={16} />
        </Link>
      </section>
    );
  }

  return (
    <section className="rounded-3xl border border-[#E9D7C2] bg-[#FFF9EF] p-7 shadow-sm sm:p-10">
      <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#40233D] text-[#FBE9CF]">
        <Mail size={25} />
      </div>

      <p className="mt-8 text-xs font-bold uppercase tracking-[0.18em] text-[#FF5146]">
        Company access
      </p>

      <h1 className="mt-3 text-3xl font-semibold tracking-tight text-[#40233D]">
        You're invited.
      </h1>

      <p className="mt-4 text-sm leading-7 text-[#806D7A]">
        You have been invited to join a company on VeriMark. Sign in or create
        an account using the email address that received this invitation.
      </p>

      <div className="mt-7 flex items-start gap-3 rounded-xl bg-[#F5EBDD] p-4">
        <CheckCircle2 size={19} className="mt-0.5 shrink-0 text-[#40233D]" />
        <p className="text-xs leading-6 text-[#6E5968]">
          Make sure you use the same email address that received the
          invitation. Your invitation will be verified when you accept it.
        </p>
      </div>

      {error && (
        <div
          role="alert"
          className="mt-5 flex items-start gap-3 rounded-xl border border-[#F2C5BD] bg-[#FFF0EC] p-4 text-sm leading-6 text-[#A33B32]"
        >
          <AlertCircle size={18} className="mt-0.5 shrink-0" />
          <p>{error}</p>
        </div>
      )}

      <div className="mt-8 space-y-3">
        <Link
          href={`/sign-in?callbackURL=${encodeURIComponent(callbackURL)}`}
          className="flex w-full items-center justify-center gap-3 rounded-xl bg-[#40233D] px-5 py-4 text-sm font-bold text-[#FBE9CF] transition hover:bg-[#56334F]"
        >
          <LogIn size={18} />
          Sign in to your account
        </Link>

        <Link
          href={`/sign-up?callbackURL=${encodeURIComponent(callbackURL)}`}
          className="flex w-full items-center justify-center gap-3 rounded-xl border border-[#DCC9B8] bg-transparent px-5 py-4 text-sm font-bold text-[#40233D] transition hover:bg-[#F5EBDD]"
        >
          <UserPlus size={18} />
          Create an account
        </Link>

        <div className="relative py-3">
          <div className="absolute inset-0 flex items-center">
            <div className="w-full border-t border-[#E9D9C8]" />
          </div>
          <div className="relative flex justify-center">
            <span className="bg-[#FFF9EF] px-4 text-xs text-[#9B8792]">
              Already signed in?
            </span>
          </div>
        </div>

        <button
          type="button"
          onClick={handleAcceptInvitation}
          disabled={loading}
          className="flex w-full items-center justify-center gap-3 rounded-xl bg-[#FF5146] px-5 py-4 text-sm font-bold text-white transition hover:bg-[#E9443B] disabled:cursor-not-allowed disabled:opacity-60"
        >
          {loading ? "Accepting invitation..." : "Accept invitation"}
          {!loading && <ArrowRight size={18} />}
        </button>
      </div>

      <p className="mt-6 text-center text-xs leading-5 text-[#806D7A]">
        Your company access will be activated after your invitation
        is successfully accepted.
      </p>
    </section>
  );
}
