
import { db } from "@/lib/db";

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
};

export default async function CompaniesPage() {
  const result = await db.query(`
    SELECT
      id,
      registered_name,
      registration_number,
      company_code,
      industry,
      phone,
      status,
      created_at
    FROM companies
    ORDER BY created_at DESC
  `);

  const companies = result.rows as Company[];

  const stats = [
    {
      label: "Total companies",
      value: companies.length,
    },
    {
      label: "Active companies",
      value: companies.filter((company) => company.status === "active").length,
    },
    {
      label: "Suspended companies",
      value: companies.filter((company) => company.status === "suspended").length,
    },
  ];

  return (
    <div>
      <div className="mb-8">
        <p className="text-sm font-medium text-[#315CF5]">
          Administration
        </p>
        <h2 className="mt-1 text-2xl font-bold text-[#172033]">
          Registered companies
        </h2>
        <p className="mt-2 text-sm text-[#7B8494]">
          View and monitor all companies registered on VeriMark.
        </p>
      </div>

      <div className="mb-6 grid gap-4 sm:grid-cols-3">
        {stats.map((stat) => (
          <section
            key={stat.label}
            className="rounded-xl border border-[#E9ECF2] bg-white p-5"
          >
            <p className="text-sm text-[#7B8494]">{stat.label}</p>
            <p className="mt-2 text-2xl font-bold text-[#172033]">
              {stat.value}
            </p>
          </section>
        ))}
      </div>

      <section className="overflow-hidden rounded-xl border border-[#E9ECF2] bg-white">
        <div className="border-b border-[#E9ECF2] px-6 py-5">
          <h3 className="font-semibold text-[#172033]">
            All companies
          </h3>
          <p className="mt-1 text-sm text-[#7B8494]">
            {companies.length} registered company(ies)
          </p>
        </div>

        {companies.length === 0 ? (
          <div className="px-6 py-16 text-center">
            <h3 className="font-semibold text-[#172033]">
              No registered companies yet
            </h3>
            <p className="mt-2 text-sm text-[#7B8494]">
              Companies will appear here after their applications
              have been approved and registration completed.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-[#F8F9FB] text-xs uppercase text-[#7B8494]">
                <tr>
                  <th className="px-6 py-4">Company</th>
                  <th className="px-6 py-4">Company code</th>
                  <th className="px-6 py-4">Industry</th>
                  <th className="px-6 py-4">Date registered</th>
                  <th className="px-6 py-4">Status</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-[#E9ECF2]">
                {companies.map((company) => (
                  <tr key={company.id}>
                    <td className="px-6 py-4">
                      <p className="font-semibold text-[#172033]">
                        {company.registered_name}
                      </p>
                      <p className="mt-1 text-xs text-[#7B8494]">
                        {company.registration_number}
                      </p>
                    </td>

                    <td className="px-6 py-4 font-mono text-xs text-[#315CF5]">
                      {company.company_code}
                    </td>

                    <td className="px-6 py-4 text-[#657084]">
                      {company.industry}
                    </td>

                    <td className="px-6 py-4 text-[#657084]">
                      {new Date(company.created_at).toLocaleDateString()}
                    </td>

                    <td className="px-6 py-4">
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-semibold ${
                          company.status === "active"
                            ? "bg-green-50 text-green-700"
                            : company.status === "suspended"
                              ? "bg-red-50 text-red-700"
                              : "bg-gray-100 text-gray-700"
                        }`}
                      >
                        {company.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
