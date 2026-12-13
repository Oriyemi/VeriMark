
"use client";

import { useCallback, useEffect, useState } from "react";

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
          : "Unable to load document requests."
      );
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
      setFiles((previous) => ({
        ...previous,
        [requestId]: null,
      }));

      await loadRequests();
    } catch (error) {
      setMessage(
        error instanceof Error
          ? error.message
          : "Unable to upload document."
      );
    } finally {
      setUploading(null);
    }
  }

  return (
    <section className="rounded-2xl border border-[#E2E8F0] bg-white p-6">
      <div>
        <h2 className="text-lg font-semibold text-[#0F172A]">
          Outstanding document requests
        </h2>
        <p className="mt-1 text-sm text-[#64748B]">
          Upload the documents requested by VeriMark Administration.
        </p>
      </div>

      {message && (
        <p
          role="status"
          className="mt-4 rounded-lg bg-[#F8FAFC] p-3 text-sm text-[#475569]"
        >
          {message}
        </p>
      )}

      {loading ? (
        <p className="mt-6 text-sm text-[#64748B]">
          Loading document requests...
        </p>
      ) : requests.length === 0 ? (
        <div className="mt-6 rounded-xl bg-[#F8FAFC] px-5 py-10 text-center">
          <h3 className="font-medium text-[#0F172A]">
            No outstanding requests
          </h3>
          <p className="mt-2 text-sm text-[#64748B]">
            You currently have no documents waiting for submission or review.
          </p>
        </div>
      ) : (
        <div className="mt-6 space-y-4">
          {requests.map((request) => {
            const canUpload = ["pending", "rejected"].includes(
              request.status
            );

            return (
              <div
                key={request.id}
                className="rounded-xl border border-[#E2E8F0] p-5"
              >
                <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
                  <div>
                    <h3 className="font-semibold text-[#0F172A]">
                      {request.document_name}
                    </h3>

                    <p className="mt-2 text-sm text-[#64748B]">
                      {request.reason}
                    </p>

                    {request.instructions && (
                      <p className="mt-3 text-sm text-[#475569]">
                        {request.instructions}
                      </p>
                    )}
                  </div>

                  <span className="w-fit rounded-full bg-amber-50 px-3 py-1 text-xs font-medium capitalize text-amber-700">
                    {request.status.replaceAll("_", " ")}
                  </span>
                </div>

                <p className="mt-4 text-xs text-[#94A3B8]">
                  Requested:{" "}
                  {new Date(request.requested_at).toLocaleDateString("en-NG")}
                </p>

                {canUpload && (
                  <div className="mt-5 border-t border-[#E2E8F0] pt-5">
                    <label
                      htmlFor={`document-${request.id}`}
                      className="block text-sm font-medium text-[#334155]"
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
                      className="mt-2 block w-full text-sm text-[#64748B] file:mr-4 file:rounded-lg file:border-0 file:bg-[#F1F5F9] file:px-4 file:py-2 file:font-medium file:text-[#334155]"
                    />

                    <p className="mt-2 text-xs text-[#94A3B8]">
                      PDF, JPEG, PNG or WebP. Maximum size: 10 MB.
                    </p>

                    <button
                      type="button"
                      onClick={() => uploadDocument(request.id)}
                      disabled={!files[request.id] || uploading !== null}
                      className="mt-4 rounded-lg bg-[#701E47] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#581638] disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      {uploading === request.id
                        ? "Uploading..."
                        : "Upload document"}
                    </button>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
