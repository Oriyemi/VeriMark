
import {
  Mail,
  Send,
  CheckCircle2,
  Clock3,
  Building2,
  CalendarDays,
  UserRound,
  ShieldCheck,
  Ban,
  Hourglass,
} from "lucide-react";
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
      description: "All invitations issued",
      icon: Mail,
    },
    {
      label: "Pending",
      value: invitations.filter((item) => getStatus(item) === "Pending").length,
      description: "Awaiting acceptance",
      icon: Clock3,
      highlight: true,
    },
    {
      label: "Accepted",
      value: invitations.filter((item) => getStatus(item) === "Accepted").length,
      description: "Successfully accepted",
      icon: CheckCircle2,
    },
  ];

  function statusStyle(status: string) {
    switch (status) {
      case "Accepted":
        return "bg-[#40233D]/[0.07] text-[#40233D]";
      case "Revoked":
        return "bg-[#FF5146]/10 text-[#D9433B]";
      case "Expired":
        return "bg-[#806D7A]/10 text-[#806D7A]";
      default:
        return "bg-[#FF5146]/10 text-[#D9433B]";
    }
  }

  function StatusIcon({ status }: { status: string }) {
    if (status === "Accepted") return <CheckCircle2 size={13} />;
    if (status === "Revoked") return <Ban size={13} />;
    if (status === "Expired") return <Hourglass size={13} />;
    return <Clock3 size={13} />;
  }

  return (
    <main className="font-[Helvetica,Arial,sans-serif] text-[#40233D]">
      {/* Heading */}
      <div className="mb-9">
        <div className="mb-3 flex items-center gap-2">
          <span className="h-1.5 w-1.5 rounded-full bg-[#FF5146]" />
          <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#FF5146]">
            Administration
          </p>
        </div>

        <h1 className="text-3xl font-bold tracking-tight text-[#40233D] sm:text-4xl">
          Invitations.
        </h1>

        <p className="mt-3 max-w-xl text-sm leading-6 text-[#806D7A]">
          Monitor company owner and employee invitations across the
          VeriMark platform.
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

      {/* Invitations table */}
      <section className="overflow-hidden rounded-2xl border border-[#E9D7C2] bg-[#FFF9EF]">
        <div className="flex flex-col justify-between gap-2 border-b border-[#E9D7C2] px-5 py-5 sm:flex-row sm:items-center sm:px-6">
          <div>
            <h2 className="text-base font-bold text-[#40233D]">
              All invitations
            </h2>

            <p className="mt-1 text-xs text-[#A18D98]">
              Invitation activity across VeriMark
            </p>
          </div>

          <span className="w-fit rounded-full border border-[#E9D7C2] bg-[#FBE9CF] px-3 py-1.5 text-[10px] font-bold text-[#806D7A]">
            {invitations.length.toLocaleString()} invitations
          </span>
        </div>

        {invitations.length === 0 ? (
          <div className="px-6 py-20 text-center">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#40233D]/[0.06] text-[#806D7A]">
              <Send size={23} />
            </div>

            <h3 className="mt-4 text-sm font-bold text-[#40233D]">
              No invitations yet
            </h3>

            <p className="mx-auto mt-2 max-w-sm text-xs leading-5 text-[#A18D98]">
              Invitations issued by VeriMark and company administrators
              will appear here.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[900px] text-left text-sm">
              <thead className="bg-[#FBE9CF]/60 text-[10px] uppercase tracking-wider text-[#806D7A]">
                <tr>
                  <th className="px-6 py-4 font-bold">Company</th>
                  <th className="px-6 py-4 font-bold">Email</th>
                  <th className="px-6 py-4 font-bold">Type</th>
                  <th className="px-6 py-4 font-bold">Role</th>
                  <th className="px-6 py-4 font-bold">Date issued</th>
                  <th className="px-6 py-4 font-bold">Status</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-[#E9D7C2]">
                {invitations.map((invitation) => {
                  const status = getStatus(invitation);

                  return (
                    <tr
                      key={invitation.id}
                      className="transition-colors hover:bg-[#FBE9CF]/30"
                    >
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#40233D]/[0.06] text-[#40233D]">
                            <Building2 size={16} />
                          </div>

                          <span className="font-semibold text-[#40233D]">
                            {invitation.registered_name ?? "Company not found"}
                          </span>
                        </div>
                      </td>

                      <td className="px-6 py-4">
                        <div className="flex items-center gap-2 text-[#806D7A]">
                          <Mail size={14} className="shrink-0" />
                          {invitation.email}
                        </div>
                      </td>

                      <td className="px-6 py-4">
                        <span className="inline-flex items-center gap-2 text-xs text-[#806D7A]">
                          {invitation.invitation_type === "company_owner" ? (
                            <ShieldCheck size={14} />
                          ) : (
                            <UserRound size={14} />
                          )}

                          {invitation.invitation_type === "company_owner"
                            ? "Company owner"
                            : "Employee"}
                        </span>
                      </td>

                      <td className="px-6 py-4">
                        <span className="rounded-lg bg-[#40233D]/[0.06] px-2.5 py-1 text-[10px] font-bold capitalize text-[#40233D]">
                          {invitation.role}
                        </span>
                      </td>

                      <td className="px-6 py-4">
                        <div className="flex items-center gap-2 whitespace-nowrap text-xs text-[#806D7A]">
                          <CalendarDays size={14} />
                          {new Date(invitation.created_at).toLocaleDateString()}
                        </div>
                      </td>

                      <td className="px-6 py-4">
                        <span
                          className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[10px] font-bold ${statusStyle(status)}`}
                        >
                          <StatusIcon status={status} />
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
    </main>
  );
}
