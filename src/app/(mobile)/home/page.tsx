import Image from "next/image";
import BottomNav from "@/components/bottom-nav";
import EmptyState from "@/components/empty-state";
import ScanFab from "@/components/scan-fab";

export default function HomePage() {
  return (
    <main className="mx-auto min-h-dvh w-full max-w-xl bg-[#F6F7FB] px-5 pb-32 pt-[max(1.5rem,env(safe-area-inset-top))]">
      <h1 className="text-2xl font-semibold tracking-tight text-[#0F172A]">
        Recents
      </h1>
      <EmptyState
        bare
      icon={
  <Image
    src="/scan.svg" // keep your real file name
    alt=""
    width={80}
    height={80}
    unoptimized
    aria-hidden="true"
    style={{
      filter:
        "brightness(0) saturate(100%) invert(33%) sepia(97%) saturate(3400%) hue-rotate(221deg) brightness(101%) contrast(101%)",
    }}
  />
}
        title="No scans yet"
        body="Products you check will show up here, so you can find them again."
      />
      <ScanFab />
      <BottomNav />
    </main>
  );
}