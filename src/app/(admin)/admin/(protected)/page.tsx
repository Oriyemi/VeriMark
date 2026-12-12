
import { db } from "@/lib/db";

// Allow this dashboard to load database data at request time.
export const instant = false;

export default async function AdminDashboardPage() {
  const result = await db.query(`
    SELECT
      (SELECT COUNT(*) FROM company_applications)::int AS total_applications,
      (SELECT COUNT(*) FROM company_applications WHERE status = 'pending')::int AS pending_applications,
      (SELECT COUNT(*) FROM companies)::int AS total_companies,
      (SELECT COUNT(*) FROM companies WHERE status = 'active')::int AS active_companies,
      (SELECT COUNT(*) FROM batches)::int AS total_batches,
      (SELECT COUNT(*) FROM batches WHERE status = 'active')::int AS active_batches
  `);

  const stats = result.rows[0];

  const cards = [
    {
      label: "Total applications",
      value: stats.total_applications,
      description: "All submitted company applications",
    },
    {
      label: "Pending reviews",
      value: stats.pending_applications,
      description: "Applications awaiting a decision",
    },
    {
      label: "Registered companies",
      value: stats.total_companies,
      description: "Companies in VeriMark",
    },
    {
      label: "Active companies",
      value: stats.active_companies,
      description: "Companies currently active",
    },
    {
      label: "Total batches",
      value: stats.total_batches,
      description: "Product batches registered",
    },
    {
      label: "Active batches",
      value: stats.active_batches,
      description: "Batches currently active",
    },
  ];

  return (
    <div>
      <div className="mb-8">
        <p className="text-sm font-medium text-[#315CF5]">
          Overview
        </p>
        <h2 className="mt-1 text-2xl font-bold text-[#172033]">
          Admin dashboard
        </h2>
        <p className="mt-2 text-sm text-[#7B8494]">
          Monitor company applications, registered companies, and product batches.
        </p>
      </div>

      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {cards.map((card) => (
          <section
            key={card.label}
            className="rounded-xl border border-[#E9ECF2] bg-white p-6 shadow-sm"
          >
            <p className="text-sm font-medium text-[#7B8494]">
              {card.label}
            </p>
            <p className="mt-3 text-3xl font-bold text-[#172033]">
              {card.value.toLocaleString()}
            </p>
            <p className="mt-2 text-xs text-[#9AA2B1]">
              {card.description}
            </p>
          </section>
        ))}
      </div>
    </div>
  );
}
