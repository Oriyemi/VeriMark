
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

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
    setDocuments((previous) => [
      ...previous,
      { ...emptyDocument },
    ]);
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

      <div className="mt-5 rounded-xl border border-amber-200 bg-amber-50/50 p-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h4 className="font-semibold text-[#172033]">
              Request additional documents
            </h4>

            <p className="mt-1 text-sm text-[#7B8494]">
              Specify exactly what the company needs to submit.
            </p>
          </div>

          <button
            type="button"
            disabled={loading}
            onClick={() => {
              setShowDocumentForm((previous) => !previous);
              setError("");
            }}
            className="rounded-lg border border-amber-300 px-4 py-2 text-sm font-semibold text-amber-800 hover:bg-amber-100 disabled:opacity-50"
          >
            {showDocumentForm ? "Hide form" : "Add document requests"}
          </button>
        </div>

        {showDocumentForm && (
          <div className="mt-5 space-y-5">
            {documents.map((document, index) => (
              <div
                key={index}
                className="rounded-lg border border-[#E9ECF2] bg-white p-4"
              >
                <div className="mb-4 flex items-center justify-between">
                  <h5 className="text-sm font-semibold text-[#172033]">
                    Document {index + 1}
                  </h5>

                  {documents.length > 1 && (
                    <button
                      type="button"
                      disabled={loading}
                      onClick={() => removeDocument(index)}
                      className="text-sm font-medium text-red-600 hover:text-red-700"
                    >
                      Remove
                    </button>
                  )}
                </div>

                <div className="space-y-4">
                  <div>
                    <label
                      htmlFor={`document-name-${index}`}
                      className="mb-2 block text-sm font-medium text-[#172033]"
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
                      className="w-full rounded-lg border border-[#E9ECF2] p-3 text-sm text-[#172033] outline-none focus:border-[#315CF5]"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor={`document-reason-${index}`}
                      className="mb-2 block text-sm font-medium text-[#172033]"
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
                      className="w-full rounded-lg border border-[#E9ECF2] p-3 text-sm text-[#172033] outline-none focus:border-[#315CF5]"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor={`document-instructions-${index}`}
                      className="mb-2 block text-sm font-medium text-[#172033]"
                    >
                      Upload instructions (optional)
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
                      className="w-full rounded-lg border border-[#E9ECF2] p-3 text-sm text-[#172033] outline-none focus:border-[#315CF5]"
                    />
                  </div>
                </div>
              </div>
            ))}

            <button
              type="button"
              disabled={loading || documents.length >= 20}
              onClick={addDocument}
              className="rounded-lg border border-dashed border-[#315CF5] px-4 py-2.5 text-sm font-semibold text-[#315CF5] hover:bg-blue-50 disabled:opacity-50"
            >
              + Add another document
            </button>

            <p className="text-xs text-[#7B8494]">
              You can request up to 20 documents at a time.
            </p>
          </div>
        )}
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
          onClick={() => {
            if (!showDocumentForm) {
              setShowDocumentForm(true);
              setError("Add at least one document before submitting your request.");
              return;
            }

            handleReview("request_more_info");
          }}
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
          {loading ? "Processing..." : "Reject application"}
        </button>
      </div>
    </section>
  );
}
