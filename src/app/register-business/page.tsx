
import Link from "next/link";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { Building2, Store, ShieldCheck } from "lucide-react";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";

export const instant = false;

export default async function RegisterBusinessPage() {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session) redirect("/sign-in");

  if (!session.user.emailVerified) redirect("/sign-in");

  const [companyResult, retailResult, applicationResult] =
    await Promise.all([
      db.query(
        `SELECT c.id
         FROM company_members cm
         JOIN companies c ON c.id = cm.company_id
         WHERE cm.user_id = $1
           AND cm.status = 'active'
           AND c.status = 'active'
         LIMIT 1`,
        [session.user.id],
      ),
      db.query(
        `SELECT s.id
         FROM retail_store_members m
         JOIN retail_stores s ON s.id = m.store_id
         WHERE m.user_id = $1
           AND m.status = 'active'
           AND s.status = 'active'
         LIMIT 1`,
        [session.user.id],
      ),
      db.query(
        `SELECT status
         FROM company_applications
         WHERE applicant_user_id = $1
           AND status IN ('pending', 'more_info')
         ORDER BY created_at DESC
         LIMIT 1`,
        [session.user.id],
      ),
    ]);

  const hasCompany = companyResult.rows.length > 0;
  const hasRetail = retailResult.rows.length > 0;

  if (hasCompany && hasRetail) redirect("/workspace");
  if (hasCompany) redirect("/company/dashboard");
  if (hasRetail) redirect("/retail/pos");

  const application = applicationResult.rows[0];

  return (
    <main className="min-h-dvh bg-[#FBE9CF] px-5 py-12 text-[#40233D]">
      <div className="mx-auto max-w-4xl">
        <div className="mb-10 text-center">
          <ShieldCheck className="mx-auto mb-4" size={38} />
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#FF5146]">
            Welcome to VeriMark
          </p>
          <h1 className="mt-3 text-3xl font-bold">
            What type of business do you operate?
          </h1>
          <p className="mt-3 text-sm text-[#806D7A]">
            Choose how you want to use VeriMark. You can register both
            using the same account.
          </p>
        </div>

        {application && (
          <div className="mb-6 rounded-xl border border-[#E9D7C2] bg-white p-4 text-sm">
            Your company application is currently{" "}
            <strong>{application.status === "more_info"
              ? "awaiting additional information"
              : "under review"}</strong>.
            You can still register a retail store.
            {application.status === "more_info" && (
              <Link
                href="/company/dashboard"
                className="ml-1 font-bold text-[#FF5146]"
              >
                View application
              </Link>
            )}
          </div>
        )}

        <div className="grid gap-6 md:grid-cols-2">
          <Link
            href="/company/apply"
            className="rounded-2xl border border-[#E9D7C2] bg-white p-8 transition hover:-translate-y-1 hover:shadow-lg"
          >
            <Building2 size={36} className="text-[#FF5146]" />
            <h2 className="mt-6 text-xl font-bold">
              Manufacturing Company
            </h2>
            <p className="mt-3 text-sm leading-6 text-[#806D7A]">
              Register your company, manage product batches and
              generate product verification codes.
            </p>
            <p className="mt-6 font-bold text-[#FF5146]">
              Register company →
            </p>
          </Link>

          <Link
            href="/retail/register"
            className="rounded-2xl border border-[#E9D7C2] bg-white p-8 transition hover:-translate-y-1 hover:shadow-lg"
          >
            <Store size={36} className="text-[#FF5146]" />
            <h2 className="mt-6 text-xl font-bold">
              Retail Business
            </h2>
            <p className="mt-3 text-sm leading-6 text-[#806D7A]">
              Register your store, manage products, process sales
              and verify products.
            </p>
            <p className="mt-6 font-bold text-[#FF5146]">
              Register retail store →
            </p>
          </Link>
        </div>
      </div>
    </main>
  );
}
