
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  Building2,
  Hash,
  Factory,
  UserRound,
  Mail,
  Phone,
  FileText,
  ShieldCheck,
  CalendarDays,
  Clock3,
  ClipboardList,
  Inbox,
} from "lucide-react";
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
    case "approved":
      return "bg-[#40233D]/[0.07] text-[#40233D]";
    case "submitted":
      return "bg-[#FBE9CF] text-[#806D7A]";
    case "rejected":
      return "bg-[#FF5146]/10 text-[#D9433B]";
    default:
      return "bg-[#FBE9CF] text-[#806D7A]";
  }
}

function DetailItem({
  label,
  value,
  icon: Icon,
}: {
  label: string;
  value: string;
  icon: React.ElementType;
}) {
  return (
    <div>
      <div className="flex items-center gap-2 text-[#A18D98]">
        <Icon size={14} />
        <p className="text-[10px] font-bold uppercase tracking-wider">
          {label}
        </p>
      </div>

      <p className="mt-2 break-words text-sm font-semibold text-[#40233D]">
        {value}
      </p>
    </div>
  );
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
    <main className="mx-auto max-w-6xl font-[Helvetica,Arial,sans-serif] text-[#40233D]">
      {/* Back navigation */}
      <Link
        href="/admin/applications"
        className="mb-7 inline-flex items-center gap-2 text-xs font-semibold text-[#806D7A] transition hover:text-[#FF5146]"
      >
        <ArrowLeft size={15} />
        Back to applications
      </Link>

      {/* Application header */}
      <section className="mb-8 rounded-2xl bg-[#40233D] p-6 text-[#FBE9CF] sm:p-8">
        <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-start">
          <div>
            <div className="mb-3 flex items-center gap-2">
              <span className="h-1.5 w-1.5 rounded-full bg-[#FF5146]" />
              <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#FBE9CF]/60">
                Company application
              </p>
            </div>

            <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
              {application.registered_name}
            </h1>

            <p className="mt-3 break-all text-xs text-[#FBE9CF]/60">
              Application reference: {application.id}
            </p>
          </div>

          <span
            className={`w-fit rounded-full px-4 py-2 text-[10px] font-bold capitalize ${statusStyle(application.status)}`}
          >
            {application.status.replace(/_/g, " ")}
          </span>
        </div>
      </section>

      {/* Company and contact information */}
      <div className="mb-6 grid gap-5 lg:grid-cols-2">
        <section className="rounded-2xl border border-[#E9D7C2] bg-[#FFF9EF] p-5 sm:p-6">
          <div className="mb-6 flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#40233D]/[0.06] text-[#40233D]">
              <Building2 size={19} />
            </div>

            <div>
              <h2 className="text-sm font-bold text-[#40233D]">
                Company information
              </h2>
              <p className="mt-1 text-[11px] text-[#A18D98]">
                Business registration details
              </p>
            </div>
          </div>

          <div className="space-y-6">
            <DetailItem
              label="Registered company name"
              value={application.registered_name}
              icon={Building2}
            />

            <DetailItem
              label="Registration number"
              value={application.registration_number}
              icon={Hash}
            />

            <DetailItem
              label="Industry"
              value={application.industry}
              icon={Factory}
            />
          </div>
        </section>

        <section className="rounded-2xl border border-[#E9D7C2] bg-[#FFF9EF] p-5 sm:p-6">
          <div className="mb-6 flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#40233D]/[0.06] text-[#40233D]">
              <UserRound size={19} />
            </div>

            <div>
              <h2 className="text-sm font-bold text-[#40233D]">
                Contact information
              </h2>
              <p className="mt-1 text-[11px] text-[#A18D98]">
                Applicant contact details
              </p>
            </div>
          </div>

          <div className="space-y-6">
            <DetailItem
              label="Contact person"
              value={application.contact_name}
              icon={UserRound}
            />

            <DetailItem
              label="Email address"
              value={application.contact_email}
              icon={Mail}
            />

            <DetailItem
              label="Phone number"
              value={application.phone || "Not provided"}
              icon={Phone}
            />
          </div>
        </section>
      </div>

      {/* Submitted documents and application status */}
      <div className="mb-6 grid gap-5 lg:grid-cols-2">
        <section className="overflow-hidden rounded-2xl border border-[#E9D7C2] bg-[#FFF9EF]">
          <div className="flex items-center gap-3 border-b border-[#E9D7C2] px-5 py-5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#40233D]/[0.06] text-[#40233D]">
              <FileText size={18} />
            </div>

            <h2 className="text-sm font-bold text-[#40233D]">
              Submitted documents
            </h2>
          </div>

          <div className="p-5">
            {application.documents &&
            (typeof application.documents !== "object" ||
              Object.keys(application.documents as object).length > 0) ? (
              <pre className="max-h-72 overflow-auto whitespace-pre-wrap break-words rounded-xl border border-[#E9D7C2] bg-[#FBE9CF]/50 p-4 text-xs leading-6 text-[#806D7A]">
                {JSON.stringify(application.documents, null, 2)}
              </pre>
            ) : (
              <div className="py-8 text-center">
                <FileText
                  size={22}
                  className="mx-auto text-[#A18D98]"
                />
                <p className="mt-3 text-xs text-[#A18D98]">
                  No initial documents were submitted.
                </p>
              </div>
            )}
          </div>
        </section>

        <section className="rounded-2xl border border-[#E9D7C2] bg-[#FFF9EF] p-5">
          <div className="mb-5 flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#40233D]/[0.06] text-[#40233D]">
              <ShieldCheck size={18} />
            </div>

            <h2 className="text-sm font-bold text-[#40233D]">
              Application status
            </h2>
          </div>

          <div className="mb-5">
            <p className="text-[10px] font-bold uppercase tracking-wider text-[#A18D98]">
              Current status
            </p>

            <span
              className={`mt-2 inline-flex rounded-full px-3 py-1.5 text-[10px] font-bold capitalize ${statusStyle(application.status)}`}
            >
              {application.status.replace(/_/g, " ")}
            </span>
          </div>

          <div className="space-y-4 border-t border-[#E9D7C2] pt-4">
            <div className="flex items-start gap-3">
              <CalendarDays size={15} className="mt-0.5 text-[#A18D98]" />
              <div>
                <p className="text-[10px] text-[#A18D98]">Submitted</p>
                <p className="mt-1 text-xs font-medium text-[#40233D]">
                  {formatDate(application.created_at)}
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <Clock3 size={15} className="mt-0.5 text-[#A18D98]" />
              <div>
                <p className="text-[10px] text-[#A18D98]">Last updated</p>
                <p className="mt-1 text-xs font-medium text-[#40233D]">
                  {formatDate(application.updated_at)}
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <ClipboardList size={15} className="mt-0.5 text-[#A18D98]" />
              <div>
                <p className="text-[10px] text-[#A18D98]">Last reviewed</p>
                <p className="mt-1 text-xs font-medium text-[#40233D]">
                  {formatDate(application.reviewed_at)}
                </p>
              </div>
            </div>
          </div>
        </section>
      </div>

      {/* Additional document requests */}
      <section className="mb-6 overflow-hidden rounded-2xl border border-[#E9D7C2] bg-[#FFF9EF]">
        <div className="flex flex-col justify-between gap-3 border-b border-[#E9D7C2] px-5 py-5 sm:flex-row sm:items-center sm:px-6">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#40233D]/[0.06] text-[#40233D]">
              <FileText size={19} />
            </div>

            <div>
              <h2 className="text-sm font-bold text-[#40233D]">
                Additional documents requested
              </h2>
              <p className="mt-1 text-[11px] text-[#A18D98]">
                Manage documents requested during application review.
              </p>
            </div>
          </div>

          <span className="w-fit rounded-full border border-[#E9D7C2] bg-[#FBE9CF] px-3 py-1.5 text-[10px] font-bold text-[#806D7A]">
            {documentRequests.length}{" "}
            {documentRequests.length === 1 ? "request" : "requests"}
          </span>
        </div>

        {documentRequests.length === 0 ? (
          <div className="px-6 py-14 text-center">
            <Inbox size={25} className="mx-auto text-[#A18D98]" />

            <p className="mt-3 text-sm font-semibold text-[#40233D]">
              No additional documents requested
            </p>

            <p className="mt-1 text-xs text-[#A18D98]">
              Additional document requests will appear here.
            </p>
          </div>
        ) : (
          <div className="space-y-4 p-4 sm:p-6">
            {documentRequests.map((document) => (
              <article
                key={document.id}
                className="rounded-2xl border border-[#E9D7C2] bg-[#FFF9EF] p-4 sm:p-5"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-wider text-[#A18D98]">
                      Requested document
                    </p>

                    <h3 className="mt-2 text-sm font-bold text-[#40233D]">
                      {document.document_name}
                    </h3>
                  </div>

                  <span
                    className={`inline-flex rounded-full px-3 py-1.5 text-[10px] font-bold capitalize ${statusStyle(document.status)}`}
                  >
                    {document.status.replace(/_/g, " ")}
                  </span>
                </div>

                <div className="mt-5 grid gap-5 sm:grid-cols-2">
                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-wider text-[#A18D98]">
                      Reason for request
                    </p>
                    <p className="mt-2 text-xs leading-5 text-[#806D7A]">
                      {document.reason}
                    </p>
                  </div>

                  {document.instructions && (
                    <div>
                      <p className="text-[10px] font-bold uppercase tracking-wider text-[#A18D98]">
                        Instructions
                      </p>
                      <p className="mt-2 text-xs leading-5 text-[#806D7A]">
                        {document.instructions}
                      </p>
                    </div>
                  )}
                </div>

                {document.original_filename && (
                  <div className="mt-5 rounded-xl bg-[#FBE9CF]/50 p-3">
                    <p className="text-[10px] font-bold uppercase tracking-wider text-[#A18D98]">
                      Submitted filename
                    </p>
                    <p className="mt-1 break-all text-xs font-semibold text-[#40233D]">
                      {document.original_filename}
                    </p>
                  </div>
                )}

                <div className="mt-5 grid gap-4 border-t border-[#E9D7C2] pt-4 sm:grid-cols-3">
                  <div>
                    <p className="text-[10px] text-[#A18D98]">Requested</p>
                    <p className="mt-1 text-xs font-medium text-[#40233D]">
                      {formatDate(document.requested_at)}
                    </p>
                  </div>

                  <div>
                    <p className="text-[10px] text-[#A18D98]">Submitted</p>
                    <p className="mt-1 text-xs font-medium text-[#40233D]">
                      {formatDate(document.submitted_at)}
                    </p>
                  </div>

                  <div>
                    <p className="text-[10px] text-[#A18D98]">Reviewed</p>
                    <p className="mt-1 text-xs font-medium text-[#40233D]">
                      {formatDate(document.reviewed_at)}
                    </p>
                  </div>
                </div>

                <DocumentRequestActions
                  documentId={document.id}
                  status={document.status}
                />
              </article>
            ))}
          </div>
        )}
      </section>

      {/* Internal notes */}
      {application.internal_notes && (
        <section className="mb-6 rounded-2xl border border-[#E9D7C2] bg-[#FFF9EF] p-5 sm:p-6">
          <div className="mb-4 flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#40233D]/[0.06] text-[#40233D]">
              <ClipboardList size={18} />
            </div>

            <h2 className="text-sm font-bold text-[#40233D]">
              Internal review notes
            </h2>
          </div>

          <p className="whitespace-pre-wrap text-sm leading-6 text-[#806D7A]">
            {application.internal_notes}
          </p>
        </section>
      )}

      {/* Application review actions */}
      <section className="overflow-hidden rounded-2xl border border-[#E9D7C2] bg-[#FFF9EF] p-5 sm:p-6">
        <div className="mb-5">
          <h2 className="text-sm font-bold text-[#40233D]">
            Application review
          </h2>
          <p className="mt-1 text-xs text-[#A18D98]">
            Review the application and decide on the next step.
          </p>
        </div>

        <ReviewActions
          applicationId={application.id}
          status={application.status}
        />
      </section>
    </main>
  );
}
