
"use client";

import { useState } from "react";
import { Ban, LoaderCircle, AlertCircle } from "lucide-react";

export default function RevokeInvitationButton({
  invitationId,
}: {
  invitationId: string;
}) {
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  async function handleRevoke() {
    if (!window.confirm("Are you sure you want to revoke this invitation?")) {
      return;
    }

    setLoading(true);
    setMessage("");

    try {
      const response = await fetch(
        `/api/company/invitations/${invitationId}/revoke`,
        { method: "POST" },
      );

      const data = await response.json();

      if (!response.ok) {
        setMessage(data.message || "Unable to revoke invitation.");
        return;
      }

      window.location.reload();
    } catch {
      setMessage("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="shrink-0">
      <button
        type="button"
        onClick={handleRevoke}
        disabled={loading}
        className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#FF5146]/40 bg-[#FFF9EF] px-4 py-2.5 text-xs font-semibold text-[#C43E35] transition hover:border-[#FF5146] hover:bg-[#FF5146]/10 disabled:cursor-not-allowed disabled:opacity-50"
      >
        {loading ? (
          <LoaderCircle size={15} className="animate-spin" />
        ) : (
          <Ban size={15} />
        )}

        {loading ? "Revoking..." : "Revoke invitation"}
      </button>

      {message && (
        <p
          className="mt-2 flex max-w-56 items-start gap-1.5 text-xs leading-5 text-[#C43E35]"
          role="alert"
        >
          <AlertCircle size={14} className="mt-0.5 shrink-0" />
          {message}
        </p>
      )}
    </div>
  );
}
