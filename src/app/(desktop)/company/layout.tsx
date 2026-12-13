import { headers } from "next/headers";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import CompanySidebar from "@/components/company-sidebar";

export default async function CompanyLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session) return children;

  const result = await db.query(
    `SELECT cm.id
     FROM company_members cm
     JOIN companies c ON c.id = cm.company_id
     WHERE cm.user_id = $1
       AND cm.status = 'active'
       AND c.status = 'active'
     LIMIT 1`,
    [session.user.id],
  );

  if (result.rows.length === 0) return children;

  return (
    <div className="min-h-dvh bg-[#F6F7FB] lg:flex">
      <CompanySidebar />
      <div className="min-w-0 flex-1">{children}</div>
    </div>
  );
}