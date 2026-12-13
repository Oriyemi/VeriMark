"use client";

import { useState } from "react";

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
        { method: "POST" }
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
    <div>
      <button
        type="button"
        onClick={handleRevoke}
        disabled={loading}
        className="rounded-lg border border-red-200 px-3 py-2 text-xs font-medium text-red-600 hover:bg-red-50 disabled:opacity-50"
      >
        {loading ? "Revoking..." : "Revoke"}
      </button>

      {message && (
        <p className="mt-2 text-xs text-red-600" role="alert">
          {message}
        </p>
      )}
    </div>
  );
}