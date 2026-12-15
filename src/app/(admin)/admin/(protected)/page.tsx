
import {
  Building2,
  ClipboardList,
  Package,
  ShieldCheck,
  Activity,
  Clock3,
} from "lucide-react";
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
      icon: ClipboardList,
    },
    {
      label: "Pending reviews",
      value: stats.pending_applications,
      description: "Applications awaiting a decision",
      icon: Clock3,
      highlight: true,
    },
    {
      label: "Registered companies",
      value: stats.total_companies,
      description: "Companies registered with VeriMark",
      icon: Building2,
    },
    {
      label: "Active companies",
      value: stats.active_companies,
      description: "Companies currently active",
      icon: ShieldCheck,
    },
    {
      label: "Total batches",
      value: stats.total_batches,
      description: "Product batches registered",
      icon: Package,
    },
    {
      label: "Active batches",
      value: stats.active_batches,
      description: "Batches currently active",
      icon: Activity,
    },
  ];

  return (
    <main className="min-h-dvh bg-[#FBE9CF] px-5 py-8 font-[Helvetica,Arial,sans-serif] text-[#40233D] sm:px-8 lg:px-10 lg:py-10">
      <div className="mx-auto max-w-7xl">
        {/* Page heading */}
        <div className="mb-9">
          <div className="mb-3 flex items-center gap-2">
            <span className="h-1.5 w-1.5 rounded-full bg-[#FF5146]" />
            <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#FF5146]">
              Platform administration
            </p>
          </div>

          <h1 className="text-3xl font-bold tracking-tight text-[#40233D] sm:text-4xl">
            Overview.
          </h1>

          <p className="mt-3 max-w-xl text-sm leading-6 text-[#806D7A]">
            Monitor company applications, registered companies and product
            batches across the VeriMark platform.
          </p>
        </div>

        {/* Overview heading */}
        <div className="mb-5 flex items-center justify-between">
          <h2 className="text-sm font-bold text-[#40233D]">
            Platform statistics
          </h2>

          <span className="rounded-full border border-[#E9D7C2] bg-[#FFF9EF] px-3 py-1.5 text-[10px] font-semibold text-[#806D7A]">
            All time
          </span>
        </div>

        {/* Statistics */}
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {cards.map((card) => {
            const Icon = card.icon;

            return (
              <section
                key={card.label}
                className="rounded-2xl border border-[#E9D7C2] bg-[#FFF9EF] p-5 transition hover:border-[#40233D]/20 sm:p-6"
              >
                <div className="flex items-start justify-between">
                  <p className="text-xs font-semibold text-[#806D7A]">
                    {card.label}
                  </p>

                  <div
                    className={`flex h-10 w-10 items-center justify-center rounded-xl ${
                      card.highlight
                        ? "bg-[#FF5146]/10 text-[#FF5146]"
                        : "bg-[#40233D]/[0.06] text-[#40233D]"
                    }`}
                  >
                    <Icon size={19} />
                  </div>
                </div>

                <p className="mt-6 text-3xl font-bold tracking-tight tabular-nums text-[#40233D]">
                  {Number(card.value).toLocaleString()}
                </p>

                <p className="mt-2 text-xs leading-5 text-[#A18D98]">
                  {card.description}
                </p>

                {card.highlight && (
                  <div className="mt-4 inline-flex items-center gap-1.5 text-[10px] font-bold text-[#FF5146]">
                    <span className="h-1.5 w-1.5 rounded-full bg-[#FF5146]" />
                    Requires attention
                  </div>
                )}
              </section>
            );
          })}
        </div>

        {/* Footer note */}
        <div className="mt-8 flex items-center gap-2 border-t border-[#40233D]/10 pt-5">
          <ShieldCheck size={16} className="text-[#806D7A]" />
          <p className="text-[11px] text-[#A18D98]">
            VeriMark platform administration dashboard.
          </p>
        </div>
      </div>
    </main>
  );
}
