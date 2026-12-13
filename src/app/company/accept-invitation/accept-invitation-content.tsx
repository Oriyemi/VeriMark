
"use client";

import { useSearchParams } from "next/navigation";
import { useState } from "react";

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
      <main className="flex min-h-screen items-center justify-center bg-neutral-100 p-6">
        <div className="w-full max-w-md rounded-xl bg-white p-8 shadow-sm">
          <h1 className="text-2xl font-semibold text-neutral-900">
            Invalid invitation
          </h1>
          <p className="mt-3 text-sm text-neutral-600">
            This invitation link is missing its token. Please use the complete
            link sent to your email.
          </p>
        </div>
      </main>
    );
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-neutral-100 p-6">
      <div className="w-full max-w-md rounded-xl bg-white p-8 shadow-sm">
        <h1 className="text-2xl font-semibold text-neutral-900">
          Company invitation
        </h1>

        <p className="mt-3 text-sm leading-6 text-neutral-600">
          You have been invited to join a company on VeriMark. Sign in or create
          an account using the email address that received this invitation.
        </p>

        {error && (
          <div className="mt-5 rounded-lg bg-red-50 p-3 text-sm text-red-700">
            {error}
          </div>
        )}

        <div className="mt-6 space-y-3">
          <a
            href={`/sign-in?callbackURL=${encodeURIComponent(callbackURL)}`}
            className="block w-full rounded-lg bg-neutral-900 px-4 py-3 text-center text-sm font-medium text-white hover:bg-neutral-700"
          >
            Sign in
          </a>

          <a
            href={`/sign-up?callbackURL=${encodeURIComponent(callbackURL)}`}
            className="block w-full rounded-lg border border-neutral-300 px-4 py-3 text-center text-sm font-medium text-neutral-800 hover:bg-neutral-50"
          >
            Create an account
          </a>

          <button
            type="button"
            onClick={handleAcceptInvitation}
            disabled={loading}
            className="w-full rounded-lg bg-neutral-100 px-4 py-3 text-sm font-medium text-neutral-800 hover:bg-neutral-200 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading ? "Accepting invitation..." : "I've signed in — accept invitation"}
          </button>
        </div>
      </div>
    </main>
  );
}
