
"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const TABS = [
  { href: "/home", label: "Home", icon: "/home.svg" },
  { href: "/scan", label: "Scan", icon: "/scan.svg" },
  { href: "/products", label: "Products", icon: "/database.svg" },
];

function NavIcon({ src }: { src: string }) {
  return (
    <span
      aria-hidden="true"
      className="block h-5 w-5 bg-current"
      style={{
        WebkitMask: `url(${src}) center / contain no-repeat`,
        mask: `url(${src}) center / contain no-repeat`,
      }}
    />
  );
}

export default function BottomNav() {
  const pathname = usePathname();

  return (
    <nav
      aria-label="Main"
      className="fixed inset-x-0 bottom-[max(0.75rem,env(safe-area-inset-bottom))] z-40 mx-auto w-[calc(100%-2rem)] max-w-sm"
    >
      <ul className="flex items-center justify-between rounded-[24px] border border-[#40233D]/10 bg-[#FBE9CF]/95 p-2 shadow-[0_8px_30px_rgba(64,35,61,0.16)] backdrop-blur-xl">
        {TABS.map(({ href, label, icon }) => {
          const active =
            pathname === href || pathname.startsWith(`${href}/`);

          return (
            <li key={href} className="flex-1">
              <Link
                href={href}
                aria-current={active ? "page" : undefined}
                className={`flex flex-col items-center justify-center gap-1.5 rounded-[18px] py-2.5 text-[11px] font-medium transition-all duration-200 active:scale-95 ${
                  active
                    ? "bg-[#FF5146] text-white shadow-sm"
                    : "text-[#40233D]/65 hover:bg-[#40233D]/5 hover:text-[#40233D]"
                }`}
              >
                <NavIcon src={icon} />
                {label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
