
"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  FileText,
  Building2,
  Mail,
  Package,
  Users,
  ClipboardList,
  ChevronRight,
  ShieldCheck,
} from "lucide-react";

const navigation = [
  { label: "Overview", href: "/admin", icon: LayoutDashboard },
  { label: "Applications", href: "/admin/applications", icon: FileText },
  { label: "Companies", href: "/admin/companies", icon: Building2 },
  { label: "Invitations", href: "/admin/invitations", icon: Mail },
  { label: "Batches", href: "/admin/batches", icon: Package },
  { label: "Users", href: "/admin/users", icon: Users },
  { label: "Audit logs", href: "/admin/audit-logs", icon: ClipboardList },
];

export default function AdminSidebar() {
  const pathname = usePathname();

  return (
    <aside className="w-full shrink-0 bg-[#40233D] p-5 text-[#FBE9CF] lg:min-h-[calc(100vh-73px)] lg:w-64 lg:p-6">

      {/* Brand */}
      <div className="mb-9">
        <div className="flex items-center gap-2 px-3">
          <ShieldCheck size={21} className="text-[#FF5146]" />
          <span className="text-lg font-semibold tracking-tight">
            VeriMark
          </span>
        </div>

        <p className="mt-7 px-3 text-[10px] font-semibold uppercase tracking-[0.2em] text-[#FBE9CF]/50">
          Administration
        </p>
      </div>

      {/* Navigation */}
      <nav className="space-y-2">
        {navigation.map((item) => {
          const Icon = item.icon;
          const active = pathname === item.href;

          return (
            <Link
              key={item.href}
              href={item.href}
              aria-current={active ? "page" : undefined}
              className={`group flex items-center justify-between rounded-xl px-3 py-3 text-sm font-medium transition-all duration-200 ${
                active
                  ? "bg-[#FF5146] text-white shadow-sm"
                  : "text-[#FBE9CF]/75 hover:bg-[#FBE9CF]/10 hover:text-[#FBE9CF]"
              }`}
            >
              <span className="flex items-center gap-3">
                <Icon size={19} strokeWidth={1.8} />
                {item.label}
              </span>

              {active && <ChevronRight size={16} />}
            </Link>
          );
        })}
      </nav>

      {/* Admin identity */}
      <div className="mt-10 rounded-xl border border-[#FBE9CF]/15 bg-[#FBE9CF]/5 p-4">
        <p className="text-xs font-semibold text-[#FBE9CF]">
          VeriMark Super Admin
        </p>
        <p className="mt-1 text-xs leading-5 text-[#FBE9CF]/55">
          Platform administration and oversight.
        </p>
      </div>

      <div className="mt-8 border-t border-[#FBE9CF]/15 pt-5">
        <p className="px-3 text-[10px] uppercase tracking-[0.18em] text-[#FBE9CF]/40">
          Verify · Trust · Trade
        </p>
      </div>
    </aside>
  );
}
