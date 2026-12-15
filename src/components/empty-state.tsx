import Link from "next/link";
import type { ReactNode } from "react";

export default function EmptyState({
  icon,
  title,
  body,
  bare = false,
}: {
  icon: ReactNode;
  title: string;
  body: string;
  bare?: boolean; // true = show the icon/image as-is, no circle behind it
}) {
  return (
    <div className="mt-24 flex flex-col items-center px-8 text-center">
      {bare ? (
        icon
      ) : (
        <span className="flex h-16 w-16 items-center justify-center rounded-full bg-coral/20 text-plum">
          {icon}
        </span>
      )}
      <h2 className="mt-5 text-lg text-plum">{title}</h2>
      <p className="mt-1.5 max-w-xs text-sm text-plum/70">{body}</p>
      <Link
        href="/scan/camera"
        className="mt-6 rounded-full bg-coral px-7 py-3 text-sm font-semibold text-plum shadow-[0_8px_20px_rgba(255,81,70,0.3)] transition active:scale-95"
      >
        Scan a product
      </Link>
    </div>
  );
}