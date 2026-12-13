
"use client";

import { useState } from "react";

type Props = {
  documentId: string;
  status: string;
};

export default function DocumentRequestActions({
  documentId,
  status: initialStatus,
}: Props) {
  const [status, setStatus] = useState(initialStatus);
  const [documentUrl, setDocumentUrl] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  async function viewDocument() {
    setLoading(true);
    setMessage("");

    try {
      const response = await fetch(
       `/api/admin/document-requests/${documentId}/review`
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to open document.");
      }

      setDocumentUrl(data.url);
    } catch (error) {
      setMessage(
        error instanceof Error ? error.message : "Unable to open document."
      );
    } finally {
      setLoading(false);
    }
  }

  async function reviewDocument(nextStatus: "accepted" | "rejected") {
    const confirmed = window.confirm(
      `Are you sure you want to ${nextStatus} this document?`
    );

    if (!confirmed) return;

    setLoading(true);
    setMessage("");

    try {
      const response = await fetch(
        `/api/admin/document-requests/${documentId}/review`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ status: nextStatus }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to review document.");
      }

      setStatus(nextStatus);
      setDocumentUrl("");
      setMessage(data.message);
    } catch (error) {
      setMessage(
        error instanceof Error ? error.message : "Unable to review document."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mt-5 border-t border-[#E9ECF2] pt-4">
      {status === "submitted" ? (
        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            onClick={viewDocument}
            disabled={loading}
            className="rounded-lg border border-[#315CF5] px-4 py-2 text-sm font-medium text-[#315CF5] disabled:opacity-50"
          >
            {loading ? "Please wait..." : "View submitted document"}
          </button>

          <button
            type="button"
            onClick={() => reviewDocument("accepted")}
            disabled={loading}
            className="rounded-lg bg-green-600 px-4 py-2 text-sm font-medium text-white disabled:opacity-50"
          >
            Accept
          </button>

          <button
            type="button"
            onClick={() => reviewDocument("rejected")}
            disabled={loading}
            className="rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white disabled:opacity-50"
          >
            Reject
          </button>
        </div>
      ) : (
        <p className="text-sm text-[#64748B]">
          This document has already been reviewed or is awaiting submission.
        </p>
      )}

      {documentUrl && (
        <a
          href={documentUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-4 inline-block text-sm font-medium text-[#315CF5] underline"
        >
          Open private document
        </a>
      )}

      {message && (
        <p role="status" className="mt-3 text-sm text-[#475569]">
          {message}
        </p>
      )}
    </div>
  );
}
