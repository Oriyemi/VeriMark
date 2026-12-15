
import {
  Users,
  UserCheck,
  UserX,
  Building2,
  CalendarDays,
  Mail,
} from "lucide-react";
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
      icon: Users,
      description: "All registered accounts",
    },
    {
      label: "Verified users",
      value: users.filter((user) => user.emailVerified).length,
      icon: UserCheck,
      description: "Email addresses confirmed",
    },
    {
      label: "Unverified users",
      value: users.filter((user) => !user.emailVerified).length,
      icon: UserX,
      description: "Awaiting email verification",
      highlight: true,
    },
  ];

  return (
    <main className="font-[Helvetica,Arial,sans-serif] text-[#40233D]">
      {/* Page heading */}
      <div className="mb-9">
        <div className="mb-3 flex items-center gap-2">
          <span className="h-1.5 w-1.5 rounded-full bg-[#FF5146]" />
          <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#FF5146]">
            Administration
          </p>
        </div>

        <h1 className="text-3xl font-bold tracking-tight text-[#40233D] sm:text-4xl">
          Users.
        </h1>

        <p className="mt-3 max-w-xl text-sm leading-6 text-[#806D7A]">
          View registered user accounts and their verification status
          across the VeriMark platform.
        </p>
      </div>

      {/* Statistics */}
      <div className="mb-8 grid gap-4 sm:grid-cols-3">
        {stats.map((stat) => {
          const Icon = stat.icon;

          return (
            <section
              key={stat.label}
              className="rounded-2xl border border-[#E9D7C2] bg-[#FFF9EF] p-5 sm:p-6"
            >
              <div className="flex items-center justify-between">
                <p className="text-xs font-semibold text-[#806D7A]">
                  {stat.label}
                </p>

                <div
                  className={`flex h-10 w-10 items-center justify-center rounded-xl ${
                    stat.highlight
                      ? "bg-[#FF5146]/10 text-[#FF5146]"
                      : "bg-[#40233D]/[0.06] text-[#40233D]"
                  }`}
                >
                  <Icon size={19} />
                </div>
              </div>

              <p className="mt-5 text-3xl font-bold tabular-nums text-[#40233D]">
                {stat.value.toLocaleString()}
              </p>

              <p className="mt-2 text-xs text-[#A18D98]">
                {stat.description}
              </p>
            </section>
          );
        })}
      </div>

      {/* Users table */}
      <section className="overflow-hidden rounded-2xl border border-[#E9D7C2] bg-[#FFF9EF]">
        <div className="flex flex-col justify-between gap-2 border-b border-[#E9D7C2] px-5 py-5 sm:flex-row sm:items-center sm:px-6">
          <div>
            <h2 className="text-base font-bold text-[#40233D]">
              All users
            </h2>
            <p className="mt-1 text-xs text-[#A18D98]">
              Registered VeriMark accounts
            </p>
          </div>

          <span className="w-fit rounded-full border border-[#E9D7C2] bg-[#FBE9CF] px-3 py-1.5 text-[10px] font-bold text-[#806D7A]">
            {users.length.toLocaleString()} users
          </span>
        </div>

        {users.length === 0 ? (
          <div className="px-6 py-20 text-center">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#40233D]/[0.06] text-[#806D7A]">
              <Users size={24} />
            </div>

            <h3 className="mt-4 text-sm font-bold text-[#40233D]">
              No users found
            </h3>

            <p className="mt-2 text-xs text-[#A18D98]">
              Registered VeriMark accounts will appear here.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] text-left text-sm">
              <thead className="bg-[#FBE9CF]/60 text-[10px] uppercase tracking-wider text-[#806D7A]">
                <tr>
                  <th className="px-6 py-4 font-bold">User</th>
                  <th className="px-6 py-4 font-bold">Email address</th>
                  <th className="px-6 py-4 font-bold">Verification</th>
                  <th className="px-6 py-4 font-bold">Companies</th>
                  <th className="px-6 py-4 font-bold">Date joined</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-[#E9D7C2]">
                {users.map((user) => (
                  <tr
                    key={user.id}
                    className="transition-colors hover:bg-[#FBE9CF]/30"
                  >
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#40233D]/[0.07] text-xs font-bold text-[#40233D]">
                          {(user.name || user.email)
                            .charAt(0)
                            .toUpperCase()}
                        </div>

                        <p className="font-semibold text-[#40233D]">
                          {user.name || "Unnamed user"}
                        </p>
                      </div>
                    </td>

                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2 text-[#806D7A]">
                        <Mail size={14} className="shrink-0" />
                        {user.email}
                      </div>
                    </td>

                    <td className="px-6 py-4">
                      <span
                        className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[10px] font-bold ${
                          user.emailVerified
                            ? "bg-[#40233D]/[0.07] text-[#40233D]"
                            : "bg-[#FF5146]/10 text-[#D9433B]"
                        }`}
                      >
                        <span
                          className={`h-1.5 w-1.5 rounded-full ${
                            user.emailVerified
                              ? "bg-[#40233D]"
                              : "bg-[#FF5146]"
                          }`}
                        />
                        {user.emailVerified ? "Verified" : "Unverified"}
                      </span>
                    </td>

                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2 text-[#806D7A]">
                        <Building2 size={14} />
                        {user.company_count}
                      </div>
                    </td>

                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2 whitespace-nowrap text-xs text-[#806D7A]">
                        <CalendarDays size={14} />
                        {new Date(user.createdAt).toLocaleDateString()}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </main>
  );
}
