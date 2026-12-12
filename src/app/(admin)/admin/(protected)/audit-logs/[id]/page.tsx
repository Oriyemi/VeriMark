
import Link from "next/link";
import { notFound } from "next/navigation";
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

  return (
    <div className="mx-auto max-w-5xl">
      <div className="mb-8">
        <Link
          href="/admin/applications"
          className="text-sm font-medium text-[#315CF5] hover:underline"
        >
          ← Back to applications
        </Link>

        <div className="mt-5 flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="text-sm font-medium text-[#315CF5]">
              Application details
            </p>

            <h2 className="mt-1 text-2xl font-bold text-[#172033]">
              {application.registered_name}
            </h2>

            <p className="mt-2 text-sm text-[#7B8494]">
              Registration number: {application.registration_number}
            </p>
          </div>

          <span
            className={`rounded-full px-3 py-1.5 text-xs font-semibold ${
              application.status === "approved"
                ? "bg-green-50 text-green-700"
                : application.status === "rejected"
                  ? "bg-red-50 text-red-700"
                  : application.status === "more_info"
                    ? "bg-amber-50 text-amber-700"
                    : "bg-blue-50 text-blue-700"
            }`}
          >
            {application.status.replace("_", " ")}
          </span>
        </div>
      </div>

      <div className="space-y-6">
        <section className="rounded-xl border border-[#E9ECF2] bg-white p-6">
          <h3 className="mb-5 font-semibold text-[#172033]">
            Company information
          </h3>

          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <p className="text-xs text-[#7B8494]">Registered company name</p>
              <p className="mt-1 font-medium text-[#172033]">
                {application.registered_name}
              </p>
            </div>

            <div>
              <p className="text-xs text-[#7B8494]">Registration number</p>
              <p className="mt-1 font-medium text-[#172033]">
                {application.registration_number}
              </p>
            </div>

            <div>
              <p className="text-xs text-[#7B8494]">Industry</p>
              <p className="mt-1 font-medium text-[#172033]">
                {application.industry}
              </p>
            </div>

            <div>
              <p className="text-xs text-[#7B8494]">Date submitted</p>
              <p className="mt-1 font-medium text-[#172033]">
                {new Date(application.created_at).toLocaleString()}
              </p>
            </div>
          </div>
        </section>

        <section className="rounded-xl border border-[#E9ECF2] bg-white p-6">
          <h3 className="mb-5 font-semibold text-[#172033]">
            Contact information
          </h3>

          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <p className="text-xs text-[#7B8494]">Contact person</p>
              <p className="mt-1 font-medium text-[#172033]">
                {application.contact_name}
              </p>
            </div>

            <div>
              <p className="text-xs text-[#7B8494]">Email address</p>
              <p className="mt-1 font-medium text-[#172033]">
                {application.contact_email}
              </p>
            </div>

            <div>
              <p className="text-xs text-[#7B8494]">Phone number</p>
              <p className="mt-1 font-medium text-[#172033]">
                {application.phone || "Not provided"}
              </p>
            </div>
          </div>
        </section>

        <section className="rounded-xl border border-[#E9ECF2] bg-white p-6">
          <h3 className="mb-3 font-semibold text-[#172033]">
            Submitted documents
          </h3>

          {documents ? (
            <pre className="overflow-x-auto whitespace-pre-wrap break-words rounded-lg bg-[#F8F9FB] p-4 text-sm text-[#657084]">
              {documents}
            </pre>
          ) : (
            <p className="text-sm text-[#7B8494]">
              No documents were submitted.
            </p>
          )}
        </section>

        <section className="rounded-xl border border-[#E9ECF2] bg-white p-6">
          <h3 className="mb-3 font-semibold text-[#172033]">
            Internal administration notes
          </h3>

          <p className="whitespace-pre-wrap text-sm text-[#657084]">
            {application.internal_notes || "No internal notes recorded."}
          </p>
        </section>
      </div>
    </div>
  );
}
