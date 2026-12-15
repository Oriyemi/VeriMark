
import Link from "next/link";
import {
  ArrowLeft,
  Building2,
  Hash,
  Factory,
  Phone,
  CalendarDays,
  Users,
  ShieldCheck,
  UserRound,
  Mail,
} from "lucide-react";
import { db } from "@/lib/db";
import { notFound } from "next/navigation";

export const instant = false;

type Props = {
  params: Promise<{ id: string }>;
};

export default async function CompanyDetailsPage({ params }: Props) {
  const { id } = await params;

  const result = await db.query(
    `SELECT
      id,
      registered_name,
      registration_number,
      company_code,
      industry,
      phone,
      status,
      created_at
    FROM companies
    WHERE id = $1`,
    [id]
  );

  if (result.rows.length === 0) {
    notFound();
  }

  const company = result.rows[0];

  const membersResult = await db.query(
    `SELECT
      cm.id,
      cm.role,
      cm.status,
      cm.joined_at,
      u.name,
      u.email
    FROM company_members cm
    INNER JOIN "user" u ON u.id = cm.user_id
    WHERE cm.company_id = $1
    ORDER BY cm.joined_at DESC`,
    [id]
  );

  const members = membersResult.rows;

  const companyDetails = [
    {
      label: "Registration number",
      value: company.registration_number,
      icon: Hash,
    },
    {
      label: "Company code",
      value: company.company_code,
      icon: ShieldCheck,
      accent: true,
    },
    {
      label: "Industry",
      value: company.industry,
      icon: Factory,
    },
    {
      label: "Phone",
      value: company.phone || "Not provided",
      icon: Phone,
    },
    {
      label: "Status",
      value: company.status,
      icon: Building2,
      capitalize: true,
    },
    {
      label: "Date registered",
      value: new Date(company.created_at).toLocaleDateString(),
      icon: CalendarDays,
    },
  ];

  function statusStyle(status: string) {
    if (status === "active") {
      return "bg-[#40233D]/[0.07] text-[#40233D]";
    }

    if (status === "suspended") {
      return "bg-[#FF5146]/10 text-[#D9433B]";
    }

    return "bg-[#806D7A]/10 text-[#806D7A]";
  }

  return (
    <main className="mx-auto max-w-7xl font-[Helvetica,Arial,sans-serif] text-[#40233D]">
      {/* Back navigation */}
      <Link
        href="/admin/companies"
        className="mb-7 inline-flex items-center gap-2 text-xs font-semibold text-[#806D7A] transition hover:text-[#FF5146]"
      >
        <ArrowLeft size={15} />
        Back to companies
      </Link>

      {/* Company heading */}
      <div className="mb-8 rounded-2xl bg-[#40233D] p-6 text-[#FBE9CF] sm:p-8">
        <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
          <div>
            <div className="mb-3 flex items-center gap-2">
              <span className="h-1.5 w-1.5 rounded-full bg-[#FF5146]" />
              <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#FBE9CF]/60">
                Company management
              </p>
            </div>

            <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
              {company.registered_name}
            </h1>

            <p className="mt-2 text-xs text-[#FBE9CF]/60">
              Company details and registered members.
            </p>
          </div>

          <span
            className={`w-fit rounded-full px-4 py-2 text-[10px] font-bold capitalize ${
              company.status === "active"
                ? "bg-[#FBE9CF] text-[#40233D]"
                : "bg-[#FF5146] text-white"
            }`}
          >
            {company.status}
          </span>
        </div>
      </div>

      {/* Company information */}
      <section className="mb-8 overflow-hidden rounded-2xl border border-[#E9D7C2] bg-[#FFF9EF]">
        <div className="border-b border-[#E9D7C2] px-5 py-5 sm:px-6">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#40233D]/[0.06] text-[#40233D]">
              <Building2 size={18} />
            </div>

            <div>
              <h2 className="text-sm font-bold text-[#40233D]">
                Company information
              </h2>
              <p className="mt-1 text-[11px] text-[#A18D98]">
                Registration and company details
              </p>
            </div>
          </div>
        </div>

        <div className="grid gap-0 sm:grid-cols-2 lg:grid-cols-3">
          {companyDetails.map((detail, index) => {
            const Icon = detail.icon;

            return (
              <div
                key={detail.label}
                className={`border-b border-[#E9D7C2] p-5 ${
                  index % 3 !== 2 ? "lg:border-r" : ""
                }`}
              >
                <div className="flex items-center gap-2 text-[#A18D98]">
                  <Icon size={14} />
                  <p className="text-[10px] font-semibold uppercase tracking-wider">
                    {detail.label}
                  </p>
                </div>

                <p
                  className={`mt-3 break-words text-sm font-semibold ${
                    detail.accent
                      ? "font-mono text-[#FF5146]"
                      : "text-[#40233D]"
                  } ${detail.capitalize ? "capitalize" : ""}`}
                >
                  {detail.value}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Members */}
      <section className="overflow-hidden rounded-2xl border border-[#E9D7C2] bg-[#FFF9EF]">
        <div className="flex items-center justify-between gap-3 border-b border-[#E9D7C2] px-5 py-5 sm:px-6">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#40233D]/[0.06] text-[#40233D]">
              <Users size={18} />
            </div>

            <div>
              <h2 className="text-sm font-bold text-[#40233D]">
                Company members
              </h2>
              <p className="mt-1 text-[11px] text-[#A18D98]">
                People associated with this company
              </p>
            </div>
          </div>

          <span className="rounded-full border border-[#E9D7C2] bg-[#FBE9CF] px-3 py-1.5 text-[10px] font-bold text-[#806D7A]">
            {members.length} members
          </span>
        </div>

        {members.length === 0 ? (
          <div className="px-6 py-16 text-center">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-[#40233D]/[0.06] text-[#806D7A]">
              <Users size={21} />
            </div>

            <h3 className="mt-4 text-sm font-bold text-[#40233D]">
              No members yet
            </h3>

            <p className="mt-2 text-xs text-[#A18D98]">
              Registered company members will appear here.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[650px] text-left text-sm">
              <thead className="bg-[#FBE9CF]/60 text-[10px] uppercase tracking-wider text-[#806D7A]">
                <tr>
                  <th className="px-6 py-4 font-bold">Member</th>
                  <th className="px-6 py-4 font-bold">Role</th>
                  <th className="px-6 py-4 font-bold">Status</th>
                  <th className="px-6 py-4 font-bold">Joined</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-[#E9D7C2]">
                {members.map((member) => (
                  <tr
                    key={member.id}
                    className="transition-colors hover:bg-[#FBE9CF]/30"
                  >
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#40233D]/[0.07] text-xs font-bold text-[#40233D]">
                          {(member.name || member.email)
                            .charAt(0)
                            .toUpperCase()}
                        </div>

                        <div>
                          <p className="font-semibold text-[#40233D]">
                            {member.name || "Unnamed user"}
                          </p>

                          <div className="mt-1 flex items-center gap-1.5 text-[11px] text-[#A18D98]">
                            <Mail size={12} />
                            {member.email}
                          </div>
                        </div>
                      </div>
                    </td>

                    <td className="px-6 py-4">
                      <span className="inline-flex items-center gap-2 text-xs capitalize text-[#806D7A]">
                        <UserRound size={13} />
                        {member.role}
                      </span>
                    </td>

                    <td className="px-6 py-4">
                      <span
                        className={`inline-flex rounded-full px-3 py-1.5 text-[10px] font-bold capitalize ${statusStyle(member.status)}`}
                      >
                        {member.status}
                      </span>
                    </td>

                    <td className="px-6 py-4 whitespace-nowrap text-xs text-[#806D7A]">
                      {new Date(member.joined_at).toLocaleDateString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </main>
  );
}
