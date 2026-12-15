
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  ShieldCheck,
  FileText,
  Plus,
  Trash2,
  CheckCircle2,
  XCircle,
  AlertCircle,
  LoaderCircle,
  ClipboardList,
  ChevronDown,
} from "lucide-react";

type ReviewActionsProps = {
  applicationId: string;
  status: string;
};

type RequestedDocument = {
  name: string;
  reason: string;
  instructions: string;
};

const emptyDocument: RequestedDocument = {
  name: "",
  reason: "",
  instructions: "",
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
  const [showDocumentForm, setShowDocumentForm] = useState(false);

  const [documents, setDocuments] = useState<RequestedDocument[]>([
    { ...emptyDocument },
  ]);

  const isReviewed = ["approved", "rejected"].includes(status);

  function updateDocument(
    index: number,
    field: keyof RequestedDocument,
    value: string
  ) {
    setDocuments((previous) =>
      previous.map((document, i) =>
        i === index ? { ...document, [field]: value } : document
      )
    );
  }

  function addDocument() {
    if (documents.length >= 20) {
      setError("You can request a maximum of 20 documents at a time.");
      return;
    }

    setError("");
    setDocuments((previous) => [...previous, { ...emptyDocument }]);
  }

  function removeDocument(index: number) {
    setDocuments((previous) =>
      previous.filter((_, i) => i !== index)
    );
  }

  async function handleReview(
    action: "approve" | "request_more_info" | "reject"
  ) {
    setMessage("");
    setError("");

    if (action === "request_more_info") {
      if (
        documents.length === 0 ||
        documents.some(
          (document) =>
            !document.name.trim() || !document.reason.trim()
        )
      ) {
        setError(
          "Enter a document name and reason for every requested document."
        );
        return;
      }
    }

    const confirmations = {
      approve: "Are you sure you want to approve this company application?",
      request_more_info:
        "Are you sure you want to request these documents from this company?",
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
            ...(action === "request_more_info"
              ? {
                  documents: documents.map((document) => ({
                    name: document.name.trim(),
                    reason: document.reason.trim(),
                    instructions: document.instructions.trim(),
                  })),
                }
              : {}),
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || "Unable to review application."
        );
      }

      setMessage(
        action === "request_more_info"
          ? `${data.requestedDocuments} document request(s) saved successfully.`
          : data.message
      );

      setNote("");
      setDocuments([{ ...emptyDocument }]);
      setShowDocumentForm(false);

      router.refresh();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Something went wrong."
      );
    } finally {
      setLoading(false);
    }
  }

  if (isReviewed) {
    return (
      <section className="font-[Helvetica,Arial,sans-serif]">
        <div className="flex items-start gap-3 rounded-xl bg-[#40233D]/[0.06] p-4">
          <ShieldCheck
            size={20}
            className="mt-0.5 shrink-0 text-[#40233D]"
          />

          <div>
            <h3 className="text-sm font-bold text-[#40233D]">
              Application review completed
            </h3>

            <p className="mt-1 text-xs leading-5 text-[#806D7A]">
              This application has already been {status}.
            </p>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="font-[Helvetica,Arial,sans-serif]">
      <div className="mb-6 flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#40233D]/[0.06] text-[#40233D]">
          <ShieldCheck size={19} />
        </div>

        <div>
          <h3 className="text-sm font-bold text-[#40233D]">
            Review application
          </h3>

          <p className="mt-1 text-xs text-[#A18D98]">
            Record your decision on this company application.
          </p>
        </div>
      </div>

      {/* Internal review note */}
      <div>
        <label
          htmlFor="review-note"
          className="mb-2 block text-xs font-bold text-[#40233D]"
        >
          Internal review note
          <span className="ml-1 font-normal text-[#A18D98]">
            (Optional)
          </span>
        </label>

        <textarea
          id="review-note"
          value={note}
          onChange={(event) => setNote(event.target.value)}
          placeholder="Add a note about your decision..."
          rows={4}
          disabled={loading}
          className="w-full rounded-xl border border-[#E9D7C2] bg-[#FFF9EF] p-4 text-sm text-[#40233D] outline-none transition placeholder:text-[#B6A5AD] focus:border-[#FF5146] focus:ring-2 focus:ring-[#FF5146]/10 disabled:opacity-50"
        />
      </div>

      {/* Additional document requests */}
      <div className="mt-6 overflow-hidden rounded-2xl border border-[#E9D7C2] bg-[#FFF9EF]">
        <button
          type="button"
          disabled={loading}
          onClick={() => {
            setShowDocumentForm((previous) => !previous);
            setError("");
          }}
          className="flex w-full items-center justify-between gap-4 p-5 text-left transition hover:bg-[#FBE9CF]/40 disabled:opacity-50"
        >
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#FF5146]/10 text-[#FF5146]">
              <FileText size={19} />
            </div>

            <div>
              <h4 className="text-sm font-bold text-[#40233D]">
                Request additional documents
              </h4>

              <p className="mt-1 text-xs text-[#A18D98]">
                Specify what the company needs to submit.
              </p>
            </div>
          </div>

          <ChevronDown
            size={18}
            className={`shrink-0 text-[#806D7A] transition-transform ${
              showDocumentForm ? "rotate-180" : ""
            }`}
          />
        </button>

        {showDocumentForm && (
          <div className="border-t border-[#E9D7C2] p-4 sm:p-5">
            <div className="mb-5 flex items-center justify-between">
              <p className="text-xs font-bold text-[#40233D]">
                Requested documents
              </p>

              <span className="rounded-full bg-[#FBE9CF] px-3 py-1 text-[10px] font-bold text-[#806D7A]">
                {documents.length} / 20
              </span>
            </div>

            <div className="space-y-4">
              {documents.map((document, index) => (
                <div
                  key={index}
                  className="rounded-xl border border-[#E9D7C2] bg-white p-4"
                >
                  <div className="mb-5 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#40233D]/[0.06] text-xs font-bold text-[#40233D]">
                        {index + 1}
                      </span>

                      <h5 className="text-xs font-bold text-[#40233D]">
                        Document request
                      </h5>
                    </div>

                    {documents.length > 1 && (
                      <button
                        type="button"
                        disabled={loading}
                        onClick={() => removeDocument(index)}
                        className="inline-flex items-center gap-1.5 rounded-lg px-2 py-1.5 text-[11px] font-semibold text-[#FF5146] transition hover:bg-[#FF5146]/10 disabled:opacity-50"
                      >
                        <Trash2 size={13} />
                        Remove
                      </button>
                    )}
                  </div>

                  <div className="space-y-4">
                    <div>
                      <label
                        htmlFor={`document-name-${index}`}
                        className="mb-2 block text-xs font-bold text-[#40233D]"
                      >
                        Document name *
                      </label>

                      <input
                        id={`document-name-${index}`}
                        type="text"
                        value={document.name}
                        onChange={(event) =>
                          updateDocument(index, "name", event.target.value)
                        }
                        placeholder="e.g. CAC Certificate"
                        disabled={loading}
                        className="w-full rounded-xl border border-[#E9D7C2] bg-[#FFF9EF] p-3 text-sm text-[#40233D] outline-none transition placeholder:text-[#B6A5AD] focus:border-[#FF5146] disabled:opacity-50"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor={`document-reason-${index}`}
                        className="mb-2 block text-xs font-bold text-[#40233D]"
                      >
                        Reason for request *
                      </label>

                      <textarea
                        id={`document-reason-${index}`}
                        value={document.reason}
                        onChange={(event) =>
                          updateDocument(index, "reason", event.target.value)
                        }
                        placeholder="Explain why this document is required."
                        rows={3}
                        disabled={loading}
                        className="w-full rounded-xl border border-[#E9D7C2] bg-[#FFF9EF] p-3 text-sm text-[#40233D] outline-none transition placeholder:text-[#B6A5AD] focus:border-[#FF5146] disabled:opacity-50"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor={`document-instructions-${index}`}
                        className="mb-2 block text-xs font-bold text-[#40233D]"
                      >
                        Upload instructions
                        <span className="ml-1 font-normal text-[#A18D98]">
                          (Optional)
                        </span>
                      </label>

                      <textarea
                        id={`document-instructions-${index}`}
                        value={document.instructions}
                        onChange={(event) =>
                          updateDocument(
                            index,
                            "instructions",
                            event.target.value
                          )
                        }
                        placeholder="e.g. Upload a clear PDF or image."
                        rows={2}
                        disabled={loading}
                        className="w-full rounded-xl border border-[#E9D7C2] bg-[#FFF9EF] p-3 text-sm text-[#40233D] outline-none transition placeholder:text-[#B6A5AD] focus:border-[#FF5146] disabled:opacity-50"
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <button
              type="button"
              disabled={loading || documents.length >= 20}
              onClick={addDocument}
              className="mt-4 inline-flex items-center gap-2 rounded-xl border border-dashed border-[#FF5146]/50 px-4 py-3 text-xs font-bold text-[#FF5146] transition hover:bg-[#FF5146]/5 disabled:opacity-50"
            >
              <Plus size={15} />
              Add another document
            </button>

            <p className="mt-3 text-[10px] text-[#A18D98]">
              You can request up to 20 documents at a time.
            </p>
          </div>
        )}
      </div>

      {/* Feedback */}
      {error && (
        <div
          role="alert"
          className="mt-5 flex items-start gap-2 rounded-xl bg-[#FF5146]/10 p-4 text-xs leading-5 text-[#D9433B]"
        >
          <AlertCircle size={16} className="mt-0.5 shrink-0" />
          {error}
        </div>
      )}

      {message && (
        <div
          role="status"
          className="mt-5 flex items-start gap-2 rounded-xl bg-[#40233D]/[0.06] p-4 text-xs leading-5 text-[#40233D]"
        >
          <CheckCircle2 size={16} className="mt-0.5 shrink-0" />
          {message}
        </div>
      )}

      {/* Decision buttons */}
      <div className="mt-6 border-t border-[#E9D7C2] pt-5">
        <p className="mb-4 text-xs font-bold text-[#40233D]">
          Application decision
        </p>

        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            disabled={loading}
            onClick={() => handleReview("approve")}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#40233D] px-5 py-3 text-xs font-bold text-[#FBE9CF] transition hover:bg-[#51334C] disabled:cursor-not-allowed disabled:opacity-50"
          >
            {loading ? (
              <LoaderCircle size={15} className="animate-spin" />
            ) : (
              <CheckCircle2 size={15} />
            )}
            {loading ? "Processing..." : "Approve application"}
          </button>

          <button
            type="button"
            disabled={loading}
            onClick={() => {
              if (!showDocumentForm) {
                setShowDocumentForm(true);
                setError(
                  "Add at least one document before submitting your request."
                );
                return;
              }

              handleReview("request_more_info");
            }}
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#E9D7C2] bg-[#FBE9CF] px-5 py-3 text-xs font-bold text-[#40233D] transition hover:bg-[#F4DFC0] disabled:cursor-not-allowed disabled:opacity-50"
          >
            <ClipboardList size={15} />
            Request more information
          </button>

          <button
            type="button"
            disabled={loading}
            onClick={() => handleReview("reject")}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#FF5146] px-5 py-3 text-xs font-bold text-white transition hover:bg-[#E9433B] disabled:cursor-not-allowed disabled:opacity-50"
          >
            {loading ? (
              <LoaderCircle size={15} className="animate-spin" />
            ) : (
              <XCircle size={15} />
            )}
            {loading ? "Processing..." : "Reject application"}
          </button>
        </div>
      </div>
    </section>
  );
}
