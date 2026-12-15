
"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Users,
  Package,
  ChevronRight,
  ShieldCheck,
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
    <aside className="w-full shrink-0 bg-[#40233D] p-5 text-[#FBE9CF] lg:min-h-[calc(100vh-73px)] lg:w-64 lg:p-6">

      <div className="mb-9">
        <div className="flex items-center gap-2 px-3">
          <ShieldCheck size={21} className="text-[#FF5146]" />
          <span className="text-lg font-semibold tracking-tight">
            VeriMark
          </span>
        </div>

        <p className="mt-7 px-3 text-[10px] font-semibold uppercase tracking-[0.2em] text-[#FBE9CF]/50">
          Company portal
        </p>
      </div>

      <nav className="space-y-2">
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

      <div className="mt-10 rounded-xl border border-[#FBE9CF]/15 bg-[#FBE9CF]/5 p-4">
        <p className="text-xs font-medium text-[#FBE9CF]">
          Product confidence.
        </p>
        <p className="mt-1 text-xs leading-5 text-[#FBE9CF]/55">
          Manage your products and protect your brand with VeriMark.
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
