
"use client";

import { useState } from "react";
import {
  FileText,
  ExternalLink,
  CheckCircle2,
  XCircle,
  LoaderCircle,
  AlertCircle,
  ShieldCheck,
} from "lucide-react";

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
  const [messageType, setMessageType] = useState<"success" | "error" | "info">(
    "info"
  );

  async function viewDocument() {
    setLoading(true);
    setMessage("");
    setDocumentUrl("");

    try {
      const response = await fetch(
        `/api/admin/document-requests/${documentId}/review`
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to open document.");
      }

      setDocumentUrl(data.url);
      setMessage("Your private document link is ready.");
      setMessageType("success");
    } catch (error) {
      setMessage(
        error instanceof Error ? error.message : "Unable to open document."
      );
      setMessageType("error");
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
    setDocumentUrl("");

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
      setMessage(data.message || "Document review completed.");
      setMessageType("success");
    } catch (error) {
      setMessage(
        error instanceof Error ? error.message : "Unable to review document."
      );
      setMessageType("error");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mt-5 border-t border-[#E9D7C2] pt-5 font-[Helvetica,Arial,sans-serif]">
      {status === "submitted" ? (
        <div>
          <div className="mb-4 flex items-center gap-2">
            <ShieldCheck size={16} className="text-[#40233D]" />
            <p className="text-xs font-bold text-[#40233D]">
              Review submitted document
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={viewDocument}
              disabled={loading}
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#40233D]/20 bg-[#FFF9EF] px-4 py-2.5 text-xs font-bold text-[#40233D] transition hover:bg-[#FBE9CF] disabled:cursor-not-allowed disabled:opacity-50"
            >
              {loading ? (
                <LoaderCircle size={15} className="animate-spin" />
              ) : (
                <FileText size={15} />
              )}
              {loading ? "Please wait..." : "View document"}
            </button>

            <button
              type="button"
              onClick={() => reviewDocument("accepted")}
              disabled={loading}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#40233D] px-4 py-2.5 text-xs font-bold text-[#FBE9CF] transition hover:bg-[#51334C] disabled:cursor-not-allowed disabled:opacity-50"
            >
              {loading ? (
                <LoaderCircle size={15} className="animate-spin" />
              ) : (
                <CheckCircle2 size={15} />
              )}
              Accept document
            </button>

            <button
              type="button"
              onClick={() => reviewDocument("rejected")}
              disabled={loading}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#FF5146] px-4 py-2.5 text-xs font-bold text-white transition hover:bg-[#E9433B] disabled:cursor-not-allowed disabled:opacity-50"
            >
              <XCircle size={15} />
              Reject document
            </button>
          </div>
        </div>
      ) : (
        <div className="flex items-start gap-3 rounded-xl bg-[#FBE9CF]/60 p-4">
          <CheckCircle2 size={17} className="mt-0.5 shrink-0 text-[#40233D]" />

          <p className="text-xs leading-5 text-[#806D7A]">
            This document has already been reviewed or is awaiting submission.
          </p>
        </div>
      )}

      {documentUrl && (
        <a
          href={documentUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-4 inline-flex items-center gap-2 rounded-xl border border-[#E9D7C2] bg-[#FFF9EF] px-4 py-3 text-xs font-bold text-[#40233D] transition hover:bg-[#FBE9CF]"
        >
          <FileText size={15} />
          Open private document
          <ExternalLink size={13} />
        </a>
      )}

      {message && (
        <div
          role="status"
          className={`mt-4 flex items-start gap-2 rounded-xl p-3 text-xs leading-5 ${
            messageType === "success"
              ? "bg-[#40233D]/[0.06] text-[#40233D]"
              : messageType === "error"
                ? "bg-[#FF5146]/10 text-[#D9433B]"
                : "bg-[#FBE9CF] text-[#806D7A]"
          }`}
        >
          {messageType === "error" ? (
            <AlertCircle size={15} className="mt-0.5 shrink-0" />
          ) : (
            <CheckCircle2 size={15} className="mt-0.5 shrink-0" />
          )}
          <span>{message}</span>
        </div>
      )}
    </div>
  );
}
