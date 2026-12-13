"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Users,
  Package,
} from "lucide-react";

const navigation = [
  {
    label: "Overview",
    href: "/company/dashboard",
    icon: LayoutDashboard,
  },
  {
    label: "Team",
    href: "/company/team",
    icon: Users,
  },
  {
    label: "Batches",
    href: "/company/batches",
    icon: Package,
  },
];

export default function CompanySidebar() {
  const pathname = usePathname();

  return (
    <aside className="w-full shrink-0 border-b border-[#E2E8F0] bg-white p-4 lg:min-h-[calc(100vh-73px)] lg:w-64 lg:border-b-0 lg:border-r">
      <p className="mb-4 px-3 text-xs font-semibold uppercase tracking-wider text-[#94A3B8]">
        Company portal
      </p>

      <nav className="space-y-1">
        {navigation.map((item) => {
          const Icon = item.icon;
          const active =
            pathname === item.href ||
            (item.href !== "/company/dashboard" &&
              pathname.startsWith(item.href));

          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition ${
                active
                  ? "bg-[#EEF2FF] text-[#315CF5]"
                  : "text-[#64748B] hover:bg-[#F4F6FA] hover:text-[#172033]"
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