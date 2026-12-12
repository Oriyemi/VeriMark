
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

  return (
    <div className="mx-auto max-w-6xl">
      <div className="mb-8">
        <p className="text-sm font-medium text-[#315CF5]">
          Company management
        </p>
        <h1 className="mt-1 text-2xl font-bold text-[#172033]">
          {company.registered_name}
        </h1>
        <p className="mt-2 text-sm text-[#7B8494]">
          Company details and registered members.
        </p>
      </div>

      <section className="mb-8 rounded-xl border border-[#E9ECF2] bg-white p-6">
        <h2 className="mb-5 font-semibold text-[#172033]">
          Company information
        </h2>

        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <p className="text-sm text-[#7B8494]">Registration number</p>
            <p className="mt-1 font-medium text-[#172033]">
              {company.registration_number}
            </p>
          </div>

          <div>
            <p className="text-sm text-[#7B8494]">Company code</p>
            <p className="mt-1 font-medium text-[#315CF5]">
              {company.company_code}
            </p>
          </div>

          <div>
            <p className="text-sm text-[#7B8494]">Industry</p>
            <p className="mt-1 font-medium text-[#172033]">
              {company.industry}
            </p>
          </div>

          <div>
            <p className="text-sm text-[#7B8494]">Phone</p>
            <p className="mt-1 font-medium text-[#172033]">
              {company.phone || "Not provided"}
            </p>
          </div>

          <div>
            <p className="text-sm text-[#7B8494]">Status</p>
            <p className="mt-1 font-semibold capitalize text-[#172033]">
              {company.status}
            </p>
          </div>

          <div>
            <p className="text-sm text-[#7B8494]">Date registered</p>
            <p className="mt-1 font-medium text-[#172033]">
              {new Date(company.created_at).toLocaleDateString()}
            </p>
          </div>
        </div>
      </section>

      <section className="overflow-hidden rounded-xl border border-[#E9ECF2] bg-white">
        <div className="border-b border-[#E9ECF2] px-6 py-5">
          <h2 className="font-semibold text-[#172033]">
            Company members ({members.length})
          </h2>
        </div>

        {members.length === 0 ? (
          <p className="px-6 py-12 text-center text-sm text-[#7B8494]">
            No members registered yet.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-[#F8F9FB] text-xs uppercase text-[#7B8494]">
                <tr>
                  <th className="px-6 py-4">Member</th>
                  <th className="px-6 py-4">Role</th>
                  <th className="px-6 py-4">Status</th>
                  <th className="px-6 py-4">Joined</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-[#E9ECF2]">
                {members.map((member) => (
                  <tr key={member.id}>
                    <td className="px-6 py-4">
                      <p className="font-medium text-[#172033]">
                        {member.name}
                      </p>
                      <p className="mt-1 text-xs text-[#7B8494]">
                        {member.email}
                      </p>
                    </td>
                    <td className="px-6 py-4 capitalize text-[#657084]">
                      {member.role}
                    </td>
                    <td className="px-6 py-4 capitalize text-[#657084]">
                      {member.status}
                    </td>
                    <td className="px-6 py-4 text-[#657084]">
                      {new Date(member.joined_at).toLocaleDateString()}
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
