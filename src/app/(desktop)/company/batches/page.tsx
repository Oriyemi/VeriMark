
import Link from "next/link";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import RegenerateButton from "./regenerate-button";

export default async function CompanyBatchesPage() {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session) redirect("/sign-in");

  const companyResult = await db.query(
    `SELECT
       c.id AS company_id,
       c.registered_name,
       cm.role AS current_role
     FROM company_members cm
     JOIN companies c ON c.id = cm.company_id
     WHERE cm.user_id = $1
       AND cm.status = 'active'
       AND c.status = 'active'
     ORDER BY cm.joined_at DESC
     LIMIT 1`,
    [session.user.id],
  );

  const company = companyResult.rows[0];

  if (!company) redirect("/company/apply");

  const canRegenerate = ["owner", "manager"].includes(
    company.current_role,
  );

  const batchesResult = await db.query(
    `SELECT
       b.id,
       b.product_name,
       b.product_category,
       b.batch_number,
       b.manufacture_date,
       b.expiry_date,
       b.quantity,
       b.quantity_unit,
       b.status,
       b.created_at,
       COUNT(DISTINCT pu.id)::int AS generated_products,
       COUNT(DISTINCT ps.id)::int AS total_scans
     FROM batches b
     LEFT JOIN product_units pu
       ON pu.batch_id = b.id
     LEFT JOIN product_scans ps
       ON ps.product_unit_id = pu.id
     WHERE b.company_id = $1
     GROUP BY b.id
     ORDER BY b.created_at DESC`,
    [company.company_id],
  );

  const batches = batchesResult.rows;

  return (
    <main className="min-h-dvh bg-[#F6F7FB] px-5 py-10 sm:px-8">
      <div className="mx-auto max-w-7xl space-y-8">
        <header className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
          <div>
            <p className="text-sm font-medium text-[#64748B]">
              {company.registered_name}
            </p>
            <h1 className="mt-2 text-3xl font-bold text-[#0F172A]">
              Product batches
            </h1>
            <p className="mt-2 text-sm text-[#64748B]">
              Create and monitor your company's product batches.
            </p>
          </div>

          <Link
            href="/company/batches/new"
            className="inline-flex items-center justify-center rounded-lg bg-[#315CF5] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#2448CC]"
          >
            + Create batch
          </Link>
        </header>

        <section className="grid gap-4 sm:grid-cols-3">
          <div className="rounded-xl border border-[#E2E8F0] bg-white p-5">
            <p className="text-sm text-[#64748B]">Total batches</p>
            <p className="mt-2 text-2xl font-bold text-[#0F172A]">
              {batches.length}
            </p>
          </div>

          <div className="rounded-xl border border-[#E2E8F0] bg-white p-5">
            <p className="text-sm text-[#64748B]">Generated products</p>
            <p className="mt-2 text-2xl font-bold text-[#0F172A]">
              {batches.reduce(
                (total: number, batch: { generated_products: number }) =>
                  total + batch.generated_products,
                0,
              )}
            </p>
          </div>

          <div className="rounded-xl border border-[#E2E8F0] bg-white p-5">
            <p className="text-sm text-[#64748B]">Recorded scans</p>
            <p className="mt-2 text-2xl font-bold text-[#0F172A]">
              {batches.reduce(
                (total: number, batch: { total_scans: number }) =>
                  total + batch.total_scans,
                0,
              )}
            </p>
          </div>
        </section>

        <section className="overflow-hidden rounded-2xl border border-[#E2E8F0] bg-white">
          <div className="border-b border-[#E2E8F0] p-6">
            <h2 className="font-semibold text-[#0F172A]">
              All batches ({batches.length})
            </h2>
          </div>

          {batches.length === 0 ? (
            <div className="px-6 py-16 text-center">
              <h3 className="font-semibold text-[#0F172A]">
                No batches created yet
              </h3>
              <p className="mt-2 text-sm text-[#64748B]">
                Create your first product batch to start generating
                unique verification credentials.
              </p>
              <Link
                href="/company/batches/new"
                className="mt-5 inline-flex rounded-lg bg-[#315CF5] px-5 py-3 text-sm font-semibold text-white hover:bg-[#2448CC]"
              >
                Create your first batch
              </Link>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-[#F8FAFC] text-[#64748B]">
                  <tr>
                    <th className="px-6 py-4 font-medium">Product</th>
                    <th className="px-6 py-4 font-medium">Batch number</th>
                    <th className="px-6 py-4 font-medium">Quantity</th>
                    <th className="px-6 py-4 font-medium">Products</th>
                    <th className="px-6 py-4 font-medium">Scans</th>
                    <th className="px-6 py-4 font-medium">Status</th>
                    <th className="px-6 py-4 font-medium">Created</th>
                    <th className="px-6 py-4 font-medium">Actions</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-[#E2E8F0]">
                  {batches.map((batch: {
                    id: string;
                    product_name: string;
                    product_category: string;
                    batch_number: string;
                    quantity: string;
                    quantity_unit: string;
                    generated_products: number;
                    total_scans: number;
                    status: string;
                    created_at: string;
                  }) => (
                    <tr key={batch.id} className="hover:bg-[#F8FAFC]">
                      <td className="px-6 py-4">
                        <p className="font-medium text-[#0F172A]">
                          {batch.product_name}
                        </p>
                        <p className="mt-1 text-xs capitalize text-[#64748B]">
                          {batch.product_category}
                        </p>
                      </td>

                      <td className="whitespace-nowrap px-6 py-4 font-medium text-[#334155]">
                        {batch.batch_number}
                      </td>

                      <td className="whitespace-nowrap px-6 py-4 text-[#334155]">
                        {batch.quantity} {batch.quantity_unit}
                      </td>

                      <td className="px-6 py-4 text-[#334155]">
                        {batch.generated_products}
                      </td>

                      <td className="px-6 py-4 text-[#334155]">
                        {batch.total_scans}
                      </td>

                      <td className="px-6 py-4">
                        <span
                          className={`rounded-full px-3 py-1 text-xs font-medium capitalize ${
                            batch.status === "active"
                              ? "bg-emerald-50 text-emerald-700"
                              : batch.status === "recalled"
                                ? "bg-red-50 text-red-700"
                                : batch.status === "expired"
                                  ? "bg-slate-100 text-slate-600"
                                  : "bg-amber-50 text-amber-700"
                          }`}
                        >
                          {batch.status}
                        </span>
                      </td>

                      <td className="whitespace-nowrap px-6 py-4 text-[#64748B]">
                        {new Date(batch.created_at).toLocaleDateString("en-GB")}
                      </td>

                      <td className="px-6 py-4">
                        {canRegenerate && batch.status === "active" && (
                          <RegenerateButton batchId={batch.id} />
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
