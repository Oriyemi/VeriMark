
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";

export const instant = false;

export default async function PostAuthPage() {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session) redirect("/sign-in");

  if (!session.user.emailVerified) redirect("/sign-in");

  const adminResult = await db.query(
    `SELECT admin_role
     FROM admin_users
     WHERE user_id = $1
       AND status = 'active'
     LIMIT 1`,
    [session.user.id],
  );

  if (adminResult.rows.length > 0) {
    redirect("/admin");
  }

  const [companyResult, retailResult] = await Promise.all([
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
  ]);

  const hasCompany = companyResult.rows.length > 0;
  const hasRetail = retailResult.rows.length > 0;

  if (hasCompany && hasRetail) redirect("/workspace");

  if (hasCompany) redirect("/company/dashboard");

  if (hasRetail) redirect("/retail/pos");

  redirect("/register-business");
}
