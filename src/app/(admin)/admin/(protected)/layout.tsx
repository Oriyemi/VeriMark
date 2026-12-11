
import { requireAdmin } from "@/lib/admin";

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const admin = await requireAdmin();

  return (
    <div className="min-h-screen bg-[#F4F6FA]">
      <header className="border-b border-[#E9ECF2] bg-white px-6 py-4">
        <div className="mx-auto flex max-w-7xl items-center justify-between">
          <div>
            <h1 className="text-lg font-bold text-[#172033]">
              VeriMark
            </h1>
            <p className="text-xs text-[#7B8494]">
              Platform administration
            </p>
          </div>

          <div className="text-right">
            <p className="text-sm font-medium text-[#172033]">
              {admin.user.name}
            </p>
            <p className="text-xs capitalize text-[#7B8494]">
              {admin.adminRole.replace("_", " ")}
            </p>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-6 py-8">
        {children}
      </main>
    </div>
  );
}
