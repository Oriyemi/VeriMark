
import {
  Activity,
  ShieldCheck,
  Users,
  Clock3,
  Building2,
  Globe,
  FileText,
  CircleDot,
} from "lucide-react";
import { db } from "@/lib/db";

export const instant = false;

type AuditLog = {
  id: string;
  actor_type: string;
  actor_user_id: string | null;
  actor_admin_user_id: string | null;
  company_id: string | null;
  action: string;
  entity_type: string;
  entity_id: string | null;
  details: Record<string, unknown> | null;
  ip_address: string | null;
  created_at: Date;
};

export default async function AuditLogsPage() {
  const result = await db.query(`
    SELECT
      id,
      actor_type,
      actor_user_id,
      actor_admin_user_id,
      company_id,
      action,
      entity_type,
      entity_id,
      details,
      ip_address,
      created_at
    FROM audit_logs
    ORDER BY created_at DESC
    LIMIT 100
  `);

  const logs = result.rows as AuditLog[];

  const stats = [
    {
      label: "Activities shown",
      value: logs.length,
      description: "Latest 100 audit records",
      icon: Activity,
    },
    {
      label: "Platform admin actions",
      value: logs.filter((log) => log.actor_type === "platform_admin").length,
      description: "Actions by platform administrators",
      icon: ShieldCheck,
    },
    {
      label: "Company user actions",
      value: logs.filter((log) => log.actor_type === "company_user").length,
      description: "Actions by company members",
      icon: Users,
    },
  ];

  function formatLabel(value: string) {
    return value.replaceAll("_", " ");
  }

  function actorLabel(actorType: string) {
    switch (actorType) {
      case "platform_admin":
        return "Platform administrator";
      case "company_user":
        return "Company user";
      default:
        return "System";
    }
  }

  function actorStyle(actorType: string) {
    switch (actorType) {
      case "platform_admin":
        return "bg-[#40233D]/[0.07] text-[#40233D]";
      case "company_user":
        return "bg-[#FF5146]/10 text-[#D9433B]";
      default:
        return "bg-[#FBE9CF] text-[#806D7A]";
    }
  }

  return (
    <main className="font-[Helvetica,Arial,sans-serif] text-[#40233D]">
      {/* Page heading */}
      <div className="mb-9">
        <div className="mb-3 flex items-center gap-2">
          <span className="h-1.5 w-1.5 rounded-full bg-[#FF5146]" />
          <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#FF5146]">
            Administration
          </p>
        </div>

        <h1 className="text-3xl font-bold tracking-tight text-[#40233D] sm:text-4xl">
          Audit logs.
        </h1>

        <p className="mt-3 max-w-xl text-sm leading-6 text-[#806D7A]">
          Monitor important activities performed across VeriMark.
          Review who performed an action and which records were affected.
        </p>
      </div>

      {/* Statistics */}
      <div className="mb-8 grid gap-4 sm:grid-cols-3">
        {stats.map((stat) => {
          const Icon = stat.icon;

          return (
            <section
              key={stat.label}
              className="rounded-2xl border border-[#E9D7C2] bg-[#FFF9EF] p-5"
            >
              <div className="flex items-center justify-between gap-3">
                <p className="text-xs font-semibold text-[#806D7A]">
                  {stat.label}
                </p>

                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#40233D]/[0.06] text-[#40233D]">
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

      {/* Activity history */}
      <section className="overflow-hidden rounded-2xl border border-[#E9D7C2] bg-[#FFF9EF]">
        <div className="flex flex-col justify-between gap-3 border-b border-[#E9D7C2] px-5 py-5 sm:flex-row sm:items-center sm:px-6">
          <div>
            <h2 className="text-base font-bold text-[#40233D]">
              Activity history
            </h2>

            <p className="mt-1 text-xs text-[#A18D98]">
              Platform and company activity records
            </p>
          </div>

          <span className="w-fit rounded-full border border-[#E9D7C2] bg-[#FBE9CF] px-3 py-1.5 text-[10px] font-bold text-[#806D7A]">
            {logs.length} records
          </span>
        </div>

        {logs.length === 0 ? (
          <div className="px-6 py-20 text-center">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#40233D]/[0.06] text-[#806D7A]">
              <Activity size={24} />
            </div>

            <h3 className="mt-4 text-sm font-bold text-[#40233D]">
              No activity recorded yet
            </h3>

            <p className="mx-auto mt-2 max-w-sm text-xs leading-5 text-[#A18D98]">
              Platform and company activities will appear here
              when audit events are recorded.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[1050px] text-left text-sm">
              <thead className="bg-[#FBE9CF]/60 text-[10px] uppercase tracking-wider text-[#806D7A]">
                <tr>
                  <th className="px-6 py-4 font-bold">Action</th>
                  <th className="px-6 py-4 font-bold">Performed by</th>
                  <th className="px-6 py-4 font-bold">Affected record</th>
                  <th className="px-6 py-4 font-bold">Company ID</th>
                  <th className="px-6 py-4 font-bold">IP address</th>
                  <th className="px-6 py-4 font-bold">Date and time</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-[#E9D7C2]">
                {logs.map((log) => (
                  <tr
                    key={log.id}
                    className="transition-colors hover:bg-[#FBE9CF]/30"
                  >
                    <td className="px-6 py-4">
                      <div className="flex items-start gap-3">
                        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#40233D]/[0.06] text-[#40233D]">
                          <Activity size={16} />
                        </div>

                        <div>
                          <p className="font-semibold capitalize text-[#40233D]">
                            {formatLabel(log.action)}
                          </p>

                          <p className="mt-1 text-[11px] capitalize text-[#A18D98]">
                            {formatLabel(log.actor_type)}
                          </p>
                        </div>
                      </div>
                    </td>

                    <td className="px-6 py-4">
                      <span
                        className={`inline-flex rounded-full px-3 py-1.5 text-[10px] font-bold ${actorStyle(log.actor_type)}`}
                      >
                        {actorLabel(log.actor_type)}
                      </span>
                    </td>

                    <td className="px-6 py-4">
                      <div className="flex items-start gap-2">
                        <FileText
                          size={14}
                          className="mt-0.5 shrink-0 text-[#A18D98]"
                        />

                        <div>
                          <p className="font-medium capitalize text-[#40233D]">
                            {formatLabel(log.entity_type)}
                          </p>

                          <p className="mt-1 max-w-[180px] truncate font-mono text-[10px] text-[#A18D98]">
                            {log.entity_id ?? "No record ID"}
                          </p>
                        </div>
                      </div>
                    </td>

                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2 font-mono text-[10px] text-[#806D7A]">
                        <Building2 size={13} />
                        <span className="max-w-[130px] truncate">
                          {log.company_id ?? "—"}
                        </span>
                      </div>
                    </td>

                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2 font-mono text-[10px] text-[#806D7A]">
                        <Globe size={13} />
                        {log.ip_address ?? "—"}
                      </div>
                    </td>

                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center gap-2 text-xs text-[#806D7A]">
                        <Clock3 size={14} />
                        {new Date(log.created_at).toLocaleString()}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <p className="mt-4 flex items-center gap-2 text-[10px] text-[#A18D98]">
        <CircleDot size={12} />
        Showing the latest 100 audit records.
      </p>
    </main>
  );
}
