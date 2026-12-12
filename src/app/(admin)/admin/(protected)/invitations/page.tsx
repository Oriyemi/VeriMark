
import { db } from "@/lib/db";

export const instant = false;

type Invitation = {
  id: string;
  registered_name: string;
  email: string;
  invitation_type: "company_owner" | "employee";
  role: "owner" | "manager" | "employee";
  expires_at: Date;
  accepted_at: Date | null;
  revoked_at: Date | null;
  created_at: Date;
};

export default async function InvitationsPage() {
  const result = await db.query(`
    SELECT
      ci.id,
      c.registered_name,
      ci.email,
      ci.invitation_type,
      ci.role,
      ci.expires_at,
      ci.accepted_at,
      ci.revoked_at,
      ci.created_at
    FROM company_invitations ci
    LEFT JOIN companies c ON c.id = ci.company_id
    ORDER BY ci.created_at DESC
  `);

  const invitations = result.rows as Invitation[];

  const now = new Date();

  function getStatus(invitation: Invitation) {
    if (invitation.revoked_at) return "Revoked";
    if (invitation.accepted_at) return "Accepted";
    if (new Date(invitation.expires_at) < now) return "Expired";
    return "Pending";
  }

  const stats = [
    {
      label: "Total invitations",
      value: invitations.length,
    },
    {
      label: "Pending",
      value: invitations.filter((item) => getStatus(item) === "Pending").length,
    },
    {
      label: "Accepted",
      value: invitations.filter((item) => getStatus(item) === "Accepted").length,
    },
  ];

  return (
    <div>
      <div className="mb-8">
        <p className="text-sm font-medium text-[#315CF5]">
          Administration
        </p>

        <h2 className="mt-1 text-2xl font-bold text-[#172033]">
          Invitations
        </h2>

        <p className="mt-2 text-sm text-[#7B8494]">
          Monitor company owner and employee invitations across VeriMark.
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
            All invitations
          </h3>

          <p className="mt-1 text-sm text-[#7B8494]">
            {invitations.length} invitation(s) recorded
          </p>
        </div>

        {invitations.length === 0 ? (
          <div className="px-6 py-16 text-center">
            <h3 className="font-semibold text-[#172033]">
              No invitations yet
            </h3>

            <p className="mt-2 text-sm text-[#7B8494]">
              Invitations issued by VeriMark and company administrators
              will appear here.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-[#F8F9FB] text-xs uppercase text-[#7B8494]">
                <tr>
                  <th className="px-6 py-4">Company</th>
                  <th className="px-6 py-4">Email</th>
                  <th className="px-6 py-4">Invitation type</th>
                  <th className="px-6 py-4">Role</th>
                  <th className="px-6 py-4">Date issued</th>
                  <th className="px-6 py-4">Status</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-[#E9ECF2]">
                {invitations.map((invitation) => {
                  const status = getStatus(invitation);

                  return (
                    <tr key={invitation.id}>
                      <td className="px-6 py-4 font-semibold text-[#172033]">
                        {invitation.registered_name ?? "Company not found"}
                      </td>

                      <td className="px-6 py-4 text-[#657084]">
                        {invitation.email}
                      </td>

                      <td className="px-6 py-4 text-[#657084]">
                        {invitation.invitation_type === "company_owner"
                          ? "Company owner"
                          : "Employee"}
                      </td>

                      <td className="px-6 py-4 text-[#657084]">
                        {invitation.role}
                      </td>

                      <td className="px-6 py-4 text-[#657084]">
                        {new Date(invitation.created_at).toLocaleDateString()}
                      </td>

                      <td className="px-6 py-4">
                        <span
                          className={`rounded-full px-3 py-1 text-xs font-semibold ${
                            status === "Accepted"
                              ? "bg-green-50 text-green-700"
                              : status === "Revoked"
                                ? "bg-red-50 text-red-700"
                                : status === "Expired"
                                  ? "bg-gray-100 text-gray-700"
                                  : "bg-blue-50 text-blue-700"
                          }`}
                        >
                          {status}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
