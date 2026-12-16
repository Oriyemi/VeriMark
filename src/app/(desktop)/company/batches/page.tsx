
import Link from "next/link";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import RegenerateButton from "./regenerate-button";
import {
  ArrowLeft,
  ArrowRight,
  Package,
  Plus,
  QrCode,
  ScanLine,
  ShieldCheck,
} from "lucide-react";

export const instant = false;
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

  const totalProducts = batches.reduce(
    (total: number, batch: { generated_products: number }) =>
      total + batch.generated_products,
    0,
  );

  const totalScans = batches.reduce(
    (total: number, batch: { total_scans: number }) =>
      total + batch.total_scans,
    0,
  );

  function statusStyle(status: string) {
    switch (status) {
      case "active":
        return "bg-[#E8F0E8] text-[#386342]";
      case "recalled":
        return "bg-[#FF5146]/10 text-[#B83C34]";
      case "expired":
        return "bg-[#EAE3E9] text-[#806D7A]";
      default:
        return "bg-[#FBE9CF] text-[#946B35]";
    }
  }

  return (
    <main className="min-h-dvh bg-[#FBE9CF] px-5 py-8 font-[Helvetica,Arial,sans-serif] sm:px-8 sm:py-12">
      <div className="mx-auto max-w-7xl space-y-8">

        {/* Page heading */}
        <header>
          <Link
            href="/company/dashboard"
            className="inline-flex items-center gap-2 text-sm font-medium text-[#806D7A] transition hover:text-[#FF5146]"
          >
            <ArrowLeft size={16} />
            Back to dashboard
          </Link>

          <div className="mt-8 flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#FF5146]">
                Company portal
              </p>

              <p className="mt-3 text-sm font-medium text-[#806D7A]">
                {company.registered_name}
              </p>

              <h1 className="mt-2 text-3xl font-semibold tracking-tight text-[#40233D] sm:text-4xl">
                Product batches
              </h1>

              <p className="mt-3 max-w-xl text-sm leading-7 text-[#806D7A]">
                Create, manage and monitor your company's product batches
                and verification activity.
              </p>
            </div>

            <Link
              href="/company/batches/new"
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#FF5146] px-5 py-3.5 text-sm font-semibold text-white transition hover:bg-[#E9443B]"
            >
              <Plus size={18} />
              Create batch
            </Link>
          </div>
        </header>

        {/* Summary cards */}
        <section className="grid gap-4 sm:grid-cols-3">
          <div className="rounded-2xl border border-[#E9D7C2] bg-[#FFF9EF] p-5">
            <div className="flex items-center justify-between">
              <p className="text-sm font-medium text-[#806D7A]">
                Total batches
              </p>
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#FBE9CF] text-[#40233D]">
                <Package size={19} />
              </div>
            </div>
            <p className="mt-5 text-3xl font-semibold tabular-nums text-[#40233D]">
              {batches.length}
            </p>
            <p className="mt-1 text-xs text-[#A18D98]">
              Registered production batches
            </p>
          </div>

          <div className="rounded-2xl border border-[#E9D7C2] bg-[#FFF9EF] p-5">
            <div className="flex items-center justify-between">
              <p className="text-sm font-medium text-[#806D7A]">
                Generated products
              </p>
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#FBE9CF] text-[#40233D]">
                <QrCode size={19} />
              </div>
            </div>
            <p className="mt-5 text-3xl font-semibold tabular-nums text-[#40233D]">
              {totalProducts.toLocaleString("en-GB")}
            </p>
            <p className="mt-1 text-xs text-[#A18D98]">
              Individual product credentials
            </p>
          </div>

          <div className="rounded-2xl border border-[#E9D7C2] bg-[#FFF9EF] p-5">
            <div className="flex items-center justify-between">
              <p className="text-sm font-medium text-[#806D7A]">
                Recorded scans
              </p>
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#FBE9CF] text-[#FF5146]">
                <ScanLine size={19} />
              </div>
            </div>
            <p className="mt-5 text-3xl font-semibold tabular-nums text-[#40233D]">
              {totalScans.toLocaleString("en-GB")}
            </p>
            <p className="mt-1 text-xs text-[#A18D98]">
              Total product verification scans
            </p>
          </div>
        </section>

        {/* Batch listing */}
        <section className="overflow-hidden rounded-2xl border border-[#E9D7C2] bg-[#FFF9EF]">
          <div className="flex flex-col justify-between gap-2 border-b border-[#E9D7C2] p-5 sm:flex-row sm:items-center sm:p-6">
            <div>
              <h2 className="font-semibold text-[#40233D]">
                All batches
              </h2>
              <p className="mt-1 text-xs text-[#806D7A]">
                {batches.length} registered{" "}
                {batches.length === 1 ? "batch" : "batches"}
              </p>
            </div>

            <div className="flex items-center gap-2 text-xs text-[#806D7A]">
              <ShieldCheck size={15} className="text-[#FF5146]" />
              Product verification management
            </div>
          </div>

          {batches.length === 0 ? (
            <div className="px-6 py-20 text-center">
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-[#FBE9CF] text-[#40233D]">
                <Package size={28} />
              </div>

              <h3 className="mt-5 font-semibold text-[#40233D]">
                No batches created yet
              </h3>

              <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-[#806D7A]">
                Create your first product batch to start generating
                unique verification credentials for your products.
              </p>

              <Link
                href="/company/batches/new"
                className="mt-6 inline-flex items-center gap-2 rounded-xl bg-[#FF5146] px-5 py-3.5 text-sm font-semibold text-white transition hover:bg-[#E9443B]"
              >
                <Plus size={17} />
                Create your first batch
              </Link>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[950px] text-left text-sm">
                <thead className="bg-[#FBE9CF]/60 text-[#806D7A]">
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

                <tbody className="divide-y divide-[#E9D7C2]">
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
                    <tr
                      key={batch.id}
                      className="transition hover:bg-[#FBE9CF]/30"
                    >
                      <td className="px-6 py-5">
                        <p className="font-semibold text-[#40233D]">
                          {batch.product_name}
                        </p>
                        <p className="mt-1 text-xs capitalize text-[#806D7A]">
                          {batch.product_category}
                        </p>
                      </td>

                      <td className="whitespace-nowrap px-6 py-5 font-medium text-[#40233D]">
                        {batch.batch_number}
                      </td>

                      <td className="whitespace-nowrap px-6 py-5 text-[#806D7A]">
                        {batch.quantity} {batch.quantity_unit}
                      </td>

                      <td className="px-6 py-5 font-medium tabular-nums text-[#40233D]">
                        {batch.generated_products}
                      </td>

                      <td className="px-6 py-5 font-medium tabular-nums text-[#40233D]">
                        {batch.total_scans}
                      </td>

                      <td className="px-6 py-5">
                        <span
                          className={`inline-flex rounded-full px-3 py-1.5 text-xs font-semibold capitalize ${statusStyle(batch.status)}`}
                        >
                          {batch.status}
                        </span>
                      </td>

                      <td className="whitespace-nowrap px-6 py-5 text-[#806D7A]">
                        {new Date(batch.created_at).toLocaleDateString("en-GB")}
                      </td>

                      <td className="whitespace-nowrap px-6 py-5">
                        {canRegenerate && batch.status === "active" ? (
                          <RegenerateButton batchId={batch.id} />
                        ) : (
                          <span className="text-xs text-[#A18D98]">
                            —
                          </span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        <div className="flex items-center gap-2 text-xs text-[#806D7A]">
          <ShieldCheck size={15} className="text-[#FF5146]" />
          Batch management access is determined by your company role.
        </div>
      </div>
    </main>
  );
}
