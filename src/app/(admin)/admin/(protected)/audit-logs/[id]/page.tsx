
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  Building2,
  FileText,
  UserRound,
  Mail,
  Phone,
  CalendarDays,
  ClipboardList,
  Hash,
  Factory,
  Clock3,
} from "lucide-react";
import { db } from "@/lib/db";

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

export default async function ApplicationDetailsPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  const result = await db.query(
    `
      SELECT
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
      LIMIT 1
    `,
    [id]
  );

  if (result.rows.length === 0) {
    notFound();
  }

  const application = result.rows[0] as Application;

  const documents = application.documents
    ? JSON.stringify(application.documents, null, 2)
    : null;

  function statusStyle(status: string) {
    switch (status) {
      case "approved":
        return "bg-[#40233D]/[0.07] text-[#40233D]";
      case "rejected":
        return "bg-[#FF5146]/10 text-[#D9433B]";
      case "more_info":
        return "bg-[#FBE9CF] text-[#806D7A]";
      default:
        return "bg-[#FF5146]/10 text-[#D9433B]";
    }
  }

  const companyDetails = [
    {
      label: "Registered company name",
      value: application.registered_name,
      icon: Building2,
    },
    {
      label: "Registration number",
      value: application.registration_number,
      icon: Hash,
    },
    {
      label: "Industry",
      value: application.industry,
      icon: Factory,
    },
    {
      label: "Date submitted",
      value: new Date(application.created_at).toLocaleString(),
      icon: CalendarDays,
    },
  ];

  const contactDetails = [
    {
      label: "Contact person",
      value: application.contact_name,
      icon: UserRound,
    },
    {
      label: "Email address",
      value: application.contact_email,
      icon: Mail,
    },
    {
      label: "Phone number",
      value: application.phone || "Not provided",
      icon: Phone,
    },
  ];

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

      {/* Application heading */}
      <div className="mb-8 rounded-2xl bg-[#40233D] p-6 text-[#FBE9CF] sm:p-8">
        <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-start">
          <div>
            <div className="mb-3 flex items-center gap-2">
              <span className="h-1.5 w-1.5 rounded-full bg-[#FF5146]" />
              <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#FBE9CF]/60">
                Application details
              </p>
            </div>

            <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
              {application.registered_name}
            </h1>

            <p className="mt-3 text-xs text-[#FBE9CF]/60">
              Registration number: {application.registration_number}
            </p>
          </div>

          <span
            className={`w-fit rounded-full px-4 py-2 text-[10px] font-bold capitalize ${statusStyle(application.status)}`}
          >
            {application.status.replace("_", " ")}
          </span>
        </div>
      </div>

      <div className="space-y-6">
        {/* Company information */}
        <section className="overflow-hidden rounded-2xl border border-[#E9D7C2] bg-[#FFF9EF]">
          <div className="flex items-center gap-3 border-b border-[#E9D7C2] px-5 py-5 sm:px-6">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#40233D]/[0.06] text-[#40233D]">
              <Building2 size={18} />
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

          <div className="grid gap-0 sm:grid-cols-2">
            {companyDetails.map((detail) => {
              const Icon = detail.icon;

              return (
                <div
                  key={detail.label}
                  className="border-b border-[#E9D7C2] p-5"
                >
                  <div className="flex items-center gap-2 text-[#A18D98]">
                    <Icon size={14} />
                    <p className="text-[10px] font-semibold uppercase tracking-wider">
                      {detail.label}
                    </p>
                  </div>

                  <p className="mt-3 break-words text-sm font-semibold text-[#40233D]">
                    {detail.value}
                  </p>
                </div>
              );
            })}
          </div>
        </section>

        {/* Contact information */}
        <section className="overflow-hidden rounded-2xl border border-[#E9D7C2] bg-[#FFF9EF]">
          <div className="flex items-center gap-3 border-b border-[#E9D7C2] px-5 py-5 sm:px-6">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#40233D]/[0.06] text-[#40233D]">
              <UserRound size={18} />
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

          <div className="grid gap-0 sm:grid-cols-2">
            {contactDetails.map((detail) => {
              const Icon = detail.icon;

              return (
                <div
                  key={detail.label}
                  className="border-b border-[#E9D7C2] p-5"
                >
                  <div className="flex items-center gap-2 text-[#A18D98]">
                    <Icon size={14} />
                    <p className="text-[10px] font-semibold uppercase tracking-wider">
                      {detail.label}
                    </p>
                  </div>

                  <p className="mt-3 break-words text-sm font-semibold text-[#40233D]">
                    {detail.value}
                  </p>
                </div>
              );
            })}
          </div>
        </section>

        {/* Documents */}
        <section className="overflow-hidden rounded-2xl border border-[#E9D7C2] bg-[#FFF9EF]">
          <div className="flex items-center gap-3 border-b border-[#E9D7C2] px-5 py-5 sm:px-6">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#40233D]/[0.06] text-[#40233D]">
              <FileText size={18} />
            </div>

            <div>
              <h2 className="text-sm font-bold text-[#40233D]">
                Submitted documents
              </h2>
              <p className="mt-1 text-[11px] text-[#A18D98]">
                Documents attached to this application
              </p>
            </div>
          </div>

          <div className="p-5 sm:p-6">
            {documents ? (
              <pre className="overflow-x-auto whitespace-pre-wrap break-words rounded-xl border border-[#E9D7C2] bg-[#FBE9CF]/50 p-4 text-xs leading-6 text-[#806D7A]">
                {documents}
              </pre>
            ) : (
              <div className="py-8 text-center">
                <FileText
                  size={22}
                  className="mx-auto text-[#A18D98]"
                />
                <p className="mt-3 text-xs text-[#A18D98]">
                  No documents were submitted.
                </p>
              </div>
            )}
          </div>
        </section>

        {/* Internal notes */}
        <section className="overflow-hidden rounded-2xl border border-[#E9D7C2] bg-[#FFF9EF]">
          <div className="flex items-center gap-3 border-b border-[#E9D7C2] px-5 py-5 sm:px-6">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#40233D]/[0.06] text-[#40233D]">
              <ClipboardList size={18} />
            </div>

            <div>
              <h2 className="text-sm font-bold text-[#40233D]">
                Internal administration notes
              </h2>
              <p className="mt-1 text-[11px] text-[#A18D98]">
                Internal application review information
              </p>
            </div>
          </div>

          <div className="p-5 sm:p-6">
            <p className="whitespace-pre-wrap text-sm leading-6 text-[#806D7A]">
              {application.internal_notes || "No internal notes recorded."}
            </p>
          </div>
        </section>

        {/* Application timestamps */}
        <div className="flex flex-wrap gap-x-6 gap-y-3 border-t border-[#40233D]/10 pt-5 text-[11px] text-[#A18D98]">
          <span className="inline-flex items-center gap-2">
            <CalendarDays size={13} />
            Submitted: {new Date(application.created_at).toLocaleDateString()}
          </span>

          <span className="inline-flex items-center gap-2">
            <Clock3 size={13} />
            Last updated: {new Date(application.updated_at).toLocaleDateString()}
          </span>

          {application.reviewed_at && (
            <span className="inline-flex items-center gap-2">
              <ClipboardList size={13} />
              Reviewed: {new Date(application.reviewed_at).toLocaleDateString()}
            </span>
          )}
        </div>
      </div>
    </main>
  );
}
