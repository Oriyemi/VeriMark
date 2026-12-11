
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";

// Confirms that the current user is an active VeriMark administrator.
export async function requireAdmin() {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  // Not signed in: send them to the admin sign-in page.
  if (!session) {
    redirect("/admin/sign-in");
  }

  // Authentication alone does not grant admin access.
  const result = await db.query(
    `SELECT admin_role
     FROM admin_users
     WHERE user_id = $1
       AND status = 'active'
     LIMIT 1`,
    [session.user.id]
  );

  const admin = result.rows[0];

  // A normal company user must not access the admin dashboard.
  if (!admin) {
    redirect("/dashboard");
  }

  return {
    user: session.user,
    adminRole: admin.admin_role as "super_admin" | "admin",
  };
}

// Restricts sensitive operations to super administrators.
export async function requireSuperAdmin() {
  const admin = await requireAdmin();

  if (admin.adminRole !== "super_admin") {
    redirect("/admin");
  }

  return admin;
}
