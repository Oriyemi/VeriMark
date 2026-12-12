
import { requireAdmin } from "@/lib/admin";
import AdminSidebar from "@/components/admin-sidebar";

// This page needs request-specific authentication data.
export const instant = false;

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  await requireAdmin();

  return (
    <div className="min-h-screen bg-[#F4F6FA]">
      <header className="border-b border-[#E9ECF2] bg-white px-6 py-4">
        <div className="mx-auto flex max-w-[1600px] items-center justify-between">
          <div>
            <h1 className="text-lg font-bold text-[#172033]">
              VeriMark
            </h1>
            <p className="text-xs text-[#7B8494]">
              Platform administration
            </p>
          </div>

          <div className="text-right">
            <p className="text-sm font-semibold text-[#172033]">
              VeriMark Super Admin
            </p>
            <p className="text-xs text-[#7B8494]">
              Platform administrator
            </p>
          </div>
        </div>
      </header>

      <div className="mx-auto flex max-w-[1600px] flex-col lg:flex-row">
        <AdminSidebar />

        <main className="min-w-0 flex-1 px-6 py-8">
          {children}
        </main>
      </div>
    </div>
  );
}
