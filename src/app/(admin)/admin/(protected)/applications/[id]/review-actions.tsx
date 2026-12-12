
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

type ReviewActionsProps = {
  applicationId: string;
  status: string;
};

export default function ReviewActions({
  applicationId,
  status,
}: ReviewActionsProps) {
  const router = useRouter();

  const [note, setNote] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const isReviewed = ["approved", "rejected"].includes(status);

  async function handleReview(
    action: "approve" | "request_more_info" | "reject"
  ) {
    setMessage("");
    setError("");

    const confirmations = {
      approve: "Are you sure you want to approve this company application?",
      request_more_info: "Request more information from this company?",
      reject: "Are you sure you want to reject this company application?",
    };

    if (!window.confirm(confirmations[action])) {
      return;
    }

    setLoading(true);

    try {
      const response = await fetch(
        `/api/admin/applications/${applicationId}/review`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            action,
            note,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to review application.");
      }

      setMessage(data.message);
      setNote("");

      router.refresh();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong."
      );
    } finally {
      setLoading(false);
    }
  }

  if (isReviewed) {
    return (
      <section className="rounded-xl border border-[#E9ECF2] bg-white p-6">
        <h3 className="font-semibold text-[#172033]">
          Application review
        </h3>

        <p className="mt-2 text-sm text-[#7B8494]">
          This application has already been {status}.
        </p>
      </section>
    );
  }

  return (
    <section className="rounded-xl border border-[#E9ECF2] bg-white p-6">
      <h3 className="font-semibold text-[#172033]">
        Review application
      </h3>

      <p className="mt-1 text-sm text-[#7B8494]">
        Record your decision on this company application.
      </p>

      <div className="mt-5">
        <label
          htmlFor="review-note"
          className="mb-2 block text-sm font-medium text-[#172033]"
        >
          Internal review note
        </label>

        <textarea
          id="review-note"
          value={note}
          onChange={(event) => setNote(event.target.value)}
          placeholder="Add a note about your decision (optional)"
          rows={4}
          disabled={loading}
          className="w-full rounded-lg border border-[#E9ECF2] p-3 text-sm text-[#172033] outline-none focus:border-[#315CF5]"
        />
      </div>

      {error && (
        <p className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-700">
          {error}
        </p>
      )}

      {message && (
        <p className="mt-4 rounded-lg bg-green-50 p-3 text-sm text-green-700">
          {message}
        </p>
      )}

      <div className="mt-5 flex flex-wrap gap-3">
        <button
          type="button"
          disabled={loading}
          onClick={() => handleReview("approve")}
          className="rounded-lg bg-green-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-green-700 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {loading ? "Processing..." : "Approve application"}
        </button>

        <button
          type="button"
          disabled={loading}
          onClick={() => handleReview("request_more_info")}
          className="rounded-lg bg-amber-500 px-4 py-2.5 text-sm font-semibold text-white hover:bg-amber-600 disabled:cursor-not-allowed disabled:opacity-50"
        >
          Request more information
        </button>

        <button
          type="button"
          disabled={loading}
          onClick={() => handleReview("reject")}
          className="rounded-lg bg-red-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-50"
        >
          Reject application
        </button>
      </div>
    </section>
  );
}
