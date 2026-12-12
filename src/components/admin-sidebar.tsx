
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
    <aside className="w-full shrink-0 border-b border-[#E9ECF2] bg-white p-4 lg:min-h-[calc(100vh-73px)] lg:w-64 lg:border-b-0 lg:border-r">
      <p className="mb-4 px-3 text-xs font-semibold uppercase tracking-wider text-[#9AA2B1]">
        Administration
      </p>

      <nav className="space-y-1">
        {navigation.map((item) => {
          const Icon = item.icon;
          const active = pathname === item.href;

          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition ${
                active
                  ? "bg-[#EEF2FF] text-[#315CF5]"
                  : "text-[#657084] hover:bg-[#F4F6FA] hover:text-[#172033]"
              }`}
            >
              <Icon size={18} />
              {item.label}
            </Link>
          );
        })}
      </nav>
    </aside>
  );
}
