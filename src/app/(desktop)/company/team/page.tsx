
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import TeamInvitationForm from "./team-invitation-form";
import RevokeInvitationButton from "./revoke-invitation-button";
import {
  Users,
  UserPlus,
  Mail,
  ShieldCheck,
  Clock3,
  CalendarDays,
} from "lucide-react";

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
    <main className="min-h-dvh bg-[#FBE9CF] px-4 py-8 font-[Helvetica,Arial,sans-serif] text-[#40233D] sm:px-8 sm:py-12">
      <div className="mx-auto max-w-7xl space-y-8">

        {/* Page heading */}
        <header className="rounded-2xl bg-[#40233D] p-6 text-[#FBE9CF] sm:p-9">
          <div className="flex items-center gap-2 text-sm font-semibold text-[#FF9B91]">
            <Users size={17} />
            VERIMARK COMPANY PORTAL
          </div>

          <p className="mt-7 text-sm text-[#E5D4DF]">
            Company management
          </p>

          <h1 className="mt-2 text-3xl font-semibold tracking-tight sm:text-4xl">
            Team management
          </h1>

          <p className="mt-3 max-w-xl text-sm leading-6 text-[#E5D4DF]">
            Manage the people who have access to {company.registered_name}.
            Review team roles and keep track of invitations.
          </p>

          <div className="mt-6 flex flex-wrap gap-3">
            <span className="inline-flex items-center gap-2 rounded-full bg-[#FBE9CF]/10 px-4 py-2 text-xs font-medium text-[#FBE9CF]">
              <Users size={14} />
              {membersResult.rows.length} team members
            </span>

            {isOwner && (
              <span className="inline-flex items-center gap-2 rounded-full bg-[#FF5146] px-4 py-2 text-xs font-semibold text-white">
                <ShieldCheck size={14} />
                Owner access
              </span>
            )}
          </div>
        </header>

        {/* Invite form */}
        {isOwner && (
          <section className="rounded-2xl border border-[#E9D7C2] bg-[#FFF9EF] p-5 sm:p-7">
            <div className="flex items-start gap-3">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#FBE9CF] text-[#40233D]">
                <UserPlus size={21} />
              </div>

              <div>
                <h2 className="text-lg font-semibold text-[#40233D]">
                  Invite a team member
                </h2>

                <p className="mt-1 text-sm leading-6 text-[#806D7A]">
                  Invite an employee or manager to join your company.
                  They will receive an invitation by email.
                </p>
              </div>
            </div>

            <div className="mt-6 border-t border-[#E9D7C2] pt-6">
              <TeamInvitationForm />
            </div>
          </section>
        )}

        {/* Members */}
        <section className="overflow-hidden rounded-2xl border border-[#E9D7C2] bg-[#FFF9EF]">
          <div className="flex flex-col justify-between gap-3 border-b border-[#E9D7C2] p-5 sm:flex-row sm:items-center sm:p-6">
            <div>
              <h2 className="text-lg font-semibold text-[#40233D]">
                Company members
              </h2>
              <p className="mt-1 text-sm text-[#806D7A]">
                People currently associated with your company.
              </p>
            </div>

            <span className="w-fit rounded-full bg-[#FBE9CF] px-3 py-1.5 text-xs font-semibold text-[#40233D]">
              {membersResult.rows.length} members
            </span>
          </div>

          {membersResult.rows.length === 0 ? (
            <div className="px-5 py-12 text-center">
              <Users size={28} className="mx-auto text-[#A18D98]" />
              <p className="mt-3 font-semibold text-[#40233D]">
                No team members found
              </p>
              <p className="mt-1 text-sm text-[#806D7A]">
                Your company team members will appear here.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[650px] text-left text-sm">
                <thead className="bg-[#FBE9CF]/60 text-[#806D7A]">
                  <tr>
                    <th className="px-6 py-4 font-semibold">Member</th>
                    <th className="px-6 py-4 font-semibold">Role</th>
                    <th className="px-6 py-4 font-semibold">Status</th>
                    <th className="px-6 py-4 font-semibold">Joined</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-[#E9D7C2]">
                  {membersResult.rows.map((member) => (
                    <tr key={member.id} className="transition hover:bg-[#FBE9CF]/30">
                      <td className="px-6 py-5">
                        <div className="flex items-center gap-3">
                          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#40233D] text-sm font-semibold text-[#FBE9CF]">
                            {(member.name || member.email || "?")
                              .charAt(0)
                              .toUpperCase()}
                          </div>

                          <div>
                            <p className="font-semibold text-[#40233D]">
                              {member.name || "Unnamed member"}
                            </p>
                            <p className="mt-1 text-xs text-[#806D7A]">
                              {member.email}
                            </p>
                          </div>
                        </div>
                      </td>

                      <td className="px-6 py-5">
                        <span className="rounded-lg bg-[#FBE9CF] px-3 py-1.5 text-xs font-semibold capitalize text-[#40233D]">
                          {member.role}
                        </span>
                      </td>

                      <td className="px-6 py-5">
                        <span className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold capitalize ${
                          member.status === "active"
                            ? "bg-[#E8F0E8] text-[#386342]"
                            : "bg-[#FF5146]/10 text-[#B83C34]"
                        }`}>
                          <span className={`h-1.5 w-1.5 rounded-full ${
                            member.status === "active"
                              ? "bg-[#53865D]"
                              : "bg-[#FF5146]"
                          }`} />
                          {member.status}
                        </span>
                      </td>

                      <td className="px-6 py-5 text-[#806D7A]">
                        <span className="inline-flex items-center gap-2">
                          <CalendarDays size={14} />
                          {new Date(member.joined_at).toLocaleDateString("en-NG")}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        {/* Pending invitations */}
        {isOwner && (
          <section className="overflow-hidden rounded-2xl border border-[#E9D7C2] bg-[#FFF9EF]">
            <div className="flex flex-col justify-between gap-3 border-b border-[#E9D7C2] p-5 sm:flex-row sm:items-center sm:p-6">
              <div className="flex items-start gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#FBE9CF] text-[#40233D]">
                  <Mail size={19} />
                </div>

                <div>
                  <h2 className="text-lg font-semibold text-[#40233D]">
                    Pending invitations
                  </h2>
                  <p className="mt-1 text-sm text-[#806D7A]">
                    Invitations waiting to be accepted.
                  </p>
                </div>
              </div>

              <span className="w-fit rounded-full bg-[#FBE9CF] px-3 py-1.5 text-xs font-semibold text-[#40233D]">
                {invitationsResult.rows.length} pending
              </span>
            </div>

            {invitationsResult.rows.length === 0 ? (
              <div className="px-5 py-12 text-center">
                <Clock3 size={27} className="mx-auto text-[#A18D98]" />
                <p className="mt-3 font-semibold text-[#40233D]">
                  No pending invitations
                </p>
                <p className="mt-1 text-sm text-[#806D7A]">
                  Invitations you send will appear here.
                </p>
              </div>
            ) : (
              <div className="divide-y divide-[#E9D7C2]">
                {invitationsResult.rows.map((invitation) => (
                  <div
                    key={invitation.id}
                    className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6"
                  >
                    <div className="flex items-start gap-3">
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#FBE9CF] text-[#40233D]">
                        <Mail size={17} />
                      </div>

                      <div>
                        <p className="break-all font-semibold text-[#40233D]">
                          {invitation.email}
                        </p>

                        <p className="mt-1 text-sm capitalize text-[#806D7A]">
                          {invitation.role}
                        </p>

                        <p className="mt-2 inline-flex items-center gap-1.5 text-xs text-[#A18D98]">
                          <Clock3 size={13} />
                          Expires{" "}
                          {new Date(invitation.expires_at).toLocaleDateString("en-NG")}
                        </p>
                      </div>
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
          <p className="rounded-xl border border-[#E9D7C2] bg-[#FFF9EF] p-4 text-sm leading-6 text-[#806D7A]">
            Only company owners can send or revoke team invitations.
          </p>
        )}
      </div>
    </main>
  );
}
