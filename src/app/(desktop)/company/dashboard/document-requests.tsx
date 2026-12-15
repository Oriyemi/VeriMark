
"use client";

import { useCallback, useEffect, useState } from "react";
import {
  FileText,
  Upload,
  CheckCircle2,
  Clock3,
  AlertCircle,
  RefreshCw,
} from "lucide-react";

type DocumentRequest = {
  id: string;
  document_name: string;
  reason: string;
  instructions: string | null;
  status: string;
  requested_at: string;
  submitted_at: string | null;
};

export default function DocumentRequests() {
  const [requests, setRequests] = useState<DocumentRequest[]>([]);
  const [files, setFiles] = useState<Record<string, File | null>>({});
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState<string | null>(null);
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState<"success" | "error" | "info">("info");

  const loadRequests = useCallback(async () => {
    try {
      const response = await fetch("/api/company/document-requests", {
        cache: "no-store",
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to load document requests.");
      }

      setRequests(data.requests || []);
    } catch (error) {
      setMessage(
        error instanceof Error
          ? error.message
          : "Unable to load document requests.",
      );
      setMessageType("error");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadRequests();
  }, [loadRequests]);

  async function uploadDocument(requestId: string) {
    const file = files[requestId];

    if (!file) {
      setMessage("Select a document before uploading.");
      setMessageType("error");
      return;
    }

    setUploading(requestId);
    setMessage("");

    try {
      const formData = new FormData();
      formData.append("requestId", requestId);
      formData.append("file", file);

      const response = await fetch("/api/company/document-requests", {
        method: "POST",
        body: formData,
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Document upload failed.");
      }

      setMessage("Document uploaded successfully.");
      setMessageType("success");

      setFiles((previous) => ({
        ...previous,
        [requestId]: null,
      }));

      await loadRequests();
    } catch (error) {
      setMessage(
        error instanceof Error
          ? error.message
          : "Unable to upload document.",
      );
      setMessageType("error");
    } finally {
      setUploading(null);
    }
  }

  function statusStyle(status: string) {
    switch (status) {
      case "approved":
        return "bg-[#E8F0E8] text-[#386342]";
      case "rejected":
        return "bg-[#FF5146]/10 text-[#B83C34]";
      case "submitted":
        return "bg-[#FBE9CF] text-[#946B35]";
      default:
        return "bg-[#EAE3E9] text-[#806D7A]";
    }
  }

  function statusIcon(status: string) {
    switch (status) {
      case "approved":
        return <CheckCircle2 size={13} />;
      case "rejected":
        return <AlertCircle size={13} />;
      case "submitted":
        return <Clock3 size={13} />;
      default:
        return <FileText size={13} />;
    }
  }

  return (
    <section className="rounded-2xl border border-[#E9D7C2] bg-[#FFF9EF] p-5 shadow-sm sm:p-6">
      {/* Heading */}
      <div className="flex items-start gap-3">
        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#FBE9CF] text-[#40233D]">
          <FileText size={21} />
        </div>

        <div>
          <h2 className="text-lg font-semibold text-[#40233D]">
            Outstanding document requests
          </h2>
          <p className="mt-1 text-sm leading-6 text-[#806D7A]">
            Upload the documents requested by VeriMark Administration.
          </p>
        </div>
      </div>

      {/* Feedback message */}
      {message && (
        <div
          role="status"
          className={`mt-5 flex items-start gap-2 rounded-xl p-4 text-sm ${
            messageType === "success"
              ? "bg-[#E8F0E8] text-[#386342]"
              : messageType === "error"
                ? "bg-[#FF5146]/10 text-[#A8322C]"
                : "bg-[#FBE9CF] text-[#806D7A]"
          }`}
        >
          {messageType === "success" ? (
            <CheckCircle2 size={17} className="mt-0.5 shrink-0" />
          ) : messageType === "error" ? (
            <AlertCircle size={17} className="mt-0.5 shrink-0" />
          ) : (
            <Clock3 size={17} className="mt-0.5 shrink-0" />
          )}
          <p>{message}</p>
        </div>
      )}

      {/* Loading */}
      {loading ? (
        <div className="flex items-center gap-3 py-10 text-sm text-[#806D7A]">
          <RefreshCw size={17} className="animate-spin" />
          Loading document requests...
        </div>
      ) : requests.length === 0 ? (
        /* Empty state */
        <div className="mt-6 rounded-xl border border-dashed border-[#E9D7C2] bg-[#FBE9CF]/40 px-5 py-12 text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#FFF9EF] text-[#40233D]">
            <CheckCircle2 size={25} />
          </div>

          <h3 className="mt-4 font-semibold text-[#40233D]">
            No outstanding requests
          </h3>

          <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-[#806D7A]">
            You currently have no documents waiting for submission or
            review.
          </p>
        </div>
      ) : (
        /* Request list */
        <div className="mt-6 space-y-4">
          {requests.map((request) => {
            const canUpload = ["pending", "rejected"].includes(
              request.status,
            );

            return (
              <article
                key={request.id}
                className="rounded-xl border border-[#E9D7C2] bg-white p-5"
              >
                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
                  <div className="flex items-start gap-3">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#FBE9CF] text-[#40233D]">
                      <FileText size={18} />
                    </div>

                    <div>
                      <h3 className="font-semibold text-[#40233D]">
                        {request.document_name}
                      </h3>

                      <p className="mt-2 text-sm leading-6 text-[#806D7A]">
                        {request.reason}
                      </p>

                      {request.instructions && (
                        <div className="mt-3 rounded-lg bg-[#FBE9CF]/60 p-3">
                          <p className="text-xs font-semibold text-[#40233D]">
                            Additional instructions
                          </p>
                          <p className="mt-1 text-sm leading-6 text-[#806D7A]">
                            {request.instructions}
                          </p>
                        </div>
                      )}
                    </div>
                  </div>

                  <span
                    className={`inline-flex w-fit shrink-0 items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold capitalize ${statusStyle(request.status)}`}
                  >
                    {statusIcon(request.status)}
                    {request.status.replaceAll("_", " ")}
                  </span>
                </div>

                <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2 border-t border-[#E9D7C2] pt-4 text-xs text-[#806D7A]">
                  <p>
                    Requested:{" "}
                    {new Date(request.requested_at).toLocaleDateString("en-NG")}
                  </p>

                  {request.submitted_at && (
                    <p>
                      Submitted:{" "}
                      {new Date(request.submitted_at).toLocaleDateString("en-NG")}
                    </p>
                  )}
                </div>

                {canUpload && (
                  <div className="mt-5 border-t border-[#E9D7C2] pt-5">
                    <label
                      htmlFor={`document-${request.id}`}
                      className="block text-sm font-semibold text-[#40233D]"
                    >
                      Select document
                    </label>

                    <input
                      id={`document-${request.id}`}
                      type="file"
                      accept=".pdf,.jpg,.jpeg,.png,.webp"
                      onChange={(event) =>
                        setFiles((previous) => ({
                          ...previous,
                          [request.id]: event.target.files?.[0] || null,
                        }))
                      }
                      className="mt-3 block w-full text-sm text-[#806D7A] file:mr-4 file:rounded-lg file:border-0 file:bg-[#FBE9CF] file:px-4 file:py-2.5 file:font-semibold file:text-[#40233D] file:transition hover:file:bg-[#F2DCC0]"
                    />

                    <p className="mt-2 text-xs text-[#A18D98]">
                      PDF, JPEG, PNG or WebP. Maximum size: 10 MB.
                    </p>

                    {files[request.id] && (
                      <p className="mt-2 break-all text-xs font-medium text-[#40233D]">
                        Selected: {files[request.id]?.name}
                      </p>
                    )}

                    <button
                      type="button"
                      onClick={() => uploadDocument(request.id)}
                      disabled={!files[request.id] || uploading !== null}
                      className="mt-5 inline-flex items-center justify-center gap-2 rounded-xl bg-[#FF5146] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#E9443B] disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      <Upload size={16} />
                      {uploading === request.id
                        ? "Uploading..."
                        : "Upload document"}
                    </button>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
