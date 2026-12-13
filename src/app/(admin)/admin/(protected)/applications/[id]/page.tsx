
import Link from "next/link";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import ReviewActions from "./review-actions";
import DocumentRequestActions from "./document-request-actions";

export const instant = false;

type Application = {
  id: string;
  registered_name: string;
  registration_number: string;
  industry: string;
  contact_name: string;
  contact_email: string;
  phone: string | null;
  documents: unknown;
  internal_notes: string | null;
  status: string;
  reviewed_at: Date | null;
  created_at: Date;
  updated_at: Date;
};

type DocumentRequest = {
  id: string;
  document_name: string;
  reason: string;
  instructions: string | null;
  status: string;
  original_filename: string | null;
  requested_at: Date;
  submitted_at: Date | null;
  reviewed_at: Date | null;
};

function formatDate(value: Date | null) {
  if (!value) return "Not yet";
  return new Date(value).toLocaleString();
}

function statusStyle(status: string) {
  switch (status) {
    case "accepted":
      return "bg-green-50 text-green-700";
    case "submitted":
      return "bg-blue-50 text-blue-700";
    case "rejected":
      return "bg-red-50 text-red-700";
    default:
      return "bg-amber-50 text-amber-700";
  }
}

export default async function ApplicationDetailsPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  const result = await db.query(
    `SELECT
      id,
      registered_name,
      registration_number,
      industry,
      contact_name,
      contact_email,
      phone,
      documents,
      internal_notes,
      status,
      reviewed_at,
      created_at,
      updated_at
    FROM company_applications
    WHERE id = $1
    LIMIT 1`,
    [id]
  );

  if (result.rows.length === 0) {
    notFound();
  }

  const application = result.rows[0] as Application;

  const documentRequestsResult = await db.query(
    `SELECT
      id,
      document_name,
      reason,
      instructions,
      status,
      original_filename,
      requested_at,
      submitted_at,
      reviewed_at
    FROM document_requests
    WHERE application_id = $1
    ORDER BY requested_at DESC`,
    [id]
  );

  const documentRequests =
    documentRequestsResult.rows as DocumentRequest[];

  return (
    <div className="mx-auto max-w-5xl">
      <Link
        href="/admin/applications"
        className="text-sm font-medium text-[#315CF5] hover:underline"
      >
        ← Back to applications
      </Link>

      <div className="mb-8 mt-6">
        <p className="text-sm font-medium text-[#315CF5]">
          Company application
        </p>

        <h2 className="mt-1 text-2xl font-bold text-[#172033]">
          {application.registered_name}
        </h2>

        <p className="mt-2 text-sm text-[#7B8494]">
          Application reference: {application.id}
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <section className="rounded-xl border border-[#E9ECF2] bg-white p-6">
          <h3 className="mb-5 font-semibold text-[#172033]">
            Company information
          </h3>

          <div className="space-y-4">
            <div>
              <p className="text-xs text-[#7B8494]">Registered company name</p>
              <p className="mt-1 text-sm font-medium text-[#172033]">
                {application.registered_name}
              </p>
            </div>

            <div>
              <p className="text-xs text-[#7B8494]">Registration number</p>
              <p className="mt-1 text-sm font-medium text-[#172033]">
                {application.registration_number}
              </p>
            </div>

            <div>
              <p className="text-xs text-[#7B8494]">Industry</p>
              <p className="mt-1 text-sm font-medium text-[#172033]">
                {application.industry}
              </p>
            </div>
          </div>
        </section>

        <section className="rounded-xl border border-[#E9ECF2] bg-white p-6">
          <h3 className="mb-5 font-semibold text-[#172033]">
            Contact information
          </h3>

          <div className="space-y-4">
            <div>
              <p className="text-xs text-[#7B8494]">Contact person</p>
              <p className="mt-1 text-sm font-medium text-[#172033]">
                {application.contact_name}
              </p>
            </div>

            <div>
              <p className="text-xs text-[#7B8494]">Email address</p>
              <p className="mt-1 text-sm font-medium text-[#172033]">
                {application.contact_email}
              </p>
            </div>

            <div>
              <p className="text-xs text-[#7B8494]">Phone number</p>
              <p className="mt-1 text-sm font-medium text-[#172033]">
                {application.phone || "Not provided"}
              </p>
            </div>
          </div>
        </section>

        <section className="rounded-xl border border-[#E9ECF2] bg-white p-6">
          <h3 className="mb-4 font-semibold text-[#172033]">
            Submitted documents
          </h3>

          <pre className="overflow-x-auto whitespace-pre-wrap break-words rounded-lg bg-[#F8F9FB] p-4 text-xs text-[#657084]">
            {JSON.stringify(application.documents ?? [], null, 2)}
          </pre>
        </section>

        <section className="rounded-xl border border-[#E9ECF2] bg-white p-6">
          <h3 className="mb-4 font-semibold text-[#172033]">
            Application status
          </h3>

          <p className="text-sm font-semibold capitalize text-[#172033]">
            {application.status.replace(/_/g, " ")}
          </p>

          <p className="mt-3 text-xs text-[#7B8494]">
            Submitted: {formatDate(application.created_at)}
          </p>

          {application.reviewed_at && (
            <p className="mt-2 text-xs text-[#7B8494]">
              Last reviewed: {formatDate(application.reviewed_at)}
            </p>
          )}
        </section>
      </div>

      <section className="mt-6 rounded-xl border border-[#E9ECF2] bg-white p-6">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="font-semibold text-[#172033]">
              Additional documents requested
            </h3>
            <p className="mt-1 text-sm text-[#7B8494]">
              Documents requested from this company during the review process.
            </p>
          </div>

          <span className="rounded-full bg-[#F1F4FA] px-3 py-1 text-xs font-medium text-[#657084]">
            {documentRequests.length}{" "}
            {documentRequests.length === 1 ? "request" : "requests"}
          </span>
        </div>

        {documentRequests.length === 0 ? (
          <div className="rounded-lg bg-[#F8F9FB] p-5 text-center">
            <p className="text-sm text-[#7B8494]">
              No additional documents have been requested.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {documentRequests.map((document) => (
              <div
                key={document.id}
                className="rounded-lg border border-[#E9ECF2] p-4"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <h4 className="font-semibold text-[#172033]">
                    {document.document_name}
                  </h4>

                  <span
                    className={`rounded-full px-3 py-1 text-xs font-medium capitalize ${statusStyle(
                      document.status
                    )}`}
                  >
                    {document.status.replace(/_/g, " ")}
                  </span>
                </div>

                <div className="mt-4 space-y-3">
                  <div>
                    <p className="text-xs text-[#7B8494]">Reason for request</p>
                    <p className="mt-1 text-sm text-[#344054]">
                      {document.reason}
                    </p>
                  </div>

                  {document.instructions && (
                    <div>
                      <p className="text-xs text-[#7B8494]">Instructions</p>
                      <p className="mt-1 text-sm text-[#344054]">
                        {document.instructions}
                      </p>
                    </div>
                  )}

                  {document.original_filename && (
                    <div>
                      <p className="text-xs text-[#7B8494]">
                        Submitted filename
                      </p>
                      <p className="mt-1 text-sm font-medium text-[#344054]">
                        {document.original_filename}
                      </p>
                    </div>
                  )}

                  <div className="grid gap-3 border-t border-[#E9ECF2] pt-3 sm:grid-cols-3">
                    <div>
                      <p className="text-xs text-[#7B8494]">Requested</p>
                      <p className="mt-1 text-xs text-[#344054]">
                        {formatDate(document.requested_at)}
                      </p>
                    </div>

                    <div>
                      <p className="text-xs text-[#7B8494]">Submitted</p>
                      <p className="mt-1 text-xs text-[#344054]">
                        {formatDate(document.submitted_at)}
                      </p>
                    </div>

                    <div>
                      <p className="text-xs text-[#7B8494]">Reviewed</p>
                      <p className="mt-1 text-xs text-[#344054]">
                        {formatDate(document.reviewed_at)}
                      </p>
                    </div>
                  </div>

                  <DocumentRequestActions
                    documentId={document.id}
                    status={document.status}
                  />
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {application.internal_notes && (
        <section className="mt-6 rounded-xl border border-[#E9ECF2] bg-white p-6">
          <h3 className="mb-3 font-semibold text-[#172033]">
            Internal review notes
          </h3>

          <p className="whitespace-pre-wrap text-sm text-[#657084]">
            {application.internal_notes}
          </p>
        </section>
      )}

      <div className="mt-6">
        <ReviewActions
          applicationId={application.id}
          status={application.status}
        />
      </div>
    </div>
  );
}
