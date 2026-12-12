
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
    },
    {
      label: "Active batches",
      value: batches.filter((batch) => batch.status === "active").length,
    },
    {
      label: "Recalled batches",
      value: batches.filter((batch) => batch.status === "recalled").length,
    },
    {
      label: "Expired batches",
      value: batches.filter((batch) => batch.status === "expired").length,
    },
  ];

  function formatDate(date: Date | null) {
    if (!date) return "—";
    return new Date(date).toLocaleDateString();
  }

  function statusStyle(status: Batch["status"]) {
    switch (status) {
      case "active":
        return "bg-green-50 text-green-700";
      case "recalled":
        return "bg-red-50 text-red-700";
      case "expired":
        return "bg-gray-100 text-gray-700";
      default:
        return "bg-amber-50 text-amber-700";
    }
  }

  return (
    <div>
      <div className="mb-8">
        <p className="text-sm font-medium text-[#315CF5]">
          Administration
        </p>

        <h2 className="mt-1 text-2xl font-bold text-[#172033]">
          Product batches
        </h2>

        <p className="mt-2 text-sm text-[#7B8494]">
          Monitor product batches registered by companies across VeriMark.
        </p>
      </div>

      <div className="mb-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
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
            All product batches
          </h3>

          <p className="mt-1 text-sm text-[#7B8494]">
            Showing {batches.length} batch(es) across all companies.
          </p>
        </div>

        {batches.length === 0 ? (
          <div className="px-6 py-16 text-center">
            <h3 className="font-semibold text-[#172033]">
              No batches registered yet
            </h3>

            <p className="mt-2 text-sm text-[#7B8494]">
              Product batches created by registered companies
              will appear here.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-[#F8F9FB] text-xs uppercase text-[#7B8494]">
                <tr>
                  <th className="px-6 py-4">Product</th>
                  <th className="px-6 py-4">Batch number</th>
                  <th className="px-6 py-4">Company</th>
                  <th className="px-6 py-4">Quantity</th>
                  <th className="px-6 py-4">Manufactured</th>
                  <th className="px-6 py-4">Expiry date</th>
                  <th className="px-6 py-4">Status</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-[#E9ECF2]">
                {batches.map((batch) => (
                  <tr key={batch.id}>
                    <td className="px-6 py-4">
                      <p className="font-semibold text-[#172033]">
                        {batch.product_name}
                      </p>

                      <p className="mt-1 text-xs text-[#7B8494]">
                        {batch.product_category}
                      </p>
                    </td>

                    <td className="px-6 py-4 font-mono text-xs text-[#315CF5]">
                      {batch.batch_number}
                    </td>

                    <td className="px-6 py-4">
                      <p className="font-medium text-[#172033]">
                        {batch.company_name}
                      </p>

                      <p className="mt-1 text-xs text-[#7B8494]">
                        {batch.company_code}
                      </p>
                    </td>

                    <td className="px-6 py-4 text-[#657084]">
                      {Number(batch.quantity).toLocaleString()}{" "}
                      {batch.quantity_unit}
                    </td>

                    <td className="px-6 py-4 text-[#657084]">
                      {formatDate(batch.manufacture_date)}
                    </td>

                    <td className="px-6 py-4 text-[#657084]">
                      {formatDate(batch.expiry_date)}
                    </td>

                    <td className="px-6 py-4">
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-semibold ${statusStyle(batch.status)}`}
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
    </div>
  );
}
