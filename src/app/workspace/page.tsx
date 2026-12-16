
import Link from "next/link";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { Building2, Store, Plus, ShieldCheck } from "lucide-react";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";

export const instant = false;

export default async function WorkspacePage() {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session) redirect("/sign-in");

  const [companyResult, retailResult] = await Promise.all([
    db.query(
      `SELECT c.registered_name
       FROM company_members cm
       JOIN companies c ON c.id = cm.company_id
       WHERE cm.user_id = $1
         AND cm.status = 'active'
         AND c.status = 'active'
       ORDER BY cm.joined_at DESC
       LIMIT 1`,
      [session.user.id],
    ),
    db.query(
      `SELECT s.store_name
       FROM retail_store_members m
       JOIN retail_stores s ON s.id = m.store_id
       WHERE m.user_id = $1
         AND m.status = 'active'
         AND s.status = 'active'
       LIMIT 1`,
      [session.user.id],
    ),
  ]);

  const company = companyResult.rows[0];
  const retail = retailResult.rows[0];

  if (company && !retail) redirect("/company/dashboard");
  if (retail && !company) redirect("/retail/pos");
  if (!company && !retail) redirect("/register-business");

  return (
    <main className="min-h-dvh bg-[#FBE9CF] px-5 py-12 text-[#40233D]">
      <div className="mx-auto max-w-4xl">
        <div className="mb-10 text-center">
          <ShieldCheck size={38} className="mx-auto mb-4" />
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#FF5146]">
            VeriMark Workspace
          </p>
          <h1 className="mt-3 text-3xl font-bold">
            Choose your workspace
          </h1>
          <p className="mt-3 text-sm text-[#806D7A]">
            Which business would you like to manage?
          </p>
        </div>

        <div className="grid gap-6 md:grid-cols-2">
          <Link
            href="/company/dashboard"
            className="rounded-2xl border border-[#E9D7C2] bg-white p-8 transition hover:-translate-y-1 hover:shadow-lg"
          >
            <Building2 size={36} className="text-[#FF5146]" />
            <h2 className="mt-6 text-xl font-bold">
              Manufacturing Company
            </h2>
            <p className="mt-2 text-sm text-[#806D7A]">
              {company.registered_name}
            </p>
            <p className="mt-6 font-bold text-[#FF5146]">
              Open company dashboard →
            </p>
          </Link>

          <Link
            href="/retail/pos"
            className="rounded-2xl border border-[#E9D7C2] bg-white p-8 transition hover:-translate-y-1 hover:shadow-lg"
          >
            <Store size={36} className="text-[#FF5146]" />
            <h2 className="mt-6 text-xl font-bold">
              Retail Business
            </h2>
            <p className="mt-2 text-sm text-[#806D7A]">
              {retail.store_name}
            </p>
            <p className="mt-6 font-bold text-[#FF5146]">
              Open retail POS →
            </p>
          </Link>
        </div>

        <div className="mt-8 text-center">
          <Link
            href="/register-business"
            className="inline-flex items-center gap-2 text-sm font-bold text-[#FF5146]"
          >
            <Plus size={17} />
            Register another business
          </Link>
        </div>
      </div>
    </main>
  );
}
