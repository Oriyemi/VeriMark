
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
      label: "Total activities shown",
      value: logs.length,
    },
    {
      label: "Platform admin actions",
      value: logs.filter((log) => log.actor_type === "platform_admin").length,
    },
    {
      label: "Company user actions",
      value: logs.filter((log) => log.actor_type === "company_user").length,
    },
  ];

  return (
    <div>
      <div className="mb-8">
        <p className="text-sm font-medium text-[#315CF5]">
          Administration
        </p>

        <h2 className="mt-1 text-2xl font-bold text-[#172033]">
          Audit logs
        </h2>

        <p className="mt-2 text-sm text-[#7B8494]">
          Monitor important activities performed across VeriMark.
          The latest 100 records are displayed.
        </p>
      </div>

      <div className="mb-6 grid gap-4 sm:grid-cols-3">
        {stats.map((stat) => (
          <section
            key={stat.label}
            className="rounded-xl border border-[#E9ECF2] bg-white p-5"
          >
            <p className="text-sm text-[#7B8494]">
              {stat.label}
            </p>

            <p className="mt-2 text-2xl font-bold text-[#172033]">
              {stat.value}
            </p>
          </section>
        ))}
      </div>

      <section className="overflow-hidden rounded-xl border border-[#E9ECF2] bg-white">
        <div className="border-b border-[#E9ECF2] px-6 py-5">
          <h3 className="font-semibold text-[#172033]">
            Activity history
          </h3>

          <p className="mt-1 text-sm text-[#7B8494]">
            {logs.length} activity record(s) found
          </p>
        </div>

        {logs.length === 0 ? (
          <div className="px-6 py-16 text-center">
            <h3 className="font-semibold text-[#172033]">
              No activity recorded yet
            </h3>

            <p className="mt-2 text-sm text-[#7B8494]">
              Platform and company activities will appear here
              when audit events are recorded.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-[#F8F9FB] text-xs uppercase text-[#7B8494]">
                <tr>
                  <th className="px-6 py-4">Action</th>
                  <th className="px-6 py-4">Performed by</th>
                  <th className="px-6 py-4">Affected record</th>
                  <th className="px-6 py-4">Company ID</th>
                  <th className="px-6 py-4">IP address</th>
                  <th className="px-6 py-4">Date and time</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-[#E9ECF2]">
                {logs.map((log) => (
                  <tr key={log.id}>
                    <td className="px-6 py-4">
                      <p className="font-semibold text-[#172033]">
                        {log.action.replaceAll("_", " ")}
                      </p>

                      <p className="mt-1 text-xs text-[#7B8494]">
                        {log.actor_type.replaceAll("_", " ")}
                      </p>
                    </td>

                    <td className="px-6 py-4 text-[#657084]">
                      {log.actor_type === "platform_admin"
                        ? "Platform administrator"
                        : log.actor_type === "company_user"
                          ? "Company user"
                          : "System"}
                    </td>

                    <td className="px-6 py-4">
                      <p className="text-[#172033]">
                        {log.entity_type.replaceAll("_", " ")}
                      </p>

                      <p className="mt-1 text-xs text-[#7B8494]">
                        {log.entity_id ?? "No record ID"}
                      </p>
                    </td>

                    <td className="px-6 py-4 text-xs text-[#657084]">
                      {log.company_id ?? "—"}
                    </td>

                    <td className="px-6 py-4 text-xs text-[#657084]">
                      {log.ip_address ?? "—"}
                    </td>

                    <td className="px-6 py-4 text-[#657084]">
                      {new Date(log.created_at).toLocaleString()}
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
