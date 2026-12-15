
import Link from "next/link";
import {
  Building2,
  ShieldCheck,
  ShieldAlert,
  Users,
  CalendarDays,
  ArrowUpRight,
  Factory,
} from "lucide-react";
import { db } from "@/lib/db";
import CompanyStatusButton from "@/components/admin/company-status-button";

export const instant = false;

type Company = {
  id: string;
  registered_name: string;
  registration_number: string;
  company_code: string;
  industry: string;
  phone: string | null;
  status: string;
  created_at: Date;
  member_count: number;
};

export default async function CompaniesPage() {
  const result = await db.query(`
    SELECT
      c.id,
      c.registered_name,
      c.registration_number,
      c.company_code,
      c.industry,
      c.phone,
      c.status,
      c.created_at,
      COUNT(cm.id)::int AS member_count
    FROM companies c
    LEFT JOIN company_members cm
      ON cm.company_id = c.id
    GROUP BY c.id
    ORDER BY c.created_at DESC
  `);

  const companies = result.rows as Company[];

  const stats = [
    {
      label: "Total companies",
      value: companies.length,
      description: "All registered companies",
      icon: Building2,
    },
    {
      label: "Active companies",
      value: companies.filter(
        (company) => company.status === "active"
      ).length,
      description: "Currently operating on VeriMark",
      icon: ShieldCheck,
    },
    {
      label: "Suspended companies",
      value: companies.filter(
        (company) => company.status === "suspended"
      ).length,
      description: "Companies with restricted access",
      icon: ShieldAlert,
      highlight: true,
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
      {/* Page heading */}
      <div className="mb-9">
        <div className="mb-3 flex items-center gap-2">
          <span className="h-1.5 w-1.5 rounded-full bg-[#FF5146]" />
          <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#FF5146]">
            Administration
          </p>
        </div>

        <h1 className="text-3xl font-bold tracking-tight text-[#40233D] sm:text-4xl">
          Companies.
        </h1>

        <p className="mt-3 max-w-xl text-sm leading-6 text-[#806D7A]">
          View and manage companies registered on the VeriMark platform.
        </p>
      </div>

      {/* Statistics */}
      <div className="mb-8 grid gap-4 sm:grid-cols-3">
        {stats.map((stat) => {
          const Icon = stat.icon;

          return (
            <section
              key={stat.label}
              className="rounded-2xl border border-[#E9D7C2] bg-[#FFF9EF] p-5 sm:p-6"
            >
              <div className="flex items-center justify-between">
                <p className="text-xs font-semibold text-[#806D7A]">
                  {stat.label}
                </p>

                <div
                  className={`flex h-10 w-10 items-center justify-center rounded-xl ${
                    stat.highlight
                      ? "bg-[#FF5146]/10 text-[#FF5146]"
                      : "bg-[#40233D]/[0.06] text-[#40233D]"
                  }`}
                >
                  <Icon size={19} />
                </div>
              </div>

              <p className="mt-5 text-3xl font-bold tabular-nums text-[#40233D]">
                {stat.value.toLocaleString()}
              </p>

              <p className="mt-2 text-xs text-[#A18D98]">
                {stat.description}
              </p>
            </section>
          );
        })}
      </div>

      {/* Companies table */}
      <section className="overflow-hidden rounded-2xl border border-[#E9D7C2] bg-[#FFF9EF]">
        <div className="flex flex-col justify-between gap-2 border-b border-[#E9D7C2] px-5 py-5 sm:flex-row sm:items-center sm:px-6">
          <div>
            <h2 className="text-base font-bold text-[#40233D]">
              All companies
            </h2>

            <p className="mt-1 text-xs text-[#A18D98]">
              Company registrations and account status
            </p>
          </div>

          <span className="w-fit rounded-full border border-[#E9D7C2] bg-[#FBE9CF] px-3 py-1.5 text-[10px] font-bold text-[#806D7A]">
            {companies.length.toLocaleString()} companies
          </span>
        </div>

        {companies.length === 0 ? (
          <div className="px-6 py-20 text-center">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#40233D]/[0.06] text-[#806D7A]">
              <Building2 size={24} />
            </div>

            <h3 className="mt-4 text-sm font-bold text-[#40233D]">
              No registered companies yet
            </h3>

            <p className="mx-auto mt-2 max-w-sm text-xs leading-5 text-[#A18D98]">
              Companies will appear here after their applications
              have been approved and registration completed.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[1050px] text-left text-sm">
              <thead className="bg-[#FBE9CF]/60 text-[10px] uppercase tracking-wider text-[#806D7A]">
                <tr>
                  <th className="px-6 py-4 font-bold">Company</th>
                  <th className="px-6 py-4 font-bold">Company code</th>
                  <th className="px-6 py-4 font-bold">Industry</th>
                  <th className="px-6 py-4 font-bold">Members</th>
                  <th className="px-6 py-4 font-bold">Date registered</th>
                  <th className="px-6 py-4 font-bold">Status</th>
                  <th className="px-6 py-4 font-bold">Action</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-[#E9D7C2]">
                {companies.map((company) => (
                  <tr
                    key={company.id}
                    className="transition-colors hover:bg-[#FBE9CF]/30"
                  >
                    <td className="px-6 py-4">
                      <Link
                        href={`/admin/companies/${company.id}`}
                        className="group inline-flex items-center gap-2 font-semibold text-[#40233D] hover:text-[#FF5146]"
                      >
                        {company.registered_name}
                        <ArrowUpRight
                          size={13}
                          className="opacity-0 transition-opacity group-hover:opacity-100"
                        />
                      </Link>

                      <p className="mt-1 text-[11px] text-[#A18D98]">
                        Reg. no: {company.registration_number}
                      </p>
                    </td>

                    <td className="px-6 py-4">
                      <span className="rounded-md bg-[#40233D]/[0.06] px-2.5 py-1 font-mono text-[11px] font-semibold text-[#40233D]">
                        {company.company_code}
                      </span>
                    </td>

                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2 text-xs text-[#806D7A]">
                        <Factory size={14} />
                        {company.industry}
                      </div>
                    </td>

                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2 text-xs text-[#806D7A]">
                        <Users size={14} />
                        {company.member_count}
                      </div>
                    </td>

                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2 whitespace-nowrap text-xs text-[#806D7A]">
                        <CalendarDays size={14} />
                        {new Date(company.created_at).toLocaleDateString()}
                      </div>
                    </td>

                    <td className="px-6 py-4">
                      <span
                        className={`inline-flex rounded-full px-3 py-1.5 text-[10px] font-bold capitalize ${statusStyle(company.status)}`}
                      >
                        {company.status}
                      </span>
                    </td>

                    <td className="px-6 py-4">
                      <CompanyStatusButton
                        companyId={company.id}
                        status={company.status}
                      />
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
