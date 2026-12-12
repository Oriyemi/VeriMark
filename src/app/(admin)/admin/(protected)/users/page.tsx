
import { db } from "@/lib/db";

export const instant = false;

type User = {
  id: string;
  name: string | null;
  email: string;
  emailVerified: boolean;
  createdAt: Date;
  company_count: number;
};

export default async function AdminUsersPage() {
  const result = await db.query(`
    SELECT
      u.id,
      u.name,
      u.email,
      u."emailVerified",
      u."createdAt",
      COUNT(DISTINCT cm.company_id)::int AS company_count
    FROM "user" u
    LEFT JOIN company_members cm
      ON cm.user_id = u.id
    GROUP BY
      u.id,
      u.name,
      u.email,
      u."emailVerified",
      u."createdAt"
    ORDER BY u."createdAt" DESC
  `);

  const users = result.rows as User[];

  const stats = [
    {
      label: "Total users",
      value: users.length,
    },
    {
      label: "Verified users",
      value: users.filter((user) => user.emailVerified).length,
    },
    {
      label: "Unverified users",
      value: users.filter((user) => !user.emailVerified).length,
    },
  ];

  return (
    <div>
      <div className="mb-8">
        <p className="text-sm font-medium text-[#315CF5]">
          Administration
        </p>

        <h2 className="mt-1 text-2xl font-bold text-[#172033]">
          Users
        </h2>

        <p className="mt-2 text-sm text-[#7B8494]">
          View registered user accounts across the VeriMark platform.
        </p>
      </div>

      <div className="mb-6 grid gap-4 sm:grid-cols-3">
        {stats.map((stat) => (
          <section
            key={stat.label}
            className="rounded-xl border border-[#E9ECF2] bg-white p-5"
          >
            <p className="text-sm text-[#7B8494]">{stat.label}</p>
            <p className="mt-2 text-2xl font-bold text-[#172033]">
              {stat.value}
            </p>
          </section>
        ))}
      </div>

      <section className="overflow-hidden rounded-xl border border-[#E9ECF2] bg-white">
        <div className="border-b border-[#E9ECF2] px-6 py-5">
          <h3 className="font-semibold text-[#172033]">
            All users
          </h3>

          <p className="mt-1 text-sm text-[#7B8494]">
            {users.length} registered user(s)
          </p>
        </div>

        {users.length === 0 ? (
          <div className="px-6 py-16 text-center">
            <h3 className="font-semibold text-[#172033]">
              No users found
            </h3>

            <p className="mt-2 text-sm text-[#7B8494]">
              Registered VeriMark accounts will appear here.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-[#F8F9FB] text-xs uppercase text-[#7B8494]">
                <tr>
                  <th className="px-6 py-4">User</th>
                  <th className="px-6 py-4">Email</th>
                  <th className="px-6 py-4">Verification</th>
                  <th className="px-6 py-4">Companies</th>
                  <th className="px-6 py-4">Date joined</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-[#E9ECF2]">
                {users.map((user) => (
                  <tr key={user.id}>
                    <td className="px-6 py-4">
                      <p className="font-semibold text-[#172033]">
                        {user.name || "Unnamed user"}
                      </p>
                    </td>

                    <td className="px-6 py-4 text-[#657084]">
                      {user.email}
                    </td>

                    <td className="px-6 py-4">
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-semibold ${
                          user.emailVerified
                            ? "bg-green-50 text-green-700"
                            : "bg-amber-50 text-amber-700"
                        }`}
                      >
                        {user.emailVerified ? "Verified" : "Unverified"}
                      </span>
                    </td>

                    <td className="px-6 py-4 text-[#657084]">
                      {user.company_count}
                    </td>

                    <td className="px-6 py-4 text-[#657084]">
                      {new Date(user.createdAt).toLocaleDateString()}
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
