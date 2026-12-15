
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
    <div className="min-h-dvh bg-[#FBE9CF] font-[Helvetica,Arial,sans-serif] text-[#40233D]">
      {/* Admin header */}
      <header className="border-b border-[#E9D7C2] bg-[#FFF9EF] px-5 py-4 sm:px-8">
        <div className="mx-auto flex max-w-[1600px] items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#40233D] text-[#FBE9CF]">
              <svg
                width="21"
                height="21"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="m5 12 4 4L19 6" />
              </svg>
            </div>

            <div>
              <h1 className="text-base font-bold tracking-tight text-[#40233D]">
                VeriMark
              </h1>
              <p className="text-[10px] font-medium text-[#A18D98]">
                Platform administration
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="hidden text-right sm:block">
              <p className="text-xs font-bold text-[#40233D]">
                VeriMark Super Admin
              </p>
              <p className="mt-0.5 text-[10px] text-[#A18D98]">
                Platform administrator
              </p>
            </div>

            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[#40233D]/[0.07] text-[#40233D]">
              <span className="text-xs font-bold">VA</span>
            </div>
          </div>
        </div>
      </header>

      {/* Admin navigation and content */}
      <div className="mx-auto flex max-w-[1600px] flex-col lg:flex-row">
        <AdminSidebar />

        <main className="min-w-0 flex-1 px-5 py-8 sm:px-8 lg:px-10 lg:py-10">
          {children}
        </main>
      </div>
    </div>
  );
}
