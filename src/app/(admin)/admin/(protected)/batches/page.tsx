
import {
  Package,
  Activity,
  AlertTriangle,
  CalendarX,
  Building2,
  CalendarDays,
  Hash,
  Factory,
} from "lucide-react";
import { db } from "@/lib/db";

export const instant = false;

type Batch = {
  id: string;
  company_name: string;
  company_code: string;
  product_name: string;
  product_category: string;
  batch_number: string;
  manufacture_date: Date | null;
  expiry_date: Date | null;
  quantity: string;
  quantity_unit: string;
  status: "draft" | "active" | "recalled" | "expired";
  created_at: Date;
};

export default async function AdminBatchesPage() {
  const result = await db.query(`
    SELECT
      b.id,
      c.registered_name AS company_name,
      c.company_code,
      b.product_name,
      b.product_category,
      b.batch_number,
      b.manufacture_date,
      b.expiry_date,
      b.quantity,
      b.quantity_unit,
      b.status,
      b.created_at
    FROM batches b
    INNER JOIN companies c
      ON c.id = b.company_id
    ORDER BY b.created_at DESC
  `);

  const batches = result.rows as Batch[];

  const stats = [
    {
      label: "Total batches",
      value: batches.length,
      description: "All registered product batches",
      icon: Package,
    },
    {
      label: "Active batches",
      value: batches.filter((batch) => batch.status === "active").length,
      description: "Currently active batches",
      icon: Activity,
    },
    {
      label: "Recalled batches",
      value: batches.filter((batch) => batch.status === "recalled").length,
      description: "Batches marked for recall",
      icon: AlertTriangle,
      highlight: true,
    },
    {
      label: "Expired batches",
      value: batches.filter((batch) => batch.status === "expired").length,
      description: "Batches past their expiry status",
      icon: CalendarX,
    },
  ];

  function formatDate(date: Date | null) {
    if (!date) return "—";
    return new Date(date).toLocaleDateString();
  }

  function statusStyle(status: Batch["status"]) {
    switch (status) {
      case "active":
        return "bg-[#40233D]/[0.07] text-[#40233D]";
      case "recalled":
        return "bg-[#FF5146]/10 text-[#D9433B]";
      case "expired":
        return "bg-[#806D7A]/10 text-[#806D7A]";
      default:
        return "bg-[#FBE9CF] text-[#806D7A]";
    }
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
          Product batches.
        </h1>

        <p className="mt-3 max-w-xl text-sm leading-6 text-[#806D7A]">
          Monitor product batches registered by companies across
          the VeriMark platform.
        </p>
      </div>

      {/* Statistics */}
      <div className="mb-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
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

                <div
                  className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${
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

      {/* Batches table */}
      <section className="overflow-hidden rounded-2xl border border-[#E9D7C2] bg-[#FFF9EF]">
        <div className="flex flex-col justify-between gap-2 border-b border-[#E9D7C2] px-5 py-5 sm:flex-row sm:items-center sm:px-6">
          <div>
            <h2 className="text-base font-bold text-[#40233D]">
              All product batches
            </h2>

            <p className="mt-1 text-xs text-[#A18D98]">
              Product and manufacturing records across all companies
            </p>
          </div>

          <span className="w-fit rounded-full border border-[#E9D7C2] bg-[#FBE9CF] px-3 py-1.5 text-[10px] font-bold text-[#806D7A]">
            {batches.length.toLocaleString()} batches
          </span>
        </div>

        {batches.length === 0 ? (
          <div className="px-6 py-20 text-center">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#40233D]/[0.06] text-[#806D7A]">
              <Package size={24} />
            </div>

            <h3 className="mt-4 text-sm font-bold text-[#40233D]">
              No batches registered yet
            </h3>

            <p className="mx-auto mt-2 max-w-sm text-xs leading-5 text-[#A18D98]">
              Product batches created by registered companies
              will appear here.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[1100px] text-left text-sm">
              <thead className="bg-[#FBE9CF]/60 text-[10px] uppercase tracking-wider text-[#806D7A]">
                <tr>
                  <th className="px-6 py-4 font-bold">Product</th>
                  <th className="px-6 py-4 font-bold">Batch number</th>
                  <th className="px-6 py-4 font-bold">Company</th>
                  <th className="px-6 py-4 font-bold">Quantity</th>
                  <th className="px-6 py-4 font-bold">Manufactured</th>
                  <th className="px-6 py-4 font-bold">Expiry date</th>
                  <th className="px-6 py-4 font-bold">Status</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-[#E9D7C2]">
                {batches.map((batch) => (
                  <tr
                    key={batch.id}
                    className="transition-colors hover:bg-[#FBE9CF]/30"
                  >
                    <td className="px-6 py-4">
                      <div className="flex items-start gap-3">
                        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#40233D]/[0.06] text-[#40233D]">
                          <Package size={16} />
                        </div>

                        <div>
                          <p className="font-semibold text-[#40233D]">
                            {batch.product_name}
                          </p>
                          <p className="mt-1 text-[11px] text-[#A18D98]">
                            {batch.product_category}
                          </p>
                        </div>
                      </div>
                    </td>

                    <td className="px-6 py-4">
                      <span className="inline-flex items-center gap-1.5 rounded-md bg-[#40233D]/[0.06] px-2.5 py-1 font-mono text-[11px] font-semibold text-[#40233D]">
                        <Hash size={12} />
                        {batch.batch_number}
                      </span>
                    </td>

                    <td className="px-6 py-4">
                      <p className="font-semibold text-[#40233D]">
                        {batch.company_name}
                      </p>
                      <p className="mt-1 text-[11px] text-[#A18D98]">
                        {batch.company_code}
                      </p>
                    </td>

                    <td className="px-6 py-4 whitespace-nowrap text-xs font-semibold text-[#806D7A]">
                      {Number(batch.quantity).toLocaleString()}{" "}
                      {batch.quantity_unit}
                    </td>

                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center gap-2 text-xs text-[#806D7A]">
                        <CalendarDays size={13} />
                        {formatDate(batch.manufacture_date)}
                      </div>
                    </td>

                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center gap-2 text-xs text-[#806D7A]">
                        <CalendarDays size={13} />
                        {formatDate(batch.expiry_date)}
                      </div>
                    </td>

                    <td className="px-6 py-4">
                      <span
                        className={`inline-flex rounded-full px-3 py-1.5 text-[10px] font-bold capitalize ${statusStyle(batch.status)}`}
                      >
                        {batch.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </main>
  );
}
