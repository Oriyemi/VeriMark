"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const TABS = [
  { href: "/home", label: "Home", icon: "/home.svg" },
  { href: "/scan", label: "Scan", icon: "/scan.svg" },
  { href: "/products", label: "Products", icon: "/database.svg" },
];

// Paints your SVG in the current text color: white when active, grey when not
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
      <ul className="flex items-center justify-between rounded-[28px] bg-white/90 p-1.5 shadow-[0_8px_30px_rgba(15,23,42,0.14)] ring-1 ring-black/5 backdrop-blur-xl">
        {TABS.map(({ href, label, icon }) => {
          const active = pathname === href || pathname.startsWith(`${href}/`);
          return (
            <li key={href} className="flex-1">
              <Link
                href={href}
                aria-current={active ? "page" : undefined}
                className={`flex flex-col items-center gap-1 rounded-[22px] py-2 text-[11px] font-medium transition-colors active:scale-95 ${
                  active
                    ? "bg-[#2B5CFF] text-white"
                    : "text-neutral-500 hover:text-neutral-800"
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