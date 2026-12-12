
import Link from "next/link";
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
  status: string;
  created_at: Date;
};

export default async function ApplicationsPage() {
  const result = await db.query(
    `SELECT
      id,
      registered_name,
      registration_number,
      industry,
      contact_name,
      contact_email,
      phone,
      status,
      created_at
    FROM company_applications
    ORDER BY created_at DESC`
  );

  const applications = result.rows as Application[];

  const totalApplications = applications.length;

  const pendingApplications = applications.filter(
    (application) =>
      application.status === "pending" ||
      application.status === "more_info"
  ).length;

  const approvedApplications = applications.filter(
    (application) => application.status === "approved"
  ).length;

  return (
    <div className="mx-auto max-w-6xl">
      <div className="mb-8">
        <p className="text-sm font-medium text-[#315CF5]">
          Platform management
        </p>

        <h2 className="mt-1 text-2xl font-bold text-[#172033]">
          Company applications
        </h2>

        <p className="mt-2 text-sm text-[#7B8494]">
          Review and manage companies applying to join VeriMark.
        </p>
      </div>

      <div className="mb-8 grid gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-[#E9ECF2] bg-white p-5">
          <p className="text-sm text-[#7B8494]">
            Total applications
          </p>

          <p className="mt-2 text-2xl font-bold text-[#172033]">
            {totalApplications}
          </p>
        </div>

        <div className="rounded-xl border border-[#E9ECF2] bg-white p-5">
          <p className="text-sm text-[#7B8494]">
            Pending review
          </p>

          <p className="mt-2 text-2xl font-bold text-amber-600">
            {pendingApplications}
          </p>
        </div>

        <div className="rounded-xl border border-[#E9ECF2] bg-white p-5">
          <p className="text-sm text-[#7B8494]">
            Approved applications
          </p>

          <p className="mt-2 text-2xl font-bold text-green-600">
            {approvedApplications}
          </p>
        </div>
      </div>

      <div className="overflow-hidden rounded-xl border border-[#E9ECF2] bg-white">
        <div className="border-b border-[#E9ECF2] px-6 py-5">
          <h3 className="font-semibold text-[#172033]">
            All applications
          </h3>

          <p className="mt-1 text-sm text-[#7B8494]">
            Applications submitted by companies.
          </p>
        </div>

        {applications.length === 0 ? (
          <div className="px-6 py-16 text-center">
            <h3 className="font-semibold text-[#172033]">
              No applications yet
            </h3>

            <p className="mt-2 text-sm text-[#7B8494]">
              Company applications will appear here when submitted.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-[#F8F9FB] text-xs uppercase text-[#7B8494]">
                <tr>
                  <th className="px-6 py-4 font-semibold">
                    Company
                  </th>

                  <th className="px-6 py-4 font-semibold">
                    Contact
                  </th>

                  <th className="px-6 py-4 font-semibold">
                    Industry
                  </th>

                  <th className="px-6 py-4 font-semibold">
                    Submitted
                  </th>

                  <th className="px-6 py-4 font-semibold">
                    Status
                  </th>

                  <th className="px-6 py-4 font-semibold">
                    Action
                  </th>
                </tr>
              </thead>

              <tbody className="divide-y divide-[#E9ECF2]">
                {applications.map((application) => (
                  <tr key={application.id} className="hover:bg-[#FAFBFD]">
                    <td className="px-6 py-4">
                      <p className="font-semibold text-[#172033]">
                        {application.registered_name}
                      </p>

                      <p className="mt-1 text-xs text-[#7B8494]">
                        {application.registration_number}
                      </p>
                    </td>

                    <td className="px-6 py-4">
                      <p className="font-medium text-[#172033]">
                        {application.contact_name}
                      </p>

                      <p className="mt-1 text-xs text-[#7B8494]">
                        {application.contact_email}
                      </p>
                    </td>

                    <td className="px-6 py-4 text-[#657084]">
                      {application.industry}
                    </td>

                    <td className="px-6 py-4 text-[#657084]">
                      {new Date(application.created_at).toLocaleDateString()}
                    </td>

                    <td className="px-6 py-4">
                      <span
                        className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${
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
                    </td>

                    <td className="px-6 py-4">
                      <Link
                        href={`/admin/applications/${application.id}`}
                        className="font-semibold text-[#315CF5] hover:underline"
                      >
                        View application
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
