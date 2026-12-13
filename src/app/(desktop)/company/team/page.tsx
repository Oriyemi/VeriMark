
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import TeamInvitationForm from "./team-invitation-form";
import RevokeInvitationButton from "./revoke-invitation-button";

export const instant = false;

export default async function CompanyTeamPage() {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session) redirect("/sign-in");

  const result = await db.query(
    `SELECT
       c.id AS company_id,
       c.registered_name,
       cm.role AS current_role
     FROM company_members cm
     JOIN companies c ON c.id = cm.company_id
     WHERE cm.user_id = $1
       AND cm.status = 'active'
       AND c.status = 'active'
     LIMIT 1`,
    [session.user.id],
  );

  const company = result.rows[0];

  if (!company) redirect("/company/apply");

  const membersResult = await db.query(
    `SELECT
       cm.id,
       cm.role,
       cm.status,
       cm.joined_at,
       u.name,
       u.email
     FROM company_members cm
     JOIN "user" u ON u.id = cm.user_id
     WHERE cm.company_id = $1
     ORDER BY
       CASE cm.role
         WHEN 'owner' THEN 1
         WHEN 'manager' THEN 2
         ELSE 3
       END,
       cm.joined_at ASC`,
    [company.company_id],
  );

  const invitationsResult = await db.query(
    `SELECT
       id,
       email,
       role,
       expires_at
     FROM company_invitations
     WHERE company_id = $1
       AND invitation_type = 'employee'
       AND accepted_at IS NULL
       AND revoked_at IS NULL
       AND expires_at > NOW()
     ORDER BY created_at DESC`,
    [company.company_id],
  );

  const isOwner = company.current_role === "owner";

  return (
    <main className="min-h-dvh bg-[#F6F7FB] px-5 py-10 sm:px-8">
      <div className="mx-auto max-w-7xl space-y-8">
        <header>
          <p className="text-sm font-medium text-[#64748B]">
            Company portal
          </p>

          <h1 className="mt-2 text-3xl font-bold text-[#0F172A]">
            Team management
          </h1>

          <p className="mt-2 text-sm text-[#64748B]">
            Manage members of {company.registered_name}.
          </p>
        </header>

        {isOwner && (
          <section className="rounded-2xl border border-[#E2E8F0] bg-white p-6">
            <h2 className="font-semibold text-[#0F172A]">
              Invite a team member
            </h2>

            <p className="mt-1 text-sm text-[#64748B]">
              Invite an employee or manager to join your company.
            </p>

            <div className="mt-5">
              <TeamInvitationForm />
            </div>
          </section>
        )}

        <section className="overflow-hidden rounded-2xl border border-[#E2E8F0] bg-white">
          <div className="border-b border-[#E2E8F0] p-6">
            <h2 className="font-semibold text-[#0F172A]">
              Company members ({membersResult.rows.length})
            </h2>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-[#F8FAFC] text-[#64748B]">
                <tr>
                  <th className="px-6 py-4 font-medium">Member</th>
                  <th className="px-6 py-4 font-medium">Role</th>
                  <th className="px-6 py-4 font-medium">Status</th>
                  <th className="px-6 py-4 font-medium">Joined</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-[#E2E8F0]">
                {membersResult.rows.map((member) => (
                  <tr key={member.id}>
                    <td className="px-6 py-4">
                      <p className="font-medium text-[#0F172A]">
                        {member.name || "Unnamed member"}
                      </p>
                      <p className="mt-1 text-xs text-[#64748B]">
                        {member.email}
                      </p>
                    </td>

                    <td className="px-6 py-4 capitalize text-[#334155]">
                      {member.role}
                    </td>

                    <td className="px-6 py-4">
                      <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-medium capitalize text-emerald-700">
                        {member.status}
                      </span>
                    </td>

                    <td className="px-6 py-4 text-[#64748B]">
                      {new Date(member.joined_at).toLocaleDateString()}
                    </td>
                  </tr>
                ))}

                {membersResult.rows.length === 0 && (
                  <tr>
                    <td
                      colSpan={4}
                      className="px-6 py-8 text-center text-[#64748B]"
                    >
                      No team members found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </section>

        {isOwner && (
          <section className="overflow-hidden rounded-2xl border border-[#E2E8F0] bg-white">
            <div className="border-b border-[#E2E8F0] p-6">
              <h2 className="font-semibold text-[#0F172A]">
                Pending invitations ({invitationsResult.rows.length})
              </h2>
            </div>

            {invitationsResult.rows.length === 0 ? (
              <p className="p-6 text-sm text-[#64748B]">
                There are no pending invitations.
              </p>
            ) : (
              <div className="divide-y divide-[#E2E8F0]">
                {invitationsResult.rows.map((invitation) => (
                  <div
                    key={invitation.id}
                    className="flex flex-col gap-4 p-6 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div>
                      <p className="font-medium text-[#0F172A]">
                        {invitation.email}
                      </p>

                      <p className="mt-1 text-sm capitalize text-[#64748B]">
                        {invitation.role} · Expires{" "}
                        {new Date(
                          invitation.expires_at,
                        ).toLocaleDateString()}
                      </p>
                    </div>

                    <RevokeInvitationButton
                      invitationId={invitation.id}
                    />
                  </div>
                ))}
              </div>
            )}
          </section>
        )}

        {!isOwner && (
          <p className="text-sm text-[#64748B]">
            Only company owners can send or revoke team invitations.
          </p>
        )}
      </div>
    </main>
  );
}
