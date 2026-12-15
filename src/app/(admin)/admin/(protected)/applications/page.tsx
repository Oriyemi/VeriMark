
import Link from "next/link";
import {
  ClipboardList,
  Clock3,
  CheckCircle2,
  ArrowUpRight,
  Building2,
  CalendarDays,
  Inbox,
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
  status: string;
  created_at: Date;
};

function formatDate(date: Date) {
  return new Date(date).toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function getStatusStyle(status: string) {
  switch (status) {
    case "approved":
      return "bg-[#40233D]/10 text-[#40233D]";
    case "rejected":
      return "bg-[#FF5146]/10 text-[#D9433B]";
    case "more_info":
      return "bg-[#FBE9CF] text-[#806D7A]";
    default:
      return "bg-[#FFF0E8] text-[#C66A42]";
  }
}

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

  const stats = [
    {
      label: "Total applications",
      value: totalApplications,
      icon: ClipboardList,
      description: "All submissions",
    },
    {
      label: "Pending review",
      value: pendingApplications,
      icon: Clock3,
      description: "Awaiting a decision",
    },
    {
      label: "Approved",
      value: approvedApplications,
      icon: CheckCircle2,
      description: "Successfully reviewed",
    },
  ];

  return (
    <div className="mx-auto max-w-7xl font-[Helvetica,Arial,sans-serif]">
      {/* Page heading */}
      <div className="mb-8">
        <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#FF5146]">
          Platform management
        </p>

        <div className="mt-2 flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="text-2xl font-bold tracking-tight text-[#40233D] sm:text-3xl">
              Company applications
            </h2>

            <p className="mt-2 max-w-xl text-sm leading-6 text-[#806D7A]">
              Review company submissions, verify business information and
              manage admission into VeriMark.
            </p>
          </div>

          <div className="flex items-center gap-2 rounded-full border border-[#E9D7C2] bg-[#FFF9EF] px-3 py-2 text-xs font-medium text-[#806D7A]">
            <Building2 size={14} />
            Company onboarding
          </div>
        </div>
      </div>

      {/* Statistics */}
      <div className="mb-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {stats.map((stat) => {
          const Icon = stat.icon;

          return (
            <div
              key={stat.label}
              className="rounded-2xl border border-[#E9D7C2] bg-[#FFF9EF] p-5"
            >
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-xs font-medium text-[#806D7A]">
                    {stat.label}
                  </p>

                  <p className="mt-3 text-3xl font-bold tracking-tight text-[#40233D]">
                    {stat.value}
                  </p>
                </div>

                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#40233D]/[0.06] text-[#40233D]">
                  <Icon size={19} />
                </div>
              </div>

              <p className="mt-3 text-[11px] text-[#A18D98]">
                {stat.description}
              </p>
            </div>
          );
        })}
      </div>

      {/* Applications table */}
      <div className="overflow-hidden rounded-2xl border border-[#E9D7C2] bg-[#FFF9EF]">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E9D7C2] px-5 py-5 sm:px-6">
          <div>
            <h3 className="text-sm font-bold text-[#40233D]">
              All applications
            </h3>

            <p className="mt-1 text-xs text-[#A18D98]">
              Company submissions, starting with the most recent.
            </p>
          </div>

          <span className="rounded-full bg-[#FBE9CF] px-3 py-1.5 text-[10px] font-bold text-[#806D7A]">
            {totalApplications} applications
          </span>
        </div>

        {applications.length === 0 ? (
          <div className="px-6 py-20 text-center">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#FBE9CF] text-[#40233D]">
              <Inbox size={25} />
            </div>

            <h3 className="mt-5 text-sm font-bold text-[#40233D]">
              No applications yet
            </h3>

            <p className="mx-auto mt-2 max-w-sm text-xs leading-5 text-[#A18D98]">
              Company applications will appear here when businesses submit
              their registration details.
            </p>
          </div>
        ) : (
          <>
            {/* Desktop table */}
            <div className="hidden overflow-x-auto lg:block">
              <table className="w-full text-left text-sm">
                <thead className="bg-[#FBE9CF]/60">
                  <tr className="text-[10px] font-bold uppercase tracking-wider text-[#806D7A]">
                    <th className="px-6 py-4">Company</th>
                    <th className="px-6 py-4">Contact</th>
                    <th className="px-6 py-4">Industry</th>
                    <th className="px-6 py-4">Submitted</th>
                    <th className="px-6 py-4">Status</th>
                    <th className="px-6 py-4">Action</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-[#E9D7C2]">
                  {applications.map((application) => (
                    <tr
                      key={application.id}
                      className="transition hover:bg-[#FBE9CF]/30"
                    >
                      <td className="px-6 py-5">
                        <p className="font-bold text-[#40233D]">
                          {application.registered_name}
                        </p>

                        <p className="mt-1 text-[11px] text-[#A18D98]">
                          {application.registration_number}
                        </p>
                      </td>

                      <td className="px-6 py-5">
                        <p className="font-medium text-[#40233D]">
                          {application.contact_name}
                        </p>

                        <p className="mt-1 text-xs text-[#A18D98]">
                          {application.contact_email}
                        </p>
                      </td>

                      <td className="px-6 py-5 text-xs text-[#806D7A]">
                        {application.industry}
                      </td>

                      <td className="px-6 py-5">
                        <div className="flex items-center gap-2 text-xs text-[#806D7A]">
                          <CalendarDays
                            size={14}
                            className="text-[#A18D98]"
                          />
                          {formatDate(application.created_at)}
                        </div>
                      </td>

                      <td className="px-6 py-5">
                        <span
                          className={`inline-flex rounded-full px-3 py-1.5 text-[10px] font-bold capitalize ${getStatusStyle(
                            application.status
                          )}`}
                        >
                          {application.status.replaceAll("_", " ")}
                        </span>
                      </td>

                      <td className="px-6 py-5">
                        <Link
                          href={`/admin/applications/${application.id}`}
                          className="inline-flex items-center gap-1.5 text-xs font-bold text-[#FF5146] transition hover:text-[#D9433B]"
                        >
                          View application
                          <ArrowUpRight size={14} />
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Mobile and tablet cards */}
            <div className="divide-y divide-[#E9D7C2] lg:hidden">
              {applications.map((application) => (
                <div key={application.id} className="p-5">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <h4 className="text-sm font-bold text-[#40233D]">
                        {application.registered_name}
                      </h4>

                      <p className="mt-1 text-[11px] text-[#A18D98]">
                        {application.registration_number}
                      </p>
                    </div>

                    <span
                      className={`shrink-0 rounded-full px-3 py-1.5 text-[10px] font-bold capitalize ${getStatusStyle(
                        application.status
                      )}`}
                    >
                      {application.status.replaceAll("_", " ")}
                    </span>
                  </div>

                  <div className="mt-4 grid grid-cols-2 gap-4">
                    <div>
                      <p className="text-[10px] font-bold uppercase tracking-wider text-[#A18D98]">
                        Contact
                      </p>

                      <p className="mt-1 text-xs font-medium text-[#40233D]">
                        {application.contact_name}
                      </p>

                      <p className="mt-1 break-all text-[11px] text-[#806D7A]">
                        {application.contact_email}
                      </p>
                    </div>

                    <div>
                      <p className="text-[10px] font-bold uppercase tracking-wider text-[#A18D98]">
                        Industry
                      </p>

                      <p className="mt-1 text-xs text-[#40233D]">
                        {application.industry}
                      </p>

                      <p className="mt-3 text-[10px] font-bold uppercase tracking-wider text-[#A18D98]">
                        Submitted
                      </p>

                      <p className="mt-1 text-xs text-[#806D7A]">
                        {formatDate(application.created_at)}
                      </p>
                    </div>
                  </div>

                  <Link
                    href={`/admin/applications/${application.id}`}
                    className="mt-5 inline-flex items-center gap-2 rounded-xl bg-[#40233D] px-4 py-2.5 text-xs font-bold text-[#FBE9CF] transition hover:bg-[#51334C]"
                  >
                    View application
                    <ArrowUpRight size={14} />
                  </Link>
                </div>
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
