
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import RetailPOS from "./retail-pos";

// export const dynamic = "force-dynamic";

export default async function RetailPOSPage() {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session) {
    redirect("/sign-in?callbackURL=/retail/pos");
  }

  if (!session.user.emailVerified) {
    redirect("/sign-in");
  }

  const result = await db.query(
    `SELECT s.id, s.store_name
     FROM retail_store_members m
     JOIN retail_stores s ON s.id = m.store_id
     WHERE m.user_id = $1
       AND m.status = 'active'
       AND s.status = 'active'
     LIMIT 1`,
    [session.user.id]
  );

  const store = result.rows[0];

  if (!store) {
    redirect("/retail/register");
  }

  return <RetailPOS storeName={store.store_name} />;
}
